import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { Project } from './models';
import { ProjectService } from './project.service';

// This resolver is correct: it fetches the project before the route activates so
// the component can read it from route data (no loading flash, no double fetch).
export const projectResolver: ResolveFn<Project> = (route) => {
  const id = Number(route.paramMap.get('id'));
  return inject(ProjectService).getProject(id);
};
