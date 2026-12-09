import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';
import { TaskService } from '../../services/task.service';
import { Project } from '../../models/project-model';
import { Task } from '../../models/task-model';
import { forkJoin, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.auth.user;
  readonly meResult = signal('');
  readonly projects = signal<Project[]>([]);
  readonly tasks = signal<Task[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly greeting = new Date().getHours() < 12 ? 'morning' : 'afternoon';

  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);

  ngOnInit(): void {
    this.projectService.getMyProjects().pipe(
      switchMap(projects => projects.length
        ? forkJoin(projects.map(project => this.taskService.getMyTasks(project.projectId))).pipe(
            switchMap(taskGroups => of({ projects, tasks: taskGroups.flat() })))
        : of({ projects, tasks: [] as Task[] }))
    ).subscribe({
      next: ({ projects, tasks }) => {
        this.projects.set(projects);
        this.tasks.set(tasks);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load your workspace overview.');
        this.isLoading.set(false);
      },
    });
  }

  get dueThisWeekCount(): number {
    const now = new Date();
    const weekAhead = new Date(now);
    weekAhead.setDate(now.getDate() + 7);
    return this.tasks().filter(task => {
      if (!task.dueDate) return false;
      const due = new Date(task.dueDate);
      return due >= new Date(now.toDateString()) && due <= weekAhead;
    }).length;
  }

  openProject(projectId: number): void {
    this.router.navigate(['/projects', projectId, 'board']);
  }

  // Calls a protected endpoint to prove the bearer token + refresh flow work.
  callMe(): void {
    this.auth.getMe().subscribe({
      next: (result) => this.meResult.set(JSON.stringify(result)),
      error: (err) => this.meResult.set(`Failed: ${err.status}`),
    });
  }

  logout(): void {
    this.auth.logout().subscribe({
      complete: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }

  // Revokes every session of this user on all devices.
  logoutAll(): void {
    this.auth.logoutAll().subscribe({
      complete: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }
}
