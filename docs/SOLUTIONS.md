# TaskFlow — Solutions (full answer key)

Nothing hidden. Each entry: **Symptom → Reproduce → Root cause → Fix (numbered
steps) → Why a lead must know this.** File/line references match the `// BUG-NN`
markers in the source.

---

## BUG-01 — RxJS: `shareReplay` cache never refreshes
**File:** `src/app/core/project.service.ts` (`getProjectsCached`), consumed by `dashboard.ts`.
**Symptom:** New projects never show in the Dashboard counts.
**Reproduce:** Projects → add a project → Dashboard.
**Root cause:** `projectsCache$ = http.get(...).pipe(shareReplay(1))` runs the GET once and replays that first emission forever. The Dashboard subscribes to the frozen cache.
**Fix:**
1. The Dashboard should read the live signal store, not a frozen cache. In `dashboard.ts` inject the service and drive `projects` from it — call `svc.loadProjects()` in `ngOnInit` and compute stats from `svc.projects()`.
2. Delete `getProjectsCached()` / `projectsCache$` (or, if a cache is genuinely wanted, invalidate it on create — e.g. a `refresh$` trigger with `switchMap`, or re-`set` the store signal after `createProject`).
**Why a lead must know this:** `shareReplay` is the classic "stale data" footgun. Leads must reason about cache lifetime, invalidation, and when *not* to cache.

---

## BUG-02 — Signals: mutating the array then `set()` with the same reference
**File:** `src/app/core/project.service.ts` (`addProjectToStore`).
**Symptom:** A created project doesn't appear in the grid until reload.
**Reproduce:** Projects → add a project.
**Root cause:** `current.push(project); this._projects.set(current)` re-sets the *same* array reference. Signals use `===` equality, so this is a no-op — no `computed`/view recomputes.
**Fix:**
1. Produce a new array:
   ```ts
   this._projects.update((list) => [...list, project]);
   ```
**Why a lead must know this:** Signal (and OnPush) correctness hinges on immutable updates. This is the #1 signals mistake juniors make.

---

## BUG-03 — Routing: `canDeactivate` guard always returns `true`
**File:** `src/app/core/unsaved-changes.guard.ts`.
**Symptom:** Navigating away from a dirty task form never prompts; edits are lost.
**Reproduce:** Edit a task, change a field, click "All projects".
**Root cause:** The guard returns `true` unconditionally and never calls the component's `confirmLeave()`.
**Fix:**
1. Invoke the component hook:
   ```ts
   export const unsavedChangesGuard: CanDeactivateFn<CanComponentDeactivate> = (component) =>
     component.confirmLeave ? component.confirmLeave() : true;
   ```
(`TaskForm.confirmLeave()` is already implemented correctly.)
**Why a lead must know this:** Guards are the safety net for data loss. Leads design these and review that they actually call into component state.

---

## BUG-04 — Change detection: `ExpressionChangedAfterItHasBeenChecked`
**File:** `src/app/features/dashboard/dashboard.ts` (`ngAfterViewInit`).
**Symptom:** Console error in dev mode on the Dashboard.
**Root cause:** `headerNote` is bound in the template, then mutated in `ngAfterViewInit` — after change detection already checked that binding in the same cycle.
**Fix (pick one):**
1. Set it earlier, in `ngOnInit` (before the view is checked); **or**
2. Make it a `signal` and set it whenever — signals schedule their own update; **or**
3. If it truly must change post-view, defer with `queueMicrotask`/`setTimeout` so it lands in the next cycle.
**Why a lead must know this:** Understanding the unidirectional-data-flow check (and why it only throws in dev) is core CD literacy.

---

## BUG-05 — RxJS: `mergeMap` for a typeahead (stale results)
**File:** `src/app/features/projects/projects-list.ts` (`ngOnInit`).
**Symptom:** Fast typing in search leaves wrong/stale results.
**Reproduce:** Type "data" quickly (mock makes shorter queries resolve slower).
**Root cause:** `mergeMap` keeps every in-flight request; a slow earlier response can overwrite the latest.
**Fix:**
1. Swap `mergeMap` for `switchMap` — it cancels the previous inner request on each new value.
**Why a lead must know this:** Choosing the right flattening operator (`switchMap`/`mergeMap`/`concatMap`/`exhaustMap`) is a defining RxJS skill. Search = `switchMap`; saves = often `exhaustMap`/`concatMap`.

---

## BUG-06 — Performance: `@for` tracked by `$index`
**File:** `src/app/features/projects/projects-list.ts` (template).
**Symptom:** Wrong DOM/element reuse when the list filters or reorders.
**Root cause:** `track $index` keys items by position, so Angular reuses nodes for the wrong items.
**Fix:**
1. Track by a stable identity:
   ```html
   @for (p of displayed(); track p.id) { … }
   ```
**Why a lead must know this:** Correct tracking is both a correctness and a performance issue (lost input/focus state, needless DOM churn).

---

## BUG-07 — Routing: reading `snapshot` once; ignoring the resolver
**File:** `src/app/features/projects/project-detail.ts` (`ngOnInit`).
**Symptom:** Navigating between projects keeps showing the first one.
**Reproduce:** Open project 1, then navigate to project 2.
**Root cause:** The component reads `route.snapshot.paramMap` in `ngOnInit`. Angular *reuses* the component instance across `/projects/:id` navigations, so `ngOnInit` doesn't run again and the snapshot is stale. The route already resolves the project, but the component throws that away.
**Fix (preferred — use the resolver reactively):**
1. Read resolved data as a stream and react to changes:
   ```ts
   this.route.data.subscribe(({ project }) => this.project.set(project));
   this.route.paramMap.subscribe((pm) => this.loadTasks(Number(pm.get('id'))));
   ```
2. (If not using the resolver) subscribe to `route.paramMap` instead of `snapshot` so each id change re-fetches.
**Why a lead must know this:** Component reuse + `snapshot` vs observable params is a top routing gotcha. Resolvers exist to remove loading flashes — know when to use them.

---

## BUG-08 — RxJS: leaked `interval` subscription
**File:** `src/app/features/projects/project-detail.ts` (`ngOnInit`).
**Symptom:** The "Live tick" keeps running after leaving the page.
**Root cause:** `interval(1000).subscribe(...)` is never torn down.
**Fix:**
1. Tie it to the lifecycle:
   ```ts
   interval(1000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(...);
   ```
   (Inject `private destroyRef = inject(DestroyRef);`.) Or use the `async` pipe, or `takeUntil(destroy$)`.
**Why a lead must know this:** Subscription hygiene prevents memory leaks and duplicated work — a recurring review finding leads must catch.

---

## BUG-09 — RxJS: missing error handling on a failing stream
**File:** `src/app/features/projects/project-detail.ts` (`ngOnInit`, `getTasks`).
**Symptom:** Archived project's tasks silently fail; user sees nothing.
**Reproduce:** Open "Legacy Migration" (archived → mock returns 500).
**Root cause:** `getTasks(id).subscribe(next)` has no error callback / `catchError`, so the failure is swallowed.
**Fix (either):**
1. Add an error handler that surfaces it:
   ```ts
   this.svc.getTasks(id).subscribe({
     next: (t) => this.tasks.set(t),
     error: (e) => this.tasksError.set(e?.error?.message ?? 'Failed to load tasks'),
   });
   ```
2. Or pipe `catchError` to recover with an empty list + set the error signal.
**Why a lead must know this:** Resilient UX requires deliberate error handling on every stream; "happy path only" is a classic gap leads must enforce against.

---

## BUG-10 — Change detection: mutating an OnPush child's `@Input` array
**File:** `src/app/features/projects/project-detail.ts` (`markAllDone`); child `task-list.ts` is OnPush.
**Symptom:** "Mark all done" changes data but the table doesn't update.
**Root cause:** The array is mutated in place and re-`set` with the same reference; the OnPush child sees no new input reference.
**Fix:**
1. Build new objects and a new array:
   ```ts
   this.tasks.update((list) => list.map((t) => ({ ...t, status: 'done' as const })));
   ```
**Why a lead must know this:** OnPush is the default performance posture on serious apps; immutable inputs are the contract that makes it work.

---

## BUG-11 — Forms: cross-field validator on the wrong target
**File:** `src/app/features/tasks/task-form.ts` (form group), validator in `core/validators.ts`.
**Symptom:** A due date before the start date raises no error.
**Root cause:** A cross-field rule must run where it can see *both* controls — the `FormGroup`. (If moved onto a single control, `group.get('dueDate')` is `null` and it never fires.) Verify it's on the group and that the template reads `form.hasError('dateRange')`.
**Fix:**
1. Keep `dateRangeValidator` in the `FormGroup`'s `validators` (2nd `FormGroup` arg) — already wired; the lesson is *why* control-level placement fails. Confirm the template shows the error via `@if (form.hasError('dateRange'))`.
**Why a lead must know this:** Cross-field validation (password confirm, date ranges) is everywhere; group-vs-control scoping trips up many devs.

---

## BUG-12 — Forms: async validator placed in the sync slot
**File:** `src/app/features/tasks/task-form.ts` (title control).
**Symptom:** Save is disabled forever; title never valid.
**Root cause:** `uniqueProjectNameValidator(...)` (an `AsyncValidatorFn`) is passed in the **sync** `validators` array. Angular calls it synchronously, gets an `Observable` back, and treats that truthy object as a permanent error.
**Fix:**
1. Move it to the **async** slot:
   ```ts
   title: new FormControl('', {
     nonNullable: true,
     validators: [Validators.required],
     asyncValidators: [uniqueProjectNameValidator(this.svc)],
   }),
   ```
2. Remove the `as never` cast.
**Why a lead must know this:** Sync vs async validators (and the resulting `PENDING` state) are fundamental to reactive forms.

---

## BUG-13 — DI: component-level provider shadows the root singleton
**File:** `src/app/features/settings/settings.ts` (`providers: [SettingsService]`).
**Symptom:** Display-name changes reset on navigation and aren't seen elsewhere.
**Root cause:** Re-providing `SettingsService` in the component creates a new instance scoped to that component, shadowing the `providedIn: 'root'` singleton.
**Fix:**
1. Remove `providers: [SettingsService]` from the component. Inject the root singleton instead.
**Why a lead must know this:** Hierarchical injectors are central to Angular DI; accidental shadowing causes baffling "state doesn't persist" bugs.

---

## BUG-14 — Testing: asserting before the async HTTP resolves
**File:** `src/app/core/project.service.spec.ts`.
**Symptom:** Test fails — `projects()` is empty when asserted.
**Root cause:** The assertion runs before `HttpTestingController` flushes the response.
**Fix:**
1. Flush first, then assert:
   ```ts
   svc.loadProjects();
   http.expectOne('/api/projects').flush(SEED_PROJECTS);
   expect(svc.projects().length).toBe(SEED_PROJECTS.length);
   ```
**Why a lead must know this:** Async test discipline (`HttpTestingController`, `fakeAsync`/`tick`, `await fixture.whenStable()`) separates reliable suites from flaky ones.

---

## BUG-15 — Testing: missing provider in `TestBed`
**File:** `src/app/features/dashboard/dashboard.spec.ts`.
**Symptom:** `NullInjectorError: No provider for InjectionToken APP_CONFIG` on component creation.
**Root cause:** `Dashboard` injects the `APP_CONFIG` token (provided in `app.config.ts`), but the test's `TestBed` never provides it. (Note: in Angular's Vitest test env `HttpClient` is auto-provided, so the missing dependency here is the custom token, not HTTP.)
**Fix:**
1. Provide the token in the test:
   ```ts
   import { APP_CONFIG } from '../../core/app-config.token';
   // …
   providers: [{ provide: APP_CONFIG, useValue: { appName: 'TaskFlow', maxProjects: 50 } }],
   ```
**Why a lead must know this:** Configuring `TestBed` to mirror the real DI graph — including custom tokens — is day-one testing competence; teams copy these patterns from the lead.

---

## BUG-16 — Testing: brittle / wrong text expectation
**File:** `src/app/features/settings/settings.spec.ts`.
**Symptom:** Fails asserting the heading contains "Preferences".
**Root cause:** Hard-coded expectation doesn't match the actual UI ("Settings").
**Fix:**
1. Assert the correct text: `expect(heading).toContain('Settings');`
2. Better: prefer resilient queries (roles, `data-testid`) over copy that changes often.
**Why a lead must know this:** Tests coupled to volatile copy create churn; leads set the conventions that keep suites maintainable.

---

## BUG-17 — Performance: expensive function called from the template
**File:** `src/app/features/projects/projects-list.ts` (`heavyLabel`, called per row in the template).
**Symptom:** The grid is janky; typing/scrolling stutters.
**Root cause:** `heavyLabel(p)` (a busy loop) runs on every change-detection cycle, for every row.
**Fix (any):**
1. Precompute the label once (e.g. derive it when results are set, or store it on the view model).
2. Or use a `computed()`/memoized map keyed by id.
3. Or a pure pipe (pure pipes only recompute when inputs change).
**Why a lead must know this:** "No real work in template expressions" is a core performance rule; template method calls are a frequent hidden cost.

---

## Bonus concepts in `/learn` (live demos)

The `/learn` route demonstrates these interactively with a "Show fix" toggle:
`switchMap` vs `mergeMap`, OnPush + mutation, `effect()` write-loops,
`@for` track identity, subscription cleanup, and signal in-place mutation.
Read each component — both the broken and fixed branches run for real.
