import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProjectService } from '../../../services/project.service';
import { TrashedProject } from '../../../models/project-model';

@Component({
  selector: 'app-project-trash',
  standalone: false,
  templateUrl: './project-trash.component.html',
  styleUrl: './project-trash.component.scss'
})
export class ProjectTrashComponent implements OnInit {

  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);

  readonly trashedProjects = signal<TrashedProject[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly restoringProjectId = signal<number | null>(null);
  readonly restoreError = signal('');

  ngOnInit(): void {
    this.loadTrash();
  }

  loadTrash(): void {

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.projectService.getTrash().subscribe({

      next: (projects) => {
        this.trashedProjects.set(projects);
        this.isLoading.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to load trashed projects.'
        );

        this.isLoading.set(false);
      }
    });
  }

  restoreProject(project: TrashedProject): void {

    if (project.myRole !== 'Admin' ||
        this.restoringProjectId() !== null) {
      return;
    }

    this.restoringProjectId.set(project.projectId);
    this.restoreError.set('');

    this.projectService.restoreProject(project.projectId).subscribe({

      next: () => {
        this.trashedProjects.update(projects =>
          projects.filter(p => p.projectId !== project.projectId)
        );

        this.restoringProjectId.set(null);
      },

      error: (error: HttpErrorResponse) => {
        this.restoreError.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to restore project.'
        );

        this.restoringProjectId.set(null);
      }
    });
  }

  backToProjects(): void {
    this.router.navigate(['/projects']);
  }
}
