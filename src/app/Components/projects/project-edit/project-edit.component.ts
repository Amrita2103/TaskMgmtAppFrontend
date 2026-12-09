import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProjectService } from '../../../services/project.service';
import {
  Project,
  ProjectRequest,
  ProjectStatus
} from '../../../models/project-model';

@Component({
  selector: 'app-project-edit',
  standalone: false,
  templateUrl: './project-edit.component.html',
  styleUrl: './project-edit.component.scss'
})
export class ProjectEditComponent implements OnInit {

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);

  readonly project = signal<Project | null>(null);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly loadError = signal('');
  readonly errorMessage = signal('');

  readonly statuses: ProjectStatus[] = [
    'Active',
    'InProgress',
    'Completed'
  ];

  readonly projectForm = this.fb.group({
    name: ['', [
      Validators.required,
      Validators.pattern(/\S/),
      Validators.maxLength(200)
    ]],
    description: ['', [
      Validators.maxLength(2000)
    ]],
    status: this.fb.control<ProjectStatus>(
      'Active',
      Validators.required
    ),
    dueDate: ['']
  });

  ngOnInit(): void {
    const projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    if (!Number.isInteger(projectId) || projectId <= 0) {
      this.loadError.set('Invalid project ID.');
      return;
    }

    this.loadProject(projectId);
  }

  loadProject(projectId: number): void {
    this.isLoading.set(true);
    this.loadError.set('');
    this.project.set(null);

    this.projectService.getProjectById(projectId).subscribe({

      next: (project) => {

        // Prevent members from accessing the edit form
        // even through manual URL navigation.
        if (project.myRole !== 'Admin') {
          this.loadError.set(
            'Only project admins can edit this project.'
          );
          this.isLoading.set(false);
          return;
        }

        this.project.set(project);

        // Prefill the form with existing project values.
        this.projectForm.patchValue({
          name: project.name,
          description: project.description ?? '',
          status: project.status,
          dueDate: project.dueDate ?? ''
        });

        this.isLoading.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.loadError.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to load project.'
        );

        this.isLoading.set(false);
      }
    });
  }

  updateProject(): void {
    this.projectForm.markAllAsTouched();

    const project = this.project();

    if (
      this.projectForm.invalid ||
      this.isSubmitting() ||
      this.isLoading() ||
      !project ||
      project.myRole !== 'Admin'
    ) {
      return;
    }

    const value = this.projectForm.getRawValue();

    const request: ProjectRequest = {
      name: value.name.trim(),
      description: value.description.trim() || null,

      // Preserve the existing template.
      templateId: project.templateId,

      status: value.status,
      dueDate: value.dueDate || null
    };

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.projectService
      .updateProject(project.projectId, request)
      .subscribe({

        next: () => {
          this.isSubmitting.set(false);
          this.router.navigate(['/projects']);
        },

        error: (error: HttpErrorResponse) => {

          const validationErrors: Record<string, string[]> | undefined = error.error?.errors;

          this.errorMessage.set(
            validationErrors
              ? Object.values(validationErrors).flat().join(' ')
              : error.error?.detail ??
                error.error?.title ??
                'Unable to update project.'
          );

          this.isSubmitting.set(false);
        }
      });
  }

  cancel(): void {
    this.router.navigate(['/projects']);
  }
}