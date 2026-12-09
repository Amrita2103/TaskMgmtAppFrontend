import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { ProjectService } from '../../../services/project.service';
import { KanbanTemplateService } from '../../../services/kanban-template.service';

import {
  ProjectRequest,
  ProjectStatus
} from '../../../models/project-model';

import { KanbanTemplate } from '../../../models/kanban-templates-model';

@Component({
  selector: 'app-project-create',
  standalone: false,
  styleUrl: './project-create.component.scss',
  templateUrl: './project-create.component.html',
})
export class ProjectCreateComponent implements OnInit {

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly projectService = inject(ProjectService);
  private readonly templateService = inject(KanbanTemplateService);
  private readonly router = inject(Router);

  readonly templates = signal<KanbanTemplate[]>([]);
  readonly isLoadingTemplates = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');
  readonly templateError = signal('');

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

    templateId: [0, [
      Validators.required,
      Validators.min(1)
    ]],

    status: this.fb.control<ProjectStatus>(
      'Active',
      Validators.required
    ),

    dueDate: ['']
  });

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.isLoadingTemplates.set(true);
    this.templateError.set('');

    this.templateService.getAllTemplates().subscribe({
      next: (templates) => {
        this.templates.set(templates);
        this.isLoadingTemplates.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.templateError.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to load Kanban templates.'
        );

        this.isLoadingTemplates.set(false);
      }
    });
  }

  createProject(): void {

    this.projectForm.markAllAsTouched();

    if (
      this.projectForm.invalid ||
      this.isSubmitting() ||
      this.isLoadingTemplates() ||
      this.templateError()
    ) {
      return;
    }

    const value = this.projectForm.getRawValue();

    const request: ProjectRequest = {
      name: value.name.trim(),
      description: value.description.trim() || null,
      templateId: value.templateId,
      status: value.status,
      dueDate: value.dueDate || null
    };

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.projectService.createProject(request).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/projects']);
      },

      error: (error: HttpErrorResponse) => {

        const validationErrors = error.error?.errors as
          Record<string, string[]> | undefined;

        this.errorMessage.set(
          validationErrors
            ? Object.values(validationErrors).flat().join(' ')
            : error.error?.detail ??
              error.error?.title ??
              'Unable to create project.'
        );

        this.isSubmitting.set(false);
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/projects']);
  }
}