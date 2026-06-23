# TaskFlow — Angular Lead-Engineer Debug Trainer

A realistic Angular 22 app (standalone components, signals, new control flow,
typed reactive forms, lazy routes, a mock HTTP backend) built **on purpose to be
debugged**. Use it to prepare for a Lead Software Engineer assessment where you're
handed an unfamiliar Angular codebase and asked to find and fix what's wrong.

Two ways to learn:

1. **Seeded app** — ~17 intentional bugs across RxJS/async, change detection &
   signals, forms/routing/DI, performance, and testing. Find them from symptoms.
2. **`/learn` route** — live interactive demos: each runs the *broken* behaviour
   with a **"Show fix"** toggle that swaps in the corrected version so you can see
   the difference (leaks, flicker, loops, stale views).

## Run it

```bash
nvm use          # Node 24.17 LTS (.nvmrc); or install: nvm install 24.17.0
npm install      # already done if you scaffolded here
npm start        # http://localhost:4200
npm test         # unit tests (3 fail on purpose — bugs 14–16)
```

## Where to look

- **[CHALLENGES.md](CHALLENGES.md)** — the worklist: every bug's symptom, no answers.
- **[docs/SOLUTIONS.md](docs/SOLUTIONS.md)** — full answer key: root cause + numbered
  fix steps + *why a lead must know this* for all 17 bugs.
- **`// BUG-NN` comments** — every seeded bug is tagged in the source. `grep -rn BUG- src`.
- **[docs/superpowers/specs/](docs/superpowers/specs/)** — the design doc for this trainer.

## Coverage map

| Area | Bugs |
|------|------|
| RxJS & async | shareReplay staleness, mergeMap-vs-switchMap, leaked subscription, missing error handling |
| Change detection & signals | ExpressionChanged, OnPush input mutation, signal reference equality |
| Forms | cross-field validator scope, async-validator slot |
| Routing & DI | canDeactivate guard, snapshot vs param stream / resolver, injector shadowing |
| Performance | `@for` track identity, template method cost |
| Testing | async flush timing, missing TestBed provider, brittle assertion |
| `/learn` extras | effect() write-loops, takeUntilDestroyed, computed/immutability |

## Notes

- The mock backend (`src/app/core/mock-api.interceptor.ts`) is **correct** — bugs
  live in the app code that consumes it. It adds latency and makes the archived
  project's task endpoint return 500 so you can practise error handling.
- Bugs are behavioural (the app compiles and runs) — mirroring a real assessment.
