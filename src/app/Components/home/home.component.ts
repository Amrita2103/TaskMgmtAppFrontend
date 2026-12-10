import { Component, computed, inject, OnInit, signal } from '@angular/core';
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
  readonly taskFilters = signal({ query: '', priority: '', dueDate: '' });
  readonly projectFilters = signal({ query: '', status: '', role: '' });
  private readonly taskPageSize = 10;
  private readonly taskPriorityOrder: Record<Task['priority'], number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};
readonly taskPage = signal(1);

readonly taskPageCount = computed(() =>
  Math.ceil(this.filteredTasks().length / this.taskPageSize)
);
readonly sortedTasks = computed(() =>
  [...this.tasks()].sort((first, second) => {
    const priorityDifference =
      this.taskPriorityOrder[first.priority] -
      this.taskPriorityOrder[second.priority];

    if (priorityDifference !== 0) {
      return priorityDifference;
    }

    const firstDue = first.dueDate ? Date.parse(first.dueDate) : Infinity;
    const secondDue = second.dueDate ? Date.parse(second.dueDate) : Infinity;

    if (firstDue === secondDue) {
      return first.taskId - second.taskId;
    }

    return firstDue - secondDue;
  })
);

  private readonly filteredTasks = computed(() => {
    const { query, priority, dueDate } = this.taskFilters();
    const search = query.trim().toLowerCase();
    return this.sortedTasks().filter(task =>
      task.title.toLowerCase().includes(search) &&
      (!priority || task.priority === priority) &&
      (!dueDate || task.dueDate === dueDate)
    );
  });

  readonly visibleTasks = computed(() => {
    const start = (this.taskPage() - 1) * this.taskPageSize;
    return this.filteredTasks().slice(start, start + this.taskPageSize);
  });
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly greeting = new Date().getHours() < 12 ? 'morning' : 'afternoon';

  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  changeTaskPage(page: number): void {
  if (page >= 1 && page <= this.taskPageCount()) {
    this.taskPage.set(page);
  }
  }
  private readonly projectPageSize = 3;
readonly projectPage = signal(1);

  private readonly filteredProjects = computed(() => {
    const { query, status, role } = this.projectFilters();
    const search = query.trim().toLowerCase();
    return this.projects().filter(project =>
      project.name.toLowerCase().includes(search) &&
      (!status || project.status === status) &&
      (!role || project.myRole === role)
    );
  });

readonly projectPageCount = computed(() =>
  Math.ceil(this.filteredProjects().length / this.projectPageSize)
);

readonly visibleProjects = computed(() => {
  const start = (this.projectPage() - 1) * this.projectPageSize;
  return this.filteredProjects().slice(start, start + this.projectPageSize);
});

changeProjectPage(page: number): void {
  if (page >= 1 && page <= this.projectPageCount()) {
    this.projectPage.set(page);
  }
}

  updateTaskFilter(field: 'query' | 'priority' | 'dueDate', value: string): void {
    this.taskFilters.update(filters => ({ ...filters, [field]: value }));
    this.taskPage.set(1);
  }

  updateProjectFilter(field: 'query' | 'status' | 'role', value: string): void {
    this.projectFilters.update(filters => ({ ...filters, [field]: value }));
    this.projectPage.set(1);
  }

  async resetTaskFilters(results: HTMLElement): Promise<void> {
    await this.playResetFlash(results);
    this.taskFilters.set({ query: '', priority: '', dueDate: '' });
    this.taskPage.set(1);
  }

  async resetProjectFilters(results: HTMLElement): Promise<void> {
    await this.playResetFlash(results);
    this.projectFilters.set({ query: '', status: '', role: '' });
    this.projectPage.set(1);
  }

  private async playResetFlash(results: HTMLElement): Promise<void> {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const flash = results.animate(
      [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }],
      { duration: 160, easing: 'ease-in-out' }
    );
    await flash.finished;
  }

  closeFilterOnOutsideClick(panel: HTMLDetailsElement, event: MouseEvent): void {
    const target = event.target;
    if (panel.open && target instanceof Node && !panel.contains(target)) {
      panel.open = false;
    }
  }

  closeFilterPanel(panel: HTMLDetailsElement): void {
    panel.open = false;
    panel.querySelector('summary')?.focus();
  }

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
