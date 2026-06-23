import { ChangeDetectionStrategy, Component, Input, signal } from '@angular/core';

@Component({
  selector: 'app-onpush-child',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="muted">OnPush child — re-renders only when the <code>items</code> reference changes:</p>
    <ul>
      @for (i of items; track i) { <li>{{ i }}</li> }
    </ul>
  `,
})
export class OnPushChild {
  @Input() items: string[] = [];
}

@Component({
  selector: 'app-scenario-onpush',
  imports: [OnPushChild],
  template: `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <h3 style="margin:0">OnPush list update</h3>
        <button (click)="fixed.set(!fixed())">{{ fixed() ? '↩ Show broken' : '✓ Show fix' }}</button>
      </div>
      <p class="muted">Mode: <strong>{{ fixed() ? 'new array (fixed)' : 'push() mutation (broken)' }}</strong>.
        Click “Add item” a few times and watch the child.</p>
      <button class="primary" (click)="add()">Add item</button>
      <p class="muted">Parent count (always current): {{ items().length }}</p>
      <app-onpush-child [items]="items()" />
    </div>

    <div class="card" style="margin-top:1rem">
      <h4>Why it breaks</h4>
      <p>Mutating the array with <code>push()</code> keeps the same reference. An OnPush child
        compares input references and sees no change, so its view goes stale while the data is right.</p>
      <h4>The fix</h4>
      <p>Produce a <em>new</em> array (<code>[...items, next]</code>). The reference changes, OnPush
        detects it, and the child re-renders. (Signals follow the same reference-equality rule.)</p>
    </div>
  `,
})
export class OnPushScenario {
  readonly fixed = signal(false);
  readonly items = signal<string[]>(['Alpha']);
  private n = 1;

  add(): void {
    const next = `Item ${++this.n}`;
    if (this.fixed()) {
      this.items.set([...this.items(), next]);
    } else {
      const arr = this.items();
      arr.push(next);
      this.items.set(arr); // same reference -> OnPush child won't update
    }
  }
}
