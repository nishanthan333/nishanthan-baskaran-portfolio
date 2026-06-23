import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { interval } from 'rxjs';
import { Project, Task } from '../../core/models';
import { ProjectService } from '../../core/project.service';
import { TaskList } from './task-list';

@Component({
  selector: 'app-project-detail',
  imports: [TaskList, RouterLink],
  template: `
    <a routerLink="/projects" class="muted">← All projects</a>
    <h2>{{ project()?.name ?? 'Project' }}</h2>
    <p class="muted">{{ project()?.description }}</p>

    @if (tasksError()) {
      <p class="error">{{ tasksError() }}</p>
    }

    <div class="row" style="margin:1rem 0">
      <a class="primary" style="text-decoration:none" [routerLink]="['/projects', project()?.id, 'tasks', 'new']">+ New task</a>
      <button (click)="markAllDone()">Mark all done</button>
      <span class="muted">Live tick: {{ tick() }}</span>
    </div>

    <app-task-list [tasks]="tasks()" />
  `,
})
export class ProjectDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private svc = inject(ProjectService);

  readonly project = signal<Project | null>(null);
  readonly tasks = signal<Task[]>([]);
  readonly tasksError = signal<string | null>(null);
  readonly tick = signal(0);

  ngOnInit(): void {
    // BUG-07 [routing]: reads the id from snapshot ONCE and ignores the resolver.
    // When navigating from /projects/1 to /projects/2 Angular reuses this component
    // instance, ngOnInit does not run again, and the page keeps showing project 1.
    // (The resolved `project` in route.data is also thrown away.)
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getProject(id).subscribe((p) => this.project.set(p));

    // BUG-09 [rxjs]: no error handler / catchError. For archived projects the task
    // endpoint returns 500; the error is swallowed and the user sees nothing.
    this.svc.getTasks(id).subscribe((t) => this.tasks.set(t));

    // BUG-08 [rxjs]: this interval subscription is never cleaned up. Navigate away
    // and the timer keeps running (and keeps the component in memory) forever.
    interval(1000).subscribe(() => this.tick.update((v) => v + 1));
  }

  markAllDone(): void {
    // BUG-10 [change-detection]: mutates the array items in place and re-sets the
    // SAME array reference. The OnPush <app-task-list> never sees a new @Input
    // reference, so the table does not update.
    const list = this.tasks();
    list.forEach((t) => (t.status = 'done'));
    this.tasks.set(list);
  }
}
