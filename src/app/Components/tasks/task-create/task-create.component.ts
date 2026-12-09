import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TaskService } from '../../../services/task.service';
import { BoardService } from '../../../services/board.service';
import { BoardColumn } from '../../../models/board-model';
import {
  CreateTaskRequest,
  TaskPriority
} from '../../../models/task-model';

@Component({
  selector: 'app-task-create',
  standalone: false,
  templateUrl: './task-create.component.html',
  styleUrl: './task-create.component.scss'
})
export class TaskCreateComponent implements OnInit {

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly boardService = inject(BoardService);

  readonly projectId = signal<number | null>(null);
  readonly columns = signal<BoardColumn[]>([]);

  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly loadError = signal('');
  readonly errorMessage = signal('');

  readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High'];

  readonly taskForm = this.fb.group({
    title: ['', [
      Validators.required,
      Validators.pattern(/\S/),
      Validators.maxLength(200)
    ]],

    description: ['', Validators.maxLength(2000)],

    priority: this.fb.control<TaskPriority>(
      'Medium', Validators.required
    ),

    dueDate: [''],

    boardColumnId: [0, [
      Validators.required,
      Validators.min(1)
    ]]
  });

  ngOnInit(): void {

    const projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    if (!Number.isInteger(projectId) || projectId <= 0) {
      this.loadError.set('Invalid project ID.');
      return;
    }

    this.projectId.set(projectId);
    this.loadColumns(projectId);
  }

  loadColumns(projectId: number): void {

    this.isLoading.set(true);
    this.loadError.set('');

    this.boardService.getMyBoard(projectId).subscribe({

      next: (board) => {

        this.columns.set(
          [...board.columns].sort(
            (a, b) => a.position - b.position
          )
        );

        this.isLoading.set(false);
      },

      error: (error: HttpErrorResponse) => {

        this.loadError.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to load board columns.'
        );

        this.isLoading.set(false);
      }
    });
  }

  createTask(): void {

    this.taskForm.markAllAsTouched();

    const projectId = this.projectId();

    if (this.taskForm.invalid ||
        this.isSubmitting() ||
        this.isLoading() ||
        this.loadError() ||
        projectId === null) {
      return;
    }

    const value = this.taskForm.getRawValue();

    const request: CreateTaskRequest = {
      title: value.title.trim(),
      description: value.description.trim() || null,
      priority: value.priority,
      dueDate: value.dueDate || null,
      boardColumnId: value.boardColumnId
    };

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.taskService.createTask(projectId, request).subscribe({

      next: () => {
        this.isSubmitting.set(false);
        this.backToBoard();
      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.detail ??
          error.error?.title ??
          'Unable to create task.'
        );

        this.isSubmitting.set(false);
      }
    });
  }

  backToBoard(): void {

    const projectId = this.projectId();

    if (projectId === null) {
      this.router.navigate(['/projects']);
      return;
    }

    this.router.navigate(['/projects', projectId, 'board']);
  }
}