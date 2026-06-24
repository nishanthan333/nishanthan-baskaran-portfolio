import { ChangeDetectionStrategy, Component, Input, signal } from '@angular/core';

@Component({
  selector: 'app-onpush-child',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './onpush-child.html',
  styleUrl: './onpush-mutation.scss',
})
export class OnPushChild {
  @Input() items: string[] = [];
}

@Component({
  selector: 'app-scenario-onpush',
  imports: [OnPushChild],
  templateUrl: './onpush-mutation.html',
  styleUrl: './onpush-mutation.scss',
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
