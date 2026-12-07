import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Board } from '../../models/board-model';
import { BoardService } from '../../services/board.service';

@Component({
  selector: 'app-boards',
  standalone: false,
  styleUrl: './boards.component.scss',
  templateUrl: './boards.component.html',
})
export class BoardsComponent implements OnInit {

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