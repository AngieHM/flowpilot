import { Routes } from '@angular/router';
import { Dashboard } from './features/dashboard/dashboard';
import { WorkspaceLayout } from './layout/workspace-layout/workspace-layout';
import { Projects } from './features/projects/projects';
import { Board } from './features/board/board';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { WorkspaceOnboarding } from './features/workspace-onboarding/workspace-onboarding';
import { WorkspaceSelection } from './features/workspace-selection/workspace-selection';
import { authGuard } from './core/guards/auth.guard';
import { ProjectDetails } from './features/projects/project-details/project-details';
import { Tasks } from './features/tasks/tasks';
import { Teams } from './features/teams/teams';
import { Settings } from './features/settings/settings';
import { Help } from './features/help/help';

export const routes: Routes = [
  {
    path: 'register',
    component: Register
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'workspace-onboarding',
    canActivate: [authGuard],
    component: WorkspaceOnboarding
  },
  {
    path: 'workspace-selection',
    canActivate: [authGuard],
    component: WorkspaceSelection,
  },
  {
    path: '',
    canActivate: [authGuard],
    component: WorkspaceLayout,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'projects/:id', component: ProjectDetails },
      { path: 'projects', component: Projects },
      { path: 'tasks', component: Tasks },
      { path: 'board', component: Board },
      { path: 'teams', component: Teams },
      { path: 'settings', component: Settings },
      { path: 'help', component: Help },
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];