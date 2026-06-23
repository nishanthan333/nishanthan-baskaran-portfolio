import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay, mergeMap } from 'rxjs/operators';
import { Project, Task } from './models';
import { SEED_PROJECTS, SEED_TASKS } from './mock-data';

// In-memory, mutable copies so POST/PUT persist for the session.
let projects: Project[] = SEED_PROJECTS.map((p) => ({ ...p }));
let tasks: Task[] = SEED_TASKS.map((t) => ({ ...t }));
let nextProjectId = 100;
let nextTaskId = 1000;

function ok<T>(body: T, ms = 350): Observable<HttpEvent<T>> {
  return of(new HttpResponse({ status: 200, body })).pipe(delay(ms));
}

function fail(status: number, message: string, ms = 350): Observable<never> {
  return of(null).pipe(
    delay(ms),
    mergeMap(() => throwError(() => new HttpErrorResponse({ status, error: { message } }))),
  );
}

/**
 * Fake backend. Intercepts /api/* requests and returns canned data with
 * artificial latency so async/RxJS behaviour feels real. This file is correct —
 * the bugs live in the application code that consumes it.
 */
export function mockApiInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  const { url, method } = req;
  if (!url.startsWith('/api/')) return next(req);

  // Search: shorter queries resolve LATER (inverse latency). This makes
  // out-of-order responses observable when the wrong flattening operator is used.
  if (method === 'GET' && url.startsWith('/api/projects/search')) {
    const q = (req.params.get('q') ?? '').toLowerCase();
    const ms = Math.max(120, 700 - q.length * 120);
    const result = projects.filter((p) => p.name.toLowerCase().includes(q));
    return ok(result, ms);
  }

  // Tasks for a project. Archived projects' task endpoint is intentionally flaky
  // (returns 500) so consumers must handle errors without killing the stream.
  const tasksMatch = url.match(/^\/api\/projects\/(\d+)\/tasks$/);
  if (method === 'GET' && tasksMatch) {
    const pid = Number(tasksMatch[1]);
    const project = projects.find((p) => p.id === pid);
    if (project?.archived) return fail(500, 'Archived project task service is unavailable');
    return ok(tasks.filter((t) => t.projectId === pid));
  }

  if (method === 'GET' && url === '/api/projects') return ok(projects);

  const projMatch = url.match(/^\/api\/projects\/(\d+)$/);
  if (method === 'GET' && projMatch) {
    const p = projects.find((x) => x.id === Number(projMatch[1]));
    return p ? ok(p) : fail(404, 'Project not found');
  }
  if (method === 'PUT' && projMatch) {
    const id = Number(projMatch[1]);
    projects = projects.map((p) => (p.id === id ? { ...p, ...(req.body as Partial<Project>) } : p));
    return ok(projects.find((p) => p.id === id)!);
  }
  if (method === 'POST' && url === '/api/projects') {
    const created: Project = { id: ++nextProjectId, archived: false, color: '#64748b', ...(req.body as Partial<Project>) } as Project;
    projects = [...projects, created];
    return ok(created);
  }

  const taskMatch = url.match(/^\/api\/tasks\/(\d+)$/);
  if (method === 'GET' && taskMatch) {
    const t = tasks.find((x) => x.id === Number(taskMatch[1]));
    return t ? ok(t) : fail(404, 'Task not found');
  }
  if (method === 'PUT' && taskMatch) {
    const id = Number(taskMatch[1]);
    tasks = tasks.map((t) => (t.id === id ? { ...t, ...(req.body as Partial<Task>) } : t));
    return ok(tasks.find((t) => t.id === id)!);
  }
  if (method === 'POST' && url === '/api/tasks') {
    const created: Task = { id: ++nextTaskId, status: 'todo', ...(req.body as Partial<Task>) } as Task;
    tasks = [...tasks, created];
    return ok(created);
  }

  // GET /api/projects/:id/titles -> existing names (used by the async validator)
  if (method === 'GET' && url === '/api/project-names') {
    return ok(projects.map((p) => p.name.toLowerCase()));
  }

  return fail(404, `No mock handler for ${method} ${url}`);
}
