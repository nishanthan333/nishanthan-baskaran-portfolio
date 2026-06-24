import { Component, signal } from '@angular/core';

interface Row {
  id: number;
  label: string;
}

@Component({
  selector: 'app-scenario-trackby',
  templateUrl: './trackby.html',
  styleUrl: './trackby.scss',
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
