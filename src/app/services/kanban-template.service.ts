import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CreateKanbanTemplateRequest,
  KanbanTemplate,
} from '../models/kanban-templates-model';

@Injectable({
  providedIn: 'root',
})
export class KanbanTemplateService {
  private readonly apiUrl = `${environment.apiUrl}/kanban-templates`;

  constructor(private readonly http: HttpClient) {}

  getAllTemplates(): Observable<KanbanTemplate[]> {
    return this.http.get<KanbanTemplate[]>(this.apiUrl);
  }

  getTemplateById(templateId: number): Observable<KanbanTemplate> {
    return this.http.get<KanbanTemplate>(`${this.apiUrl}/${templateId}`);
  }

  createTemplate(request: CreateKanbanTemplateRequest): Observable<{ templateId: number }> {
    return this.http.post<{ templateId: number }>(this.apiUrl, request);
  }

  deleteTemplate(templateId: number): Observable<void>{
    return this.http.delete<void>(`${this.apiUrl}/${templateId}`);
  }
}