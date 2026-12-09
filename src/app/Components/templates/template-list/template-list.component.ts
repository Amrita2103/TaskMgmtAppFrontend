import { Component, OnInit, signal } from '@angular/core';
import { KanbanTemplateService } from '../../../services/kanban-template.service';
import { KanbanTemplate } from '../../../models/kanban-templates-model';

@Component({
  selector: 'app-template-list',
  standalone: false,
  styleUrl: './template-list.component.scss',
  templateUrl: './template-list.component.html',
})
export class TemplateListComponent implements OnInit{
  templates = signal<KanbanTemplate[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  deletingTemplateId = signal<number | null>(null);
  deleteError = signal('');

  constructor(private readonly templateService: KanbanTemplateService){   }

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    this.templateService.getAllTemplates().subscribe({
      next: (templates) => {
        this.templates.set(templates);
        this.isLoading.set(false);
      },
      error: (error: { error: { detail: any; }; }) => {
        this.errorMessage.set(
          error.error?.detail ?? 'Unable to load templates'
        );
        this.isLoading.set(false);
      }
    })
  }

  deleteTemplate(templateId: number): void {
    const confirmed = window.confirm('Are you sure you want to delete this template?');

    if(!confirmed){
      return;
    }

    this.deletingTemplateId.set(templateId);
    this.deleteError.set('');

    this.templateService.deleteTemplate(templateId).subscribe({
      next: () => {
        this.templates.update(templates => templates.filter(t => t.templateId !== templateId));
        this.deletingTemplateId.set(null);
      },

      error: () => {
        this.deleteError.set('Unable to delete template, it may be associated with an existing project.');
        this.deletingTemplateId.set(null);
      }
    })

  }
}
