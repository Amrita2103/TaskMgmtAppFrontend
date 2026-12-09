import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TaskService } from '../../../services/task.service';
import { ProjectService } from '../../../services/project.service';
import { Task } from '../../../models/task-model';

@Component({
  selector: 'app-project-task-list',
  standalone: false,
  templateUrl: './project-task-list.component.html',
  styleUrl: './project-task-list.component.scss'
})
export class ProjectTaskListComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);

  readonly projectId = signal<number | null>(null);
  readonly projectName = signal('');
  readonly tasks = signal<Task[]>([]);

  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  ngOnInit(): void {

    const projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    if (!Number.isInteger(projectId) || projectId <= 0) {
      this.errorMessage.set('Invalid project ID.');
      return;
    }

    this.projectId.set(projectId);
    this.loadProject(projectId);
  }

  loadProject(projectId: number): void {

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.projectService.getProjectById(projectId).subscribe({

      next: (project) => {

        if (project.myRole !== 'Admin') {
          this.errorMessage.set(
            'Only project admins can view all project tasks.'
          );

          this.isLoading.set(false);
          return;
        }

        this.projectName.set(project.name);
        this.loadTasks(projectId);
      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to load project.'
        );

        this.isLoading.set(false);
      }
    });
  }

  loadTasks(projectId: number): void {

    this.taskService.getAllProjectTasks(projectId).subscribe({

      next: (tasks) => {
        this.tasks.set(tasks);
        this.isLoading.set(false);
      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to load project tasks.'
        );

        this.isLoading.set(false);
      }
    });
  }

  backToProjects(): void {
    this.router.navigate(['/projects']);
  }
}