import { Injectable} from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Board } from '../models/board-model';
import { Task } from '../models/task-model';

@Injectable({
    providedIn: 'root'
})

export class BoardService {
    private readonly apiUrl = `${environment.apiUrl}/projects`;

    constructor(private readonly http:HttpClient) {    }

    getMyBoard(projectId: number): Observable<Board>{
        return this.http.get<Board>(`${this.apiUrl}/${projectId}/boards/me`);
    }
    getMyTasks(projectId: number): Observable<Task[]>{
        return this.http.get<Task[]>(`${this.apiUrl}/${projectId}/tasks`);
    }
}


