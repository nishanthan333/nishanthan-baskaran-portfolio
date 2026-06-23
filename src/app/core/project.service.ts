import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { Project, Task } from './models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);

  // Signal store: the single source of truth for projects.
  private readonly _projects = signal<Project[]>([]);
  readonly projects = this._projects.asReadonly();
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly activeProjects = computed(() => this._projects().filter((p) => !p.archived));

  loadProjects(): void {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<Project[]>('/api/projects').subscribe({
      next: (projects) => {
        this._projects.set(projects);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Failed to load projects');
        this.loading.set(false);
      },
    });
  }

  getProject(id: number): Observable<Project> {
    return this.http.get<Project>(`/api/projects/${id}`);
  }

  getTasks(projectId: number): Observable<Task[]> {
    return this.http.get<Task[]>(`/api/projects/${projectId}/tasks`);
  }

  searchProjects(term: string): Observable<Project[]> {
    return this.http.get<Project[]>('/api/projects/search', { params: new HttpParams().set('q', term) });
  }

  existingProjectNames(): Observable<string[]> {
    return this.http.get<string[]>('/api/project-names');
  }

  // BUG-01 [rxjs]: shareReplay(1) caches the FIRST response forever. After a new
  // project is created the dashboard keeps showing the stale cached list.
  private projectsCache$ = this.http.get<Project[]>('/api/projects').pipe(shareReplay(1));
  getProjectsCached(): Observable<Project[]> {
    return this.projectsCache$;
  }

  createProject(input: Pick<Project, 'name' | 'description' | 'color'>): Observable<Project> {
    return this.http.post<Project>('/api/projects', input);
  }

  addProjectToStore(project: Project): void {
    // BUG-02 [change-detection/signals]: mutating the array in place and calling
    // set() with the SAME reference. Signal equality check sees no change, so
    // computed()s and OnPush views relying on this signal never update.
    const current = this._projects();
    current.push(project);
    this._projects.set(current);
  }

  getTask(id: number): Observable<Task> {
    return this.http.get<Task>(`/api/tasks/${id}`);
  }

  createTask(input: Partial<Task>): Observable<Task> {
    return this.http.post<Task>('/api/tasks', input);
  }

  updateTask(id: number, input: Partial<Task>): Observable<Task> {
    return this.http.put<Task>(`/api/tasks/${id}`, input);
  }
}
