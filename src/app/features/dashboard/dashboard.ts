import { AfterViewInit, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Project } from '../../core/models';
import { ProjectService } from '../../core/project.service';
import { APP_CONFIG } from '../../core/app-config.token';

@Component({
  selector: 'app-dashboard',
  template: `
    <h2>{{ config.appName }} Dashboard</h2>
    <!-- BUG-04 [change-detection]: headerNote is mutated in ngAfterViewInit, after
         this binding has already been checked -> ExpressionChangedAfterItHasBeenChecked
         in dev mode. Open the console to see it. -->
    <p class="muted">{{ headerNote }}</p>

    <div class="grid" style="grid-template-columns: repeat(3, 1fr);">
      <div class="card">
        <p class="muted">Total projects</p>
        <strong style="font-size:2rem">{{ stats().total }}</strong>
      </div>
      <div class="card">
        <p class="muted">Active</p>
        <strong style="font-size:2rem">{{ stats().active }}</strong>
      </div>
      <div class="card">
        <p class="muted">Archived</p>
        <strong style="font-size:2rem">{{ stats().archived }}</strong>
      </div>
    </div>

    <p class="muted" style="margin-top:1rem">
      Tip: add a project on the Projects page, then come back here.
    </p>
  `,
})
export class Dashboard implements OnInit, AfterViewInit {
  private svc = inject(ProjectService);
  readonly config = inject(APP_CONFIG);

  headerNote = 'Loading your workspace…';
  readonly projects = signal<Project[]>([]);

  readonly stats = computed(() => {
    const all = this.projects();
    return {
      total: all.length,
      active: all.filter((p) => !p.archived).length,
      archived: all.filter((p) => p.archived).length,
    };
  });

  ngOnInit(): void {
    // BUG-01 [rxjs]: getProjectsCached() is backed by shareReplay(1) and never
    // refreshes. Newly created projects never appear here.
    this.svc.getProjectsCached().subscribe((p) => this.projects.set(p));
  }

  ngAfterViewInit(): void {
    this.headerNote = 'Welcome back! Here is your workspace overview.';
  }
}
