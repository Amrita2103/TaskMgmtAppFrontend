import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { TaskService } from '../../../services/task.service';
import { BoardService } from '../../../services/board.service';
import { BoardColumn } from '../../../models/board-model';
import {
  UpdateTaskRequest,
  TaskPriority
} from '../../../models/task-model';

@Component({
  selector: 'app-task-edit',
  standalone: false,
  templateUrl: './task-edit.component.html',
  styleUrl: './task-edit.component.scss'
})
export class TaskEditComponent implements OnInit {

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly boardService = inject(BoardService);

  readonly projectId = signal<number | null>(null);
  readonly taskId = signal<number | null>(null);
  readonly columns = signal<BoardColumn[]>([]);

  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly loadError = signal('');
  readonly errorMessage = signal('');

  readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High'];

  readonly taskForm = this.fb.group({
    title: ['', [
      Validators.required,
      Validators.pattern(/\S/),
      Validators.maxLength(200)
    ]],

    description: ['', Validators.maxLength(2000)],

    priority: this.fb.control<TaskPriority>(
      'Medium', Validators.required
    ),

    dueDate: [''],

    boardColumnId: [0, [
      Validators.required,
      Validators.min(1)
    ]]
  });

  ngOnInit(): void {

    const projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    const taskId = Number(
      this.route.snapshot.paramMap.get('taskId')
    );

    if (!Number.isInteger(projectId) || projectId <= 0 ||
        !Number.isInteger(taskId) || taskId <= 0) {
      this.loadError.set('Invalid project or task ID.');
      return;
    }

    this.projectId.set(projectId);
    this.taskId.set(taskId);

    this.loadTask(projectId, taskId);
  }

  loadTask(projectId: number, taskId: number): void {

    this.isLoading.set(true);
    this.loadError.set('');

    forkJoin({
      task: this.taskService.getTaskById(projectId, taskId),
      board: this.boardService.getMyBoard(projectId)
    }).subscribe({

      next: ({ task, board }) => {

        if (task.boardId !== board.boardId) {
          this.loadError.set('You can only edit your own tasks.');
          this.isLoading.set(false);
          return;
        }

        this.columns.set(
          [...board.columns].sort(
            (a, b) => a.position - b.position
          )
        );

        this.taskForm.patchValue({
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          dueDate: task.dueDate ?? '',
          boardColumnId: task.boardColumnId
        });

        this.isLoading.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.loadError.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to load task.'
        );

        this.isLoading.set(false);
      }
    });
  }

  updateTask(): void {

    this.taskForm.markAllAsTouched();

    const projectId = this.projectId();
    const taskId = this.taskId();

    if (this.taskForm.invalid ||
        this.isSubmitting() ||
        this.isLoading() ||
        this.loadError() ||
        projectId === null ||
        taskId === null) {
      return;
    }

    const value = this.taskForm.getRawValue();

    const request: UpdateTaskRequest = {
      title: value.title.trim(),
      description: value.description.trim() || null,
      priority: value.priority,
      dueDate: value.dueDate || null,
      boardColumnId: value.boardColumnId
    };

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.taskService.updateTask(
      projectId, taskId, request
    ).subscribe({

      next: () => {
        this.isSubmitting.set(false);
        this.backToBoard();
      },

      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to update task.'
        );

        this.isSubmitting.set(false);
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