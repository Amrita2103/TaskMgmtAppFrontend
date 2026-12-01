import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Components/login/login.component';
import { SignupComponent } from './Components/signup/signup.component';
import { HomeComponent } from './Components/home/home.component';
import { authGuard, guestGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './Components/main-layout/main-layout.component';
import { ProjectsComponent } from './Components/projects/projects.component';
import { TemplatesComponent } from './Components/templates/templates.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [guestGuard] },
  {
    path: '', component: MainLayoutComponent, canActivate: [authGuard], children: [
      {path: 'home', component: HomeComponent},
      {path: 'projects', component: ProjectsComponent,},
      {path: 'templates', component: TemplatesComponent,},
      {path: '', redirectTo: 'home', pathMatch: 'full',}
    ]
  },
  { path: '**', redirectTo: 'home' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
