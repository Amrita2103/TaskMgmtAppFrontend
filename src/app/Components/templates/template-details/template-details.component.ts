import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { KanbanTemplateService } from '../../../services/kanban-template.service';
import { KanbanTemplate } from '../../../models/kanban-templates-model';

@Component({
  selector: 'app-template-details',
  standalone: false,
  styleUrl: './template-details.component.scss',
  templateUrl: './template-details.component.html',
})
export class TemplateDetailsComponent implements OnInit{
  private readonly route = inject(ActivatedRoute); // Angular provides activatedRoute to access info about current route
  private readonly router = inject(Router);
  private readonly templateService = inject(KanbanTemplateService);

  template = signal<KanbanTemplate | null> (null);
  isLoading = signal(false);
  errorMessage = signal('');

  ngOnInit(): void {
    const templateId = Number(this.route.snapshot.paramMap.get('templateId')); // retrieves the route parameter

    if(!Number.isInteger(templateId) || templateId <= 0) {
      this.errorMessage.set('Invalid Template ID.');
      return;
    }
    this.loadTemplate(templateId);
  }

  loadTemplate(templateId: number):void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.templateService.getTemplateById(templateId).subscribe({
      next: (template) => {
        this.template.set(template);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(
          error.error?.detail ?? 'Unable to load template'
        );

        this.isLoading.set(false);
      }
    })
  }

  goBack(): void{
    this.router.navigate(['/templates']);
  }
}
