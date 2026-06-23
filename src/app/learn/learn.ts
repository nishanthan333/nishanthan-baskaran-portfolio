import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-learn',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <h2>📚 Learn — live before/after</h2>
    <p class="muted">Each page runs the broken behaviour. Hit “Show fix” to swap in the corrected version live.</p>
    <div class="learn-layout">
      <nav class="learn-nav card">
        <a routerLink="switchmap" routerLinkActive="active">switchMap vs mergeMap</a>
        <a routerLink="onpush" routerLinkActive="active">OnPush + mutation</a>
        <a routerLink="effect-loop" routerLinkActive="active">effect() write loop</a>
        <a routerLink="trackby" routerLinkActive="active">&#64;for track identity</a>
        <a routerLink="unsubscribe" routerLinkActive="active">Subscription leak</a>
        <a routerLink="signal-mutate" routerLinkActive="active">Signal in-place mutate</a>
      </nav>
      <section class="learn-body">
        <router-outlet />
      </section>
    </div>
  `,
  styles: [
    `
      .learn-layout { display: grid; grid-template-columns: 220px 1fr; gap: 1rem; margin-top: 1rem; }
      .learn-nav { display: flex; flex-direction: column; gap: 0.25rem; height: fit-content; }
      .learn-nav a { text-decoration: none; color: #334155; padding: 0.4rem 0.6rem; border-radius: 6px; }
      .learn-nav a.active { background: #eef2ff; color: #4f46e5; font-weight: 600; }
    `,
  ],
})
export class Learn {}
