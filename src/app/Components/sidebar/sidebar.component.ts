import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  styleUrl: './sidebar.component.scss',
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  readonly isCollapsed = signal(false);

  toggleSidebar(): void {
    this.isCollapsed.update(collapsed => !collapsed);
  }
}
