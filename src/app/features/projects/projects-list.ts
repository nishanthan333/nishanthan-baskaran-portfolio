import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, mergeMap } from 'rxjs/operators';
import { Project } from '../../core/models';
import { ProjectService } from '../../core/project.service';

@Component({
  selector: 'app-projects-list',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2>Projects</h2>

    <div class="row" style="margin-bottom:1rem">
      <input [formControl]="search" placeholder="Search projects…" style="max-width:280px" />
      @if (svc.loading()) { <span class="muted">Loading…</span> }
    </div>

    @if (svc.error()) { <p class="error">{{ svc.error() }}</p> }

    <div class="grid" style="grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));">
      <!-- BUG-06 [perf]: tracking by $index instead of project identity. When the
           list reorders/filters, Angular reuses DOM nodes by position, causing
           wrong content reuse and lost element state. -->
      @for (p of displayed(); track $index) {
        <a class="card" [routerLink]="['/projects', p.id]" style="text-decoration:none; color:inherit">
          <span class="badge" [style.background]="p.color" style="color:#fff">{{ heavyLabel(p) }}</span>
          <h3 style="margin:0.5rem 0 0.25rem">{{ p.name }}</h3>
          <p class="muted" style="margin:0">{{ p.description }}</p>
        </a>
      } @empty {
        <p class="muted">No projects match.</p>
      }
    </div>

    <div class="card" style="margin-top:1.5rem; max-width:420px">
      <h3>Add a project</h3>
      <form [formGroup]="form" (ngSubmit)="add()">
        <div class="field">
          <label>Name</label>
          <input formControlName="name" />
        </div>
        <div class="field">
          <label>Description</label>
          <input formControlName="description" />
        </div>
        <button class="primary" type="submit" [disabled]="form.invalid">Add project</button>
      </form>
    </div>
  `,
})
export class ProjectsList implements OnInit {
  readonly svc = inject(ProjectService);

  readonly search = new FormControl('', { nonNullable: true });
  readonly term = signal('');
  readonly results = signal<Project[]>([]);

  readonly displayed = computed(() =>
    this.term().trim() ? this.results() : this.svc.activeProjects(),
  );

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl('', { nonNullable: true }),
  });

  ngOnInit(): void {
    this.svc.loadProjects();

    this.search.valueChanges
      .pipe(
        debounceTime(250),
        // BUG-05 [rxjs]: mergeMap does not cancel in-flight requests. With variable
        // latency, a slower earlier response can arrive AFTER a faster later one,
        // leaving stale results on screen. Type fast and watch the list.
        mergeMap((term) => {
          this.term.set(term);
          return this.svc.searchProjects(term);
        }),
        takeUntilDestroyed(),
      )
      .subscribe((r) => this.results.set(r));
  }

  // BUG-17 [perf]: a non-trivial function called directly from the template runs on
  // EVERY change-detection cycle, for every row. Move derived values to a signal/
  // computed or precompute them.
  heavyLabel(p: Project): string {
    let acc = 0;
    for (let i = 0; i < 2_000_000; i++) acc += i % 7;
    return p.name.slice(0, 2).toUpperCase() + (acc > -1 ? '' : '');
  }

  add(): void {
    if (this.form.invalid) return;
    const { name, description } = this.form.getRawValue();
    this.svc.createProject({ name, description, color: '#64748b' }).subscribe((created) => {
      this.svc.addProjectToStore(created);
      this.form.reset();
    });
  }
}
