import { Component, DestroyRef, Input, OnInit, WritableSignal, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  selector: 'app-ticker',
  template: `<p class="muted">Ticker mounted ({{ fixed ? 'fixed' : 'broken' }}). It updates the counter every second.</p>`,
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
  template: `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <h3 style="margin:0">Subscription cleanup</h3>
        <button (click)="fixed.set(!fixed()); remount()">{{ fixed() ? '↩ Show broken' : '✓ Show fix' }}</button>
      </div>
      <p class="muted">Mode: <strong>{{ fixed() ? 'takeUntilDestroyed (fixed)' : 'raw subscribe (broken)' }}</strong>.
        Mount the ticker, let it run, then unmount it and watch the counter.</p>
      <div class="row">
        <button class="primary" (click)="mounted.set(!mounted())">{{ mounted() ? 'Unmount ticker' : 'Mount ticker' }}</button>
        <span class="muted">counter = {{ ticks() }}</span>
      </div>
      @if (mounted()) { <app-ticker [ticks]="ticks" [fixed]="fixed()" /> }
      @else { <p class="muted">Ticker unmounted. Broken keeps counting; fixed stops.</p> }
    </div>

    <div class="card" style="margin-top:1rem">
      <h4>Why it breaks</h4>
      <p>A bare <code>.subscribe()</code> on a long-lived stream (interval, route params, websockets) is
        never torn down when the component dies — a memory leak and duplicated work that compounds on every
        re-mount.</p>
      <h4>The fix</h4>
      <p><code>takeUntilDestroyed()</code> ties the subscription to the component lifecycle. Alternatives:
        the <code>async</code> pipe, or <code>takeUntil(destroy$)</code> with a manual Subject.</p>
    </div>
  `,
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
