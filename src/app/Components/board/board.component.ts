import { Component, OnInit, signal } from '@angular/core';
import { Board } from '../../models/board-model';
import { Task } from '../../models/task-model';
import { ActivatedRoute } from '@angular/router';
import { BoardService } from '../../services/board.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-board',
  standalone: false,
  styleUrl: './board.component.scss',
  templateUrl: './board.component.html',
})
export class BoardComponent implements OnInit{
  board = signal<Board | null>(null);
  tasks = signal<Task[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');

  constructor(
    private readonly route: ActivatedRoute,
    private readonly boardService: BoardService,
  ){}

  ngOnInit(): void {
    const projectId = Number(this.route.snapshot.paramMap.get('projectId'));

    if(!Number.isInteger(projectId) || projectId <= 0){
      this.errorMessage.set('Invalid Project Id!');
      return;
    }
    this.loadBoard(projectId);
  }

  loadBoard(projectId: number): void{
    this.isLoading.set(true);
    this.errorMessage.set('');

    forkJoin({
      board: this.boardService.getMyBoard(projectId),
      tasks: this.boardService.getMyTasks(projectId)
    }).subscribe({
      next:(result) => {
        this.board.set(result.board);
        this.tasks.set(result.tasks);
        this.isLoading.set(false);
      },
      error:(error) => {
        this.errorMessage.set(
          error.error?.detail ?? 'Unable to load the board'
        );
        this.isLoading.set(false);
      }
    });
  }

  getTasksForColumn(columnId: number): Task[] {
    return this.tasks().filter(
      task => task.boardColumnId === columnId
    )
  }
}

