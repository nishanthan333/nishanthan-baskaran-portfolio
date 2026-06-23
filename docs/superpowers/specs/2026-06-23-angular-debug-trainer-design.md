# Angular Lead-Engineer Debug Trainer — Design

**Date:** 2026-06-23
**Goal:** A practice Angular project to prepare for a Lead Software Engineer technical assessment where the candidate is given an existing Angular app and must debug it in an IDE. The learner is relearning modern Angular (standalone + signals era) and wants coverage of *every* scenario a lead engineer must know, with clear step-by-step fixes that are NOT hidden.

## Format (Approach B, adjusted)

One running Angular app on a single branch (no branch split). Two parts:

1. **Seeded app — "TaskFlow"** (a mini project/task manager): intentionally seeded with ~30 bugs tagged in code with `// BUG-NN` comments, spread across all four category groups. This is the "debug an unfamiliar codebase" simulation.
2. **Live `/learn` section**: an in-app interactive scenario library. Each scenario page runs the **broken** behavior live, with a **"Show fix"** toggle that swaps to a corrected component live (so the leak/flicker/loop is actually observable), plus an explanation panel (root cause + lead-level lesson + key diff).

## Stack

- **Angular 20.x** (latest), standalone components, **signals** (`signal`/`computed`/`effect`), new control flow (`@if`/`@for`/`@switch`), `inject()`, typed reactive forms, lazy-loaded routes.
- **Mock backend**: `HttpInterceptor` returning canned data with artificial latency — pure frontend, one command to run, realistic async.
- **Zone.js default** (so OnPush / change-detection bugs are teachable); one `/learn` scenario covers zoneless.
- **Tests**: Angular CLI default (Karma + Jasmine). A handful are deliberately failing/flaky to debug.

## Domain & routes

"TaskFlow" — projects each contain tasks.

- `/dashboard` — summary stats (signals/computed, change detection)
- `/projects` — project list (lists, trackBy, perf)
- `/projects/:id` — project detail + task list (routing params, resolver, RxJS)
- `/projects/:id/tasks/new` and `/tasks/:id/edit` — task form (typed reactive forms, validators, guards)
- `/settings` — settings form (DI scope, template forms)
- `/learn` — lazy-loaded interactive scenario library

## Bug catalogue (~30) across 4 categories

**RxJS & async**: leaked subscription (no `takeUntilDestroyed`), `mergeMap` where `switchMap` needed (stale search), nested subscribe race, missing `catchError` killing the stream, `shareReplay` without refCount config, `async` pipe + manual subscribe double-fetch.

**Change detection & signals**: `ExpressionChangedAfterItHasBeenChecked`, OnPush not updating on mutated array (push vs new ref), `effect()` writing the signal it reads (loop), `computed` with a side effect, mutating a signal value in place, missing CD trigger after async outside Angular.

**Forms, routing, DI**: broken cross-field validator, async validator that never completes, guard returning wrong type / not awaited, resolver data never read, `providedIn: 'root'` vs component-level provider (accidental second instance of a "singleton"), lazy route misconfigured.

**Performance & testing**: missing `@for` `track` causing full re-render, expensive function call in template binding, missing `NgOptimizedImage`, unnecessary eager module, plus 3–4 failing/flaky unit tests (`fakeAsync` vs `async`, missing TestBed provider, brittle DOM selector, unhandled async).

## Solution delivery (answers visible, with clear steps)

- `CHALLENGES.md` — worklist: each bug's id + symptom + where to look, **no fix**. Use this to practice.
- `docs/SOLUTIONS.md` — full answer key, nothing hidden. Each entry: **Symptom → Reproduce → Root cause → Fix (numbered steps) → Why a lead must know this.**
- `/learn` scenarios — answers shown live via the "Show fix" toggle + explanation panel.

## How to use

- `npm start` — run app + `/learn`
- `npm test` — see the failing tests to debug
- Read `CHALLENGES.md`, fix bugs in the IDE, verify in browser/tests
- Check yourself against `docs/SOLUTIONS.md`

## Non-goals (YAGNI)

- No real backend, no auth, no persistence beyond in-memory mock.
- No CI, no deployment. Styling is minimal/utilitarian.
- No state-management library (NgRx) — a signal-based service store is enough and more teachable.
