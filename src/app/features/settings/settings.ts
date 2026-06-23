import { Component, inject } from '@angular/core';
import { SettingsService } from '../../core/settings.service';

@Component({
  selector: 'app-settings',
  // BUG-13 [DI]: re-providing SettingsService here creates a NEW instance scoped to
  // this component, shadowing the root singleton. Edits made here never reach the
  // rest of the app, and are lost every time you leave and re-open Settings.
  providers: [SettingsService],
  template: `
    <h2>Settings</h2>
    <div class="card" style="max-width:420px">
      <div class="field">
        <label>Display name</label>
        <input [value]="settings.displayName()" (input)="settings.displayName.set($any($event.target).value)" />
      </div>
      <label class="row">
        <input type="checkbox" style="width:auto" [checked]="settings.compact()"
               (change)="settings.compact.set($any($event.target).checked)" />
        Compact mode
      </label>
      <p class="muted" style="margin-top:1rem">
        Current name seen by the app: <strong>{{ settings.displayName() }}</strong>.
        Change it, visit the Dashboard, then come back.
      </p>
    </div>
  `,
})
export class Settings {
  readonly settings = inject(SettingsService);
}
