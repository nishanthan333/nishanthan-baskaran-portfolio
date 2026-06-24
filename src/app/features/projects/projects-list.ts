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
  templateUrl: './projects-list.html',
  styleUrl: './projects-list.scss',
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
