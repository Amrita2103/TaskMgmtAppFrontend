import { HttpClient } from '@angular/common/http';
import { Injectable, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { KanbanTemplate} from '../models/kanban-templates-model';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})

export class KanbanTemplateService {
    private readonly apiUrl = `${environment.apiUrl}/kanban-templates`;

    constructor(private readonly http:HttpClient){    }

    getAllTemplates(): Observable<KanbanTemplate[]>{
        return this.http.get<KanbanTemplate[]>(this.apiUrl);
    }

    getTemplateById(templateId: number): Observable<KanbanTemplate> {
        return this.http.get<KanbanTemplate>(`${this.apiUrl}/${templateId}`);
    }
}
