import { Component, EffectRef, Injector, OnDestroy, effect, inject, runInInjectionContext, signal, untracked } from '@angular/core';

@Component({
  selector: 'app-scenario-effect-loop',
  templateUrl: './effect-loop.html',
  styleUrl: './effect-loop.scss',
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
