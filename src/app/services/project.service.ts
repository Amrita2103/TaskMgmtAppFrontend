import { Injectable, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {  Project, ProjectRequest, TrashedProject, UpdateProjectTemplateRequest, AddProjectMemberRequest } from '../models/project-model';

@Injectable({
    providedIn: 'root'
})

export class ProjectService {
    private readonly apiUrl = `${environment.apiUrl}/projects`;
    constructor(private readonly http:HttpClient){}

    getMyProjects(): Observable<Project[]> {
        return this.http.get<Project[]>(this.apiUrl);
    }

     // Get a project by ID
    getProjectById(projectId: number): Observable<Project> {
        return this.http.get<Project>(
            `${this.apiUrl}/${projectId}`
        );
    }

    // Create a project
    createProject(request: ProjectRequest): Observable<Project> {
        return this.http.post<Project>(
            this.apiUrl,
            request
        );
    }

    //  Update a project
    updateProject(
        projectId: number,
        request: ProjectRequest
    ): Observable<Project> {
        return this.http.put<Project>(
            `${this.apiUrl}/${projectId}`,
            request
        );
    }

    // Soft-delete a project
    deleteProject(projectId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${projectId}`
        );
    }

    // Get trashed projects
    getTrash(): Observable<TrashedProject[]> {
        return this.http.get<TrashedProject[]>(
            `${this.apiUrl}/trash`
        );
    }

    // Restore a deleted project
    restoreProject(projectId: number): Observable<Project> {
        return this.http.post<Project>(
            `${this.apiUrl}/${projectId}/restore`,
            null
        );
    }

    //  Change a project's Kanban template
    updateProjectTemplate(
        projectId: number,
        request: UpdateProjectTemplateRequest
    ): Observable<Project> {
        return this.http.put<Project>(
            `${this.apiUrl}/${projectId}/template`,
            request
        );
    }

    //  Add a member to a project
    addProjectMember(
        projectId: number,
        request: AddProjectMemberRequest
    ): Observable<void> {
        return this.http.post<void>(
            `${this.apiUrl}/${projectId}/members`,
            request
        );
    }
}
