import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Project } from '../../../models/project-model';
import { ProjectService } from '../../../services/project.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-project-list',
  standalone: false,
  styleUrl: './project-list.component.scss',
  templateUrl: './project-list.component.html',
})
export class ProjectListComponent implements OnInit{
  projects = signal<Project[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  readonly deletingProjectId = signal<number | null>(null);
  readonly deleteError = signal('');

  constructor(
    private readonly projectService: ProjectService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.projectService.getMyProjects().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.isLoading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(error.error?.detail ?? 'Unable to load projects');
        this.isLoading.set(false);
      }
    })
  }

  deleteProject(project: Project): void {

  if (project.myRole !== 'Admin' || this.deletingProjectId() !== null) {
    return;
  }

  const confirmed = window.confirm(
    `Are you sure you want to move "${project.name}" to trash?`
  );

  if (!confirmed) {
    return;
  }

  this.deletingProjectId.set(project.projectId);
  this.deleteError.set('');

  this.projectService.deleteProject(project.projectId).subscribe({

    next: () => {

      // Removing the deleted project from the displayed list.
      this.projects.update(projects =>
        projects.filter(p => p.projectId !== project.projectId)
      );

      this.deletingProjectId.set(null);
    },

    error: (error: HttpErrorResponse) => {

      this.deleteError.set(
        error.error?.detail ??
        error.error?.title ??
        'Unable to delete project.'
      );

      this.deletingProjectId.set(null);
    }
  });
}

  openBoard(projectId: number): void {
    this.router.navigate(['/projects', projectId, 'board']);
  }
  openCreateProject(): void {
    this.router.navigate(['/projects/create']);
  }
  openEditProject(projectId: number): void {
  this.router.navigate(['/projects', projectId, 'edit']);
  }
  openTrash(): void {
  this.router.navigate(['/projects', 'trash']);
  }
  openAddMember(projectId: number): void {
  this.router.navigate(['/projects', projectId, 'members', 'add']);
  }
  openAllTasks(projectId: number): void {
  this.router.navigate(['/projects', projectId, 'tasks', 'all']);
  }
}
