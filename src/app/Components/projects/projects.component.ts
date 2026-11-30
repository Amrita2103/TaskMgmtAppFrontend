import { Component, OnInit } from '@angular/core';
import { Project } from '../../models/project-model';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-projects',
  standalone: false,
  styleUrl: './projects.component.scss',
  templateUrl: './projects.component.html',
})
export class ProjectsComponent implements OnInit{
  projects: Project[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(private readonly projectService: ProjectService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.projectService.getMyProjects().subscribe({
      next: (projects) => {
        this.projects = projects;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.detail ?? 'Unable to load projects';
        this.isLoading = false;
      }
    })
  }
}
