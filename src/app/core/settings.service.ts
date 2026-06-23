import { Injectable, signal } from '@angular/core';

// App-wide user settings. As a root singleton, edits made on the Settings page
// should persist across navigation and be visible everywhere.
@Injectable({ providedIn: 'root' })
export class SettingsService {
  readonly displayName = signal('Guest');
  readonly compact = signal(false);
}
