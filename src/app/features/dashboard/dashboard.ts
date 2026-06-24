import { AfterViewInit, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Project } from '../../core/models';
import { ProjectService } from '../../core/project.service';
import { APP_CONFIG } from '../../core/app-config.token';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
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
