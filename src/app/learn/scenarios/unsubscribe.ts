import { Component, DestroyRef, Input, OnInit, WritableSignal, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-ticker',
  templateUrl: './ticker.html',
  styleUrl: './unsubscribe.scss',
})
export class Ticker implements OnInit {
  @Input() ticks!: WritableSignal<number>;
  @Input() fixed = false;
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const source = interval(1000);
    if (this.fixed) {
      source.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.ticks.update((v) => v + 1));
    } else {
      // BUG: never cleaned up. After this component is destroyed the interval keeps
      // firing (and keeps the component alive in memory).
      source.subscribe(() => this.ticks.update((v) => v + 1));
    }
  }
}

@Component({
  selector: 'app-scenario-unsubscribe',
  imports: [Ticker],
  templateUrl: './unsubscribe.html',
  styleUrl: './unsubscribe.scss',
})
export class UnsubscribeScenario {
  readonly fixed = signal(false);
  readonly mounted = signal(false);
  readonly ticks = signal(0);

  remount(): void {
    if (this.mounted()) {
      this.mounted.set(false);
    }
    this.ticks.set(0);
  }
}
