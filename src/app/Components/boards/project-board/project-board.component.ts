import { Component, OnInit, signal } from '@angular/core';
import { Board } from '../../../models/board-model';
import { Task } from '../../../models/task-model';
import { ActivatedRoute,Router } from '@angular/router';
import { BoardService } from '../../../services/board.service';
import { map, switchMap } from 'rxjs';
import { TaskService } from '../../../services/task.service';

@Component({
  selector: 'app-project-board',
  standalone: false,
  styleUrl: './project-board.component.scss',
  templateUrl: './project-board.component.html',
})
export class ProjectBoardComponent implements OnInit{
  board = signal<Board | null>(null);
  tasks = signal<Task[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  deletingTaskId = signal<number | null>(null);
  deleteError = signal('');
  movingTaskId = signal<number | null>(null);
  moveError = signal('');
  projectId = signal<number>(0);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly boardService: BoardService,
    private readonly router: Router,
    private readonly taskService: TaskService
  ){}

 ngOnInit(): void {
  const projectId = Number(
    this.route.snapshot.paramMap.get('projectId')
  );

  if (!Number.isInteger(projectId) || projectId <= 0) {
    this.errorMessage.set('Invalid Project Id!');
    return;
  }

  this.projectId.set(projectId);
  this.loadBoard(projectId);
}

  loadBoard(projectId: number): void{
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.board.set(null);
    this.tasks.set([]);

    this.boardService.getMyBoard(projectId).pipe(
      switchMap((board) => this.boardService.getMyTasks(projectId).pipe(
        map((tasks) => ({ board, tasks }))
      ))
    ).subscribe({
      next: ({ board, tasks }) => {
        this.board.set({
          ...board,
          columns: [...board.columns].sort((first, second) => first.position - second.position)
        });
        this.tasks.set(tasks);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(this.getErrorMessage(error));
        this.isLoading.set(false);
      }
    });
  }

  deleteTask(projectId: number, task: Task): void {

  if (this.deletingTaskId() !== null) {
    return;
  }

  if (!window.confirm(`Delete "${task.title}"?`)) {
    return;
  }

  this.deletingTaskId.set(task.taskId);
  this.deleteError.set('');

  this.taskService.deleteTask(projectId, task.taskId).subscribe({

    next: () => {

      this.tasks.update(tasks =>
        tasks.filter(t => t.taskId !== task.taskId)
      );

      this.deletingTaskId.set(null);
    },

    error: (error) => {

      this.deleteError.set(
        error.error?.detail ??
        error.error?.title ??
        'Unable to delete task.'
      );

      this.deletingTaskId.set(null);
    }
  });
}

  private getErrorMessage(error: any): string {
    return error?.error?.detail
      ?? error?.error?.title
      ?? error?.message
      ?? 'Unable to load the board.';
  }

  getTasksForColumn(columnId: number): Task[] {
    return this.tasks().filter(
      task => task.boardColumnId === columnId
    )
  }

  moveTask(task: Task, targetColumnId: number): void {
    if (task.boardColumnId === targetColumnId || this.movingTaskId() !== null) return;

    this.movingTaskId.set(task.taskId);
    this.moveError.set('');
    this.taskService.updateTask(this.projectId(), task.taskId, {
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate,
      boardColumnId: targetColumnId,
    }).subscribe({
      next: (updatedTask) => {
        this.tasks.update(tasks => tasks.map(current =>
          current.taskId === task.taskId ? updatedTask : current
        ));
        this.movingTaskId.set(null);
      },
      error: (error) => {
        this.moveError.set(this.getErrorMessage(error));
        this.movingTaskId.set(null);
      },
    });
  }

  onTaskDragStart(event: DragEvent, task: Task): void {
    event.dataTransfer?.setData('text/plain', String(task.taskId));
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  onColumnDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  }

  onColumnDrop(event: DragEvent, columnId: number): void {
    event.preventDefault();
    const taskId = Number(event.dataTransfer?.getData('text/plain'));
    const task = this.tasks().find(item => item.taskId === taskId);
    if (task) this.moveTask(task, columnId);
  }
  openCreateTask(projectId: number): void {
  this.router.navigate([
    '/projects', projectId, 'tasks', 'create'
  ]);
}
  openEditTask(projectId: number, taskId: number): void {
  this.router.navigate([
    '/projects', projectId, 'tasks', taskId, 'edit'
  ]);
} 

  openTaskTrash(projectId: number): void {
  this.router.navigate([
    '/projects', projectId, 'tasks', 'trash'
  ]);
}

}

