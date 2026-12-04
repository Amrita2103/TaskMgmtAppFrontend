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
      {path: 'projects/trash',component: ProjectTrashComponent}
    ]
  },
  { path: '**', redirectTo: 'home' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
