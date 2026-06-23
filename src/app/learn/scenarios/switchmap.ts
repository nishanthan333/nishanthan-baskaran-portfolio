import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subscription, debounceTime, mergeMap, switchMap } from 'rxjs';
import { Project } from '../../core/models';
import { ProjectService } from '../../core/project.service';

@Component({
  selector: 'app-scenario-switchmap',
  imports: [ReactiveFormsModule],
  template: `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <h3 style="margin:0">Typeahead search</h3>
        <button (click)="toggle()">{{ fixed() ? '↩ Show broken' : '✓ Show fix' }}</button>
      </div>
      <p class="muted">Mode: <strong>{{ fixed() ? 'switchMap (fixed)' : 'mergeMap (broken)' }}</strong>.
        Type a full word quickly (e.g. “data”). The mock makes shorter queries resolve <em>slower</em>.</p>
      <input [formControl]="search" placeholder="Search…" style="max-width:280px" />
      <ul>
        @for (p of results(); track p.id) { <li>{{ p.name }}</li> }
      </ul>
    </div>

    <div class="card" style="margin-top:1rem">
      <h4>Why it breaks</h4>
      <p><code>mergeMap</code> keeps every in-flight request alive. Because earlier (shorter)
        queries resolve later here, a stale response can land last and overwrite the correct one.</p>
      <h4>The fix</h4>
      <p><code>switchMap</code> cancels the previous inner request whenever a new value arrives,
        so only the latest query’s result is ever shown — the right operator for typeahead/search.</p>
    </div>
  `,
})
export class SwitchMapScenario implements OnInit, OnDestroy {
  private svc = inject(ProjectService);
  readonly search = new FormControl('', { nonNullable: true });
  readonly results = signal<Project[]>([]);
  readonly fixed = signal(false);
  private sub?: Subscription;

  ngOnInit(): void {
    this.wire();
  }

  toggle(): void {
    this.fixed.update((v) => !v);
    this.wire();
  }

  private wire(): void {
    this.sub?.unsubscribe();
    const flatten = this.fixed() ? switchMap : mergeMap;
    this.sub = this.search.valueChanges
      .pipe(debounceTime(150), flatten((term) => this.svc.searchProjects(term)))
      .subscribe((r) => this.results.set(r));
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
