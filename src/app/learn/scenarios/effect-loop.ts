import { Component, EffectRef, Injector, OnDestroy, effect, inject, runInInjectionContext, signal, untracked } from '@angular/core';

@Component({
  selector: 'app-scenario-effect-loop',
  template: `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <h3 style="margin:0">effect() that writes what it reads</h3>
        <button (click)="setMode(!fixed())">{{ fixed() ? '↩ Show broken' : '✓ Show fix' }}</button>
      </div>
      <p class="muted">Mode: <strong>{{ fixed() ? 'read-only effect (fixed)' : 'self-writing effect (broken)' }}</strong>.</p>
      <div class="row">
        <button class="primary" (click)="start()">(Re)start effect</button>
        <button (click)="counter.set(counter() + 1)">Increment counter</button>
        <span class="muted">counter = {{ counter() }} · runs = {{ runs() }}</span>
      </div>
      <pre style="background:#0f172a;color:#bbf7d0;padding:0.75rem;border-radius:8px;max-height:180px;overflow:auto">{{ log().join('\n') }}</pre>
    </div>

    <div class="card" style="margin-top:1rem">
      <h4>Why it breaks</h4>
      <p>The effect <em>reads</em> <code>counter</code> (so it depends on it) and also <em>writes</em>
        <code>counter</code>. Each write re-triggers the effect → an infinite loop. (Capped at 20 here so
        the page survives — watch <code>runs</code> shoot up after one click.)</p>
      <h4>The fix</h4>
      <p>An effect should not write a signal it depends on. Read it, react to it (log/sync), but write a
        <em>different</em> piece of state — or derive values with <code>computed()</code> instead of an
        effect. Use <code>untracked()</code> for reads that must not create a dependency.</p>
    </div>
  `,
})
export class EffectLoopScenario implements OnDestroy {
  private injector = inject(Injector);
  readonly fixed = signal(false);
  readonly counter = signal(0);
  readonly runs = signal(0);
  readonly log = signal<string[]>([]);
  private ref?: EffectRef;

  setMode(v: boolean): void {
    this.fixed.set(v);
    this.start();
  }

  start(): void {
    this.ref?.destroy();
    this.runs.set(0);
    this.log.set([]);
    this.ref = runInInjectionContext(this.injector, () =>
      effect(() => {
        const c = this.counter(); // tracked read: the effect now depends on counter
        untracked(() => {
          const r = this.runs() + 1;
          this.runs.set(r);
          this.log.update((l) => [...l.slice(-9), `run #${r}: counter=${c}`]);
          if (!this.fixed() && r <= 20) {
            this.counter.set(c + 1); // writes the signal it reads -> reschedules forever
          }
        });
      }),
    );
  }

  ngOnDestroy(): void {
    this.ref?.destroy();
  }
}
