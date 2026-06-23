import { Component, signal } from '@angular/core';

interface Row {
  id: number;
  label: string;
}

@Component({
  selector: 'app-scenario-trackby',
  template: `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <h3 style="margin:0">&#64;for track identity</h3>
        <button (click)="fixed.set(!fixed())">{{ fixed() ? '↩ Show broken' : '✓ Show fix' }}</button>
      </div>
      <p class="muted">Mode: <strong>{{ fixed() ? 'track row.id (fixed)' : 'track $index (broken)' }}</strong>.
        Type into the second box, then click “Prepend row”.</p>
      <button class="primary" (click)="prepend()">Prepend row</button>

      @if (fixed()) {
        @for (row of rows(); track row.id) {
          <div class="row" style="margin-top:0.4rem">
            <span class="badge">#{{ row.id }}</span>
            <input [value]="row.label" />
          </div>
        }
      } @else {
        @for (row of rows(); track $index) {
          <div class="row" style="margin-top:0.4rem">
            <span class="badge">#{{ row.id }}</span>
            <input [value]="row.label" />
          </div>
        }
      }
    </div>

    <div class="card" style="margin-top:1rem">
      <h4>Why it breaks</h4>
      <p>With <code>track $index</code>, Angular keys rows by position. Prepending shifts every index, so
        Angular reuses the existing DOM nodes (and any unsaved input/focus state) for the <em>wrong</em>
        items instead of moving them.</p>
      <h4>The fix</h4>
      <p>Track by a stable identity (<code>track row.id</code>). Angular then matches DOM nodes to the
        same logical item across reorders, preserving element state and minimising DOM work.</p>
    </div>
  `,
})
export class TrackByScenario {
  readonly fixed = signal(false);
  readonly rows = signal<Row[]>([
    { id: 1, label: 'one' },
    { id: 2, label: 'two' },
    { id: 3, label: 'three' },
  ]);
  private next = 100;

  prepend(): void {
    this.rows.set([{ id: ++this.next, label: `new-${this.next}` }, ...this.rows()]);
  }
}
