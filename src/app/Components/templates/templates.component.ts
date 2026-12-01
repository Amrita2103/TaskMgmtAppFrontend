import { Component, OnInit, signal } from '@angular/core';
import { KanbanTemplateService } from '../../services/kanban-template.service';
import { KanbanTemplate } from '../../models/kanban-templates-model';

@Component({
  selector: 'app-templates',
  standalone: false,
  styleUrl: './templates.component.scss',
  templateUrl: './templates.component.html',
})
export class TemplatesComponent implements OnInit{
  templates = signal<KanbanTemplate[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');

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
}
