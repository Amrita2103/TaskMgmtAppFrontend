import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Components/login/login.component';
import { SignupComponent } from './Components/signup/signup.component';
import { HomeComponent } from './Components/home/home.component';
import { authGuard, guestGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './Components/main-layout/main-layout.component';
import { ProjectsComponent } from './Components/projects/projects.component';
import { TemplatesComponent } from './Components/templates/templates.component';
import { TemplateCreateComponent } from './Components/template-create/template-create.component';
import { TemplateDetailsComponent } from './Components/template-details/template-details.component';
import { BoardComponent } from './Components/board/board.component';
import { BoardsComponent } from './Components/boards/boards.component';
import { ProjectCreateComponent } from './Components/project-create/project-create.component';
import { ProjectEditComponent } from './Components/project-edit/project-edit.component';
import { ProjectTrashComponent } from './Components/project-trash/project-trash.component';
import { ProjectAddMemberComponent } from './Components/project-add-member/project-add-member.component';
import { TaskCreateComponent } from './Components/task-create/task-create.component';
import { TaskEditComponent } from './Components/task-edit/task-edit.component';
import { TaskTrashComponent } from './Components/task-trash/task-trash.component';
import { ProjectTasksComponent } from './Components/project-tasks/project-tasks.component';
const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [guestGuard] },
  {
    path: '', component: MainLayoutComponent, canActivate: [authGuard], children: [
      {path: 'home', component: HomeComponent},
      {path: 'projects', component: ProjectsComponent,},
      {path: 'templates', component: TemplatesComponent,},
      {path: 'boards', component: BoardsComponent},
      {path: 'templates/create', component: TemplateCreateComponent,},
      {path: 'templates/:templateId', component: TemplateDetailsComponent},
      {path: 'projects/:projectId/board', component: BoardComponent},
      {path: '', redirectTo: 'home', pathMatch: 'full',},
      {path: 'projects/create', component: ProjectCreateComponent},
      {path: 'projects/:projectId/edit', component: ProjectEditComponent},
      {path: 'projects/trash',component: ProjectTrashComponent},
      {path: 'projects/:projectId/members/add',component: ProjectAddMemberComponent},
      {path: 'projects/:projectId/tasks/create',component: TaskCreateComponent},
      {path: 'projects/:projectId/tasks/:taskId/edit',component: TaskEditComponent},
      {path: 'projects/:projectId/tasks/trash',component: TaskTrashComponent},
      {path: 'projects/:projectId/tasks/all', component: ProjectTasksComponent},
    ]
  },
  { path: '**', redirectTo: 'home' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
