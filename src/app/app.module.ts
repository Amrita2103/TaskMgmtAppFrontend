import {
  NgModule,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { App } from './app.component';
import { LoginComponent } from './Components/login/login.component';
import { AppRoutingModule } from './app-routing.module';
import { SignupComponent } from './Components/signup/signup.component';
import { HomeComponent } from './Components/home/home.component';
import { AuthService } from './services/auth.service';
import { authInterceptor } from './interceptors/auth.interceptor';
import { csrfInterceptor } from './interceptors/csrf.interceptor';
import { MainLayoutComponent } from './Components/main-layout/main-layout.component';
import { SidebarComponent } from './Components/sidebar/sidebar.component';
import { HeaderComponent } from './Components/header/header.component';
import { TemplatesComponent } from './Components/templates/templates.component';
import { TemplateCreateComponent } from './Components/template-create/template-create.component';
import { TemplateDetailsComponent } from './Components/template-details/template-details.component';
import { CommonModule } from '@angular/common';
import { BoardComponent } from './Components/board/board.component';
import { BoardsComponent } from './Components/boards/boards.component';
import { ProjectsComponent } from './Components/projects/projects.component';
import { ProjectCreateComponent } from './Components/project-create/project-create.component';
import { ProjectEditComponent } from './Components/project-edit/project-edit.component';
import { ProjectTrashComponent } from './Components/project-trash/project-trash.component';
import { ProjectAddMemberComponent } from './Components/project-add-member/project-add-member.component';
import { TaskCreateComponent } from './Components/task-create/task-create.component';
import { TaskEditComponent } from './Components/task-edit/task-edit.component';
import { TaskTrashComponent } from './Components/task-trash/task-trash.component';
import { ProjectTasksComponent } from './Components/project-tasks/project-tasks.component';

@NgModule({
  declarations: [
    App,
    LoginComponent,
    SignupComponent,
    HomeComponent,
    MainLayoutComponent,
    SidebarComponent,
    HeaderComponent,
    TemplatesComponent,
    TemplateCreateComponent,
    TemplateDetailsComponent,
    BoardComponent,
    BoardsComponent,
    ProjectCreateComponent,
    ProjectEditComponent,
    ProjectTrashComponent,
    ProjectAddMemberComponent,
    TaskCreateComponent,
    TaskEditComponent,
    TaskTrashComponent,
    ProjectTasksComponent,
  ],
  imports: [BrowserModule, AppRoutingModule, ReactiveFormsModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withInterceptors([csrfInterceptor, authInterceptor])),
    provideAppInitializer(() => inject(AuthService).initialize()),
  ],
  bootstrap: [App],
})
export class AppModule {}
