import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Project } from '../../models/project-model';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-projects',
  standalone: false,
  styleUrl: './projects.component.scss',
  templateUrl: './projects.component.html',
})
export class ProjectsComponent implements OnInit{
  projects = signal<Project[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');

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
      error: (error) => {
        this.errorMessage = error.error?.detail ?? 'Unable to load projects';
        this.isLoading.set(false);
      }
    })
  }

  openBoard(projectId: number): void {
    this.router.navigate(['/projects', projectId, 'board']);
  }
  openCreateProject(): void {
    this.router.navigate(['/projects/create']);
}
}
