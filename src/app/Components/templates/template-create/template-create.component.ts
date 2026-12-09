import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CreateKanbanTemplateRequest } from '../../../models/kanban-templates-model';
import { KanbanTemplateService } from '../../../services/kanban-template.service';

@Component({
  selector: 'app-template-create',
  standalone: false,
  styleUrl: './template-create.component.scss',
  templateUrl: './template-create.component.html',
})
export class TemplateCreateComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly templateService = inject(KanbanTemplateService);
  private readonly router = inject(Router);

  isSubmitting = signal(false);
  errorMessage = signal('');

  templateForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
    columns: this.fb.array([this.createColumnForm()]),
  });

  get columns() {
    return this.templateForm.controls.columns;
  }

  private createColumnForm() {
    return this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
    });
  }

  addColumn(): void {
    this.columns.push(this.createColumnForm());
  }

  removeColumn(index: number): void {
    if (this.columns.length <= 1) {
      return;
    }
    this.columns.removeAt(index);
  }

  createTemplate(): void {
    this.templateForm.markAllAsTouched();

    if (this.templateForm.invalid || this.isSubmitting()) {
      return;
    }

    const value = this.templateForm.getRawValue();
    const request: CreateKanbanTemplateRequest = {
      name: value.name.trim(),
      description: value.description.trim() || null,
      columns: value.columns.map((column, index) => ({
        name: column.name.trim(),
        description: column.description.trim() || null,
        position: index + 1,
      })),
    };

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.templateService.createTemplate(request).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/templates']);
      },
      error: (error: HttpErrorResponse) => {
        const validation = error.error?.errors as Record<string, string[]> | undefined;
        const message = validation
          ? Object.values(validation).flat().join(' ')
          : (error.error?.detail ?? error.error?.title ?? 'Unable to create template');
        this.errorMessage.set(message);
        this.isSubmitting.set(false);
      },
    });
  }
}