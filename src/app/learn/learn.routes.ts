import { Routes } from '@angular/router';
import { Learn } from './learn';

export const LEARN_ROUTES: Routes = [
  {
    path: '',
    component: Learn,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'switchmap' },
      { path: 'switchmap', loadComponent: () => import('./scenarios/switchmap').then((m) => m.SwitchMapScenario) },
      { path: 'onpush', loadComponent: () => import('./scenarios/onpush-mutation').then((m) => m.OnPushScenario) },
      { path: 'effect-loop', loadComponent: () => import('./scenarios/effect-loop').then((m) => m.EffectLoopScenario) },
      { path: 'trackby', loadComponent: () => import('./scenarios/trackby').then((m) => m.TrackByScenario) },
      { path: 'unsubscribe', loadComponent: () => import('./scenarios/unsubscribe').then((m) => m.UnsubscribeScenario) },
      { path: 'signal-mutate', loadComponent: () => import('./scenarios/signal-mutate').then((m) => m.SignalMutateScenario) },
    ],
  },
];
