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
import { TemplateListComponent } from './Components/templates/template-list/template-list.component';
import { TemplateCreateComponent } from './Components/templates/template-create/template-create.component';
import { TemplateDetailsComponent } from './Components/templates/template-details/template-details.component';
import { CommonModule } from '@angular/common';
import { ProjectBoardComponent } from './Components/boards/project-board/project-board.component';
import { BoardListComponent } from './Components/boards/board-list/board-list.component';
import { ProjectListComponent } from './Components/projects/project-list/project-list.component';
import { ProjectCreateComponent } from './Components/projects/project-create/project-create.component';
import { ProjectEditComponent } from './Components/projects/project-edit/project-edit.component';
import { ProjectTrashComponent } from './Components/projects/project-trash/project-trash.component';
import { ProjectAddMemberComponent } from './Components/projects/project-add-member/project-add-member.component';
import { TaskCreateComponent } from './Components/tasks/task-create/task-create.component';
import { TaskEditComponent } from './Components/tasks/task-edit/task-edit.component';
import { TaskTrashComponent } from './Components/tasks/task-trash/task-trash.component';
import { ProjectTaskListComponent } from './Components/tasks/project-task-list/project-task-list.component';
import { VerifyEmailComponent } from './Components/verify-email/verify-email.component';
import { PasswordSetupComponent } from './Components/password-setup/password-setup.component';
import { ResendVerificationComponent } from './Components/resend-verification/resend-verification.component';

@NgModule({
  declarations: [
    App,
    LoginComponent,
    SignupComponent,
    HomeComponent,
    MainLayoutComponent,
    SidebarComponent,
    HeaderComponent,
    TemplateListComponent,
    TemplateCreateComponent,
    TemplateDetailsComponent,
    ProjectBoardComponent,
    BoardListComponent,
    ProjectListComponent,
    ProjectCreateComponent,
    ProjectEditComponent,
    ProjectTrashComponent,
    ProjectAddMemberComponent,
    TaskCreateComponent,
    TaskEditComponent,
    TaskTrashComponent,
    ProjectTaskListComponent,
    VerifyEmailComponent,
    PasswordSetupComponent,
    ResendVerificationComponent,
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
