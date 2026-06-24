import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-scenario-signal-mutate',
  templateUrl: './signal-mutate.html',
  styleUrl: './signal-mutate.scss',
})
export class SignalMutateScenario {
  readonly fixed = signal(false);
  readonly profile = signal({ name: 'Ada Lovelace', visits: 0 });

  bump(): void {
    if (this.fixed()) {
      this.profile.update((p) => ({ ...p, visits: p.visits + 1 }));
    } else {
      const p = this.profile();
      p.visits++;
      this.profile.set(p); // same reference -> no update
    }
  }
}
