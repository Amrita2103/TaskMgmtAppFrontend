import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProjectService } from '../../../services/project.service';
import { AddProjectMemberRequest } from '../../../models/project-model';

@Component({
  selector: 'app-project-add-member',
  standalone: false,
  templateUrl: './project-add-member.component.html',
  styleUrl: './project-add-member.component.scss'
})
export class ProjectAddMemberComponent implements OnInit {

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);

  readonly projectId = signal<number | null>(null);
  readonly projectName = signal('');
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly loadError = signal('');
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly memberForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  ngOnInit(): void {

    const projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    if (!Number.isInteger(projectId) || projectId <= 0) {
      this.loadError.set('Invalid project ID.');
      return;
    }

    this.projectId.set(projectId);
    this.loadProject(projectId);
  }

  loadProject(projectId: number): void {

    this.isLoading.set(true);
    this.loadError.set('');

    this.projectService.getProjectById(projectId).subscribe({

      next: (project) => {

        if (project.myRole !== 'Admin') {
          this.loadError.set(
            'Only project admins can add members.'
          );
          this.isLoading.set(false);
          return;
        }

        this.projectName.set(project.name);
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

  addMember(): void {

    this.memberForm.markAllAsTouched();

    const projectId = this.projectId();

    if (this.memberForm.invalid ||
        this.isSubmitting() ||
        this.isLoading() ||
        this.loadError() ||
        projectId === null) {
      return;
    }

    const request: AddProjectMemberRequest = {
      email: this.memberForm.getRawValue().email.trim()
    };

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.projectService.addProjectMember(projectId, request).subscribe({

      next: () => {
        this.successMessage.set('Member added successfully.');
        this.memberForm.reset();
        this.isSubmitting.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to add project member.'
        );

        this.isSubmitting.set(false);
      }
    });
  }

  backToProjects(): void {
    this.router.navigate(['/projects']);
  }
}