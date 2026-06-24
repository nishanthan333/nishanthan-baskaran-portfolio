import { Component, inject } from '@angular/core';
import { SettingsService } from '../../core/settings.service';

@Component({
  selector: 'app-settings',
  // BUG-13 [DI]: re-providing SettingsService here creates a NEW instance scoped to
  // this component, shadowing the root singleton. Edits made here never reach the
  // rest of the app, and are lost every time you leave and re-open Settings.
  providers: [SettingsService],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  readonly settings = inject(SettingsService);
}
