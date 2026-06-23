import { InjectionToken } from '@angular/core';

export interface AppConfig {
  appName: string;
  maxProjects: number;
}

// A custom DI token. It is provided once in app.config.ts. Anything that injects it
// in a test must also provide it, or injection fails with NullInjectorError.
export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG');
