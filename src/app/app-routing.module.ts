import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Components/login/login.component';
import { SignupComponent } from './Components/signup/signup.component';
import { HomeComponent } from './Components/home/home.component';
import { authGuard, guestGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './Components/main-layout/main-layout.component';
import { ProjectListComponent } from './Components/projects/project-list/project-list.component';
import { TemplateListComponent } from './Components/templates/template-list/template-list.component';
import { TemplateCreateComponent } from './Components/templates/template-create/template-create.component';
import { TemplateDetailsComponent } from './Components/templates/template-details/template-details.component';
import { ProjectBoardComponent } from './Components/boards/project-board/project-board.component';
import { BoardListComponent } from './Components/boards/board-list/board-list.component';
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
const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [guestGuard] },
  { path: 'verify-email', component: VerifyEmailComponent },
  { path: 'password-setup', component: PasswordSetupComponent },
  {
    path: '', component: MainLayoutComponent, canActivate: [authGuard], children: [
      {path: 'home', component: HomeComponent},
      {path: 'projects', component: ProjectListComponent,},
      {path: 'templates', component: TemplateListComponent,},
      {path: 'boards', component: BoardListComponent},
      {path: 'templates/create', component: TemplateCreateComponent,},
      {path: 'templates/:templateId', component: TemplateDetailsComponent},
      {path: 'projects/:projectId/board', component: ProjectBoardComponent},
      {path: '', redirectTo: 'home', pathMatch: 'full',},
      {path: 'projects/create', component: ProjectCreateComponent},
      {path: 'projects/:projectId/edit', component: ProjectEditComponent},
      {path: 'projects/trash',component: ProjectTrashComponent},
      {path: 'projects/:projectId/members/add',component: ProjectAddMemberComponent},
      {path: 'projects/:projectId/tasks/create',component: TaskCreateComponent},
      {path: 'projects/:projectId/tasks/:taskId/edit',component: TaskEditComponent},
      {path: 'projects/:projectId/tasks/trash',component: TaskTrashComponent},
      {path: 'projects/:projectId/tasks/all', component: ProjectTaskListComponent},
    ]
  },
  { path: '**', redirectTo: 'home' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
