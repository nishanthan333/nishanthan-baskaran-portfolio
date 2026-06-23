import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-scenario-signal-mutate',
  template: `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <h3 style="margin:0">Mutating a signal’s object in place</h3>
        <button (click)="fixed.set(!fixed())">{{ fixed() ? '↩ Show broken' : '✓ Show fix' }}</button>
      </div>
      <p class="muted">Mode: <strong>{{ fixed() ? 'update() new object (fixed)' : 'mutate + set (broken)' }}</strong>.</p>
      <p style="font-size:1.4rem">Visits: <strong>{{ profile().visits }}</strong> — {{ profile().name }}</p>
      <button class="primary" (click)="bump()">Add a visit</button>
    </div>

    <div class="card" style="margin-top:1rem">
      <h4>Why it breaks</h4>
      <p>Signals compare with reference (<code>===</code>) equality by default. Mutating the existing object
        and calling <code>set()</code> with the <em>same</em> reference is a no-op — dependents never
        re-evaluate, so the view freezes even though the data changed.</p>
      <h4>The fix</h4>
      <p>Return a <em>new</em> object via <code>update()</code> with the spread operator and the incremented
        field. The reference changes, equality fails, and everything downstream updates. Treat signal state
        as immutable.</p>
    </div>
  `,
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
