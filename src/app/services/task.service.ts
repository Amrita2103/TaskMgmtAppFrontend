import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {Task, CreateTaskRequest, UpdateTaskRequest, TrashedTask} from '../models/task-model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/projects`;

  // Get all my tasks within a project
  getMyTasks(projectId: number): Observable<Task[]> {
    return this.http.get<Task[]>(
      `${this.apiUrl}/${projectId}/tasks`
    );
  }

  // Admin only: get everyone's tasks within a project
  getAllProjectTasks(projectId: number): Observable<Task[]> {
    return this.http.get<Task[]>(
      `${this.apiUrl}/${projectId}/tasks/all`
    );
  }

  // Get an individual task
  getTaskById(projectId: number, taskId: number): Observable<Task> {
    return this.http.get<Task>(
      `${this.apiUrl}/${projectId}/tasks/${taskId}`
    );
  }

  // Create a task
  createTask(
    projectId: number,
    request: CreateTaskRequest
  ): Observable<Task> {
    return this.http.post<Task>(
      `${this.apiUrl}/${projectId}/tasks`,
      request
    );
  }

  // Update a task, including its board column
  updateTask(
    projectId: number,
    taskId: number,
    request: UpdateTaskRequest
  ): Observable<Task> {
    return this.http.put<Task>(
      `${this.apiUrl}/${projectId}/tasks/${taskId}`,
      request
    );
  }

  // Soft delete a task
  deleteTask(projectId: number, taskId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${projectId}/tasks/${taskId}`
    );
  }

  // Restore a deleted task
  restoreTask(projectId: number, taskId: number): Observable<Task> {
    return this.http.post<Task>(
      `${this.apiUrl}/${projectId}/tasks/${taskId}/restore`,
      null
    );
  }
 
  getTrash(projectId: number): Observable<TrashedTask[]> {
    return this.http.get<TrashedTask[]>(
        `${this.apiUrl}/${projectId}/tasks/trash`
    );
  }
  
}