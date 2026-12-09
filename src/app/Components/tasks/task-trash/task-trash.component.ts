import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TaskService } from '../../../services/task.service';
import { TrashedTask } from '../../../models/task-model';

@Component({
  selector: 'app-task-trash',
  standalone: false,
  templateUrl: './task-trash.component.html',
  styleUrl: './task-trash.component.scss'
})
export class TaskTrashComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);

  readonly projectId = signal<number | null>(null);
  readonly trashedTasks = signal<TrashedTask[]>([]);

  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly restoringTaskId = signal<number | null>(null);
  readonly restoreError = signal('');

  ngOnInit(): void {

    const projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    if (!Number.isInteger(projectId) || projectId <= 0) {
      this.errorMessage.set('Invalid project ID.');
      return;
    }

    this.projectId.set(projectId);
    this.loadTrash(projectId);
  }

  loadTrash(projectId: number): void {

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.taskService.getTrash(projectId).subscribe({

      next: (tasks) => {
        this.trashedTasks.set(tasks);
        this.isLoading.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to load deleted tasks.'
        );

        this.isLoading.set(false);
      }
    });
  }

  restoreTask(task: TrashedTask): void {

    const projectId = this.projectId();

    if (projectId === null ||
        this.restoringTaskId() !== null) {
      return;
    }

    this.restoringTaskId.set(task.taskId);
    this.restoreError.set('');

    this.taskService.restoreTask(
      projectId, task.taskId
    ).subscribe({

      next: () => {

        this.trashedTasks.update(tasks =>
          tasks.filter(t => t.taskId !== task.taskId)
        );

        this.restoringTaskId.set(null);
      },

      error: (error: HttpErrorResponse) => {

        this.restoreError.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to restore task.'
        );

        this.restoringTaskId.set(null);
      }
    });
  }

  backToBoard(): void {

    const projectId = this.projectId();

    if (projectId === null) {
      this.router.navigate(['/projects']);
      return;
    }

    this.router.navigate(['/projects', projectId, 'board']);
  }
}
