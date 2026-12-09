import { Component, OnInit, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: false,
  styleUrl: './header.component.scss',
  templateUrl: './header.component.html',
})
export class HeaderComponent implements OnInit {
  isDarkMode = signal(false);
  readonly user: AuthService['user'];

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {
    this.user = this.authService.user;
  }

  get userInitials(): string {
    return this.user()?.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase() ?? 'TF';
  }

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('taskflow-theme');
    this.setTheme(savedTheme === 'dark');
  }

  toggleTheme(): void {
    this.setTheme(!this.isDarkMode());
  }

  private setTheme(isDark: boolean): void {
    this.isDarkMode.set(isDark);
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('taskflow-theme', isDark ? 'dark' : 'light');
  }

  logout(): void{
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }
}
