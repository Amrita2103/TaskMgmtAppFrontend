import { Injectable, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project } from '../models/project-model';

@Injectable({
    providedIn: 'root'
})

export class ProjectService {
    private readonly apiUrl = `${environment.apiUrl}/projects`;
    constructor(private readonly http:HttpClient){}

    getMyProjects(): Observable<Project[]> {
        return this.http.get<Project[]>(this.apiUrl);
    }
}
