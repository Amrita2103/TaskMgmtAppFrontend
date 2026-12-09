import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Board } from '../../../models/board-model';
import { BoardService } from '../../../services/board.service';

@Component({
  selector: 'app-board-list',
  standalone: false,
  styleUrl: './board-list.component.scss',
  templateUrl: './board-list.component.html',
})
export class BoardListComponent implements OnInit {

  boards = signal<Board[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');

  constructor(
    private readonly boardService: BoardService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadBoards();
  }

  loadBoards(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.boardService.getMyBoards().subscribe({
      next: (boards) => {
        this.boards.set(boards);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(
          error?.error?.detail ??
          error?.error?.title ??
          'Unable to load boards.'
        );
        this.isLoading.set(false);
      },
    });
  }

  openBoard(projectId: number): void {
    this.router.navigate(['/projects', projectId, 'board']);
  }
}