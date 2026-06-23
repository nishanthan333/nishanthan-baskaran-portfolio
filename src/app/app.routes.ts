import { Routes } from '@angular/router';
import { projectResolver } from './core/project.resolver';
import { unsavedChangesGuard } from './core/unsaved-changes.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'projects',
    loadComponent: () => import('./features/projects/projects-list').then((m) => m.ProjectsList),
  },
  {
    path: 'projects/:id',
    loadComponent: () => import('./features/projects/project-detail').then((m) => m.ProjectDetail),
    resolve: { project: projectResolver },
  },
  {
    path: 'projects/:id/tasks/new',
    loadComponent: () => import('./features/tasks/task-form').then((m) => m.TaskForm),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'tasks/:id/edit',
    loadComponent: () => import('./features/tasks/task-form').then((m) => m.TaskForm),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'settings',
    loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
  },
  {
    path: 'learn',
    loadChildren: () => import('./learn/learn.routes').then((m) => m.LEARN_ROUTES),
  },
  { path: '**', redirectTo: 'dashboard' },
];
