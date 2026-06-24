import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subscription, debounceTime, mergeMap, switchMap } from 'rxjs';
import { Project } from '../../core/models';
import { ProjectService } from '../../core/project.service';

@Component({
  selector: 'app-scenario-switchmap',
  imports: [ReactiveFormsModule],
  templateUrl: './switchmap.html',
  styleUrl: './switchmap.scss',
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
