# TaskFlow — Debug Challenges

This app builds and runs, but it misbehaves in ~17 ways — exactly the kind of
"debug an unfamiliar Angular codebase" exercise a Lead Engineer assessment uses.
Each bug is tagged in the source with a `// BUG-NN` comment (grep for `BUG-` to
find them all), but try to find them from the **symptoms** first.

> Answers (with numbered fix steps and the *why a lead must know this*) live in
> [`docs/SOLUTIONS.md`](docs/SOLUTIONS.md). The `/learn` route also demonstrates the
> core concepts live with a "Show fix" toggle.

## How to run

```bash
nvm use            # Node 24.17 (see .nvmrc)
npm start          # app at http://localhost:4200
npm test           # runs the unit tests (some deliberately fail)
```

## App bugs (find & fix in the IDE)

| # | Category | Symptom |
|---|----------|---------|
| 01 | RxJS | Add a project on **Projects**, go to **Dashboard** — the counts never include it. |
| 02 | Signals | Adding a project doesn't make it appear in the **Projects** grid until a reload. |
| 03 | Routing / guard | Start editing a task, navigate away with unsaved changes — no "discard?" prompt; edits vanish silently. |
| 04 | Change detection | Open the browser console on **Dashboard** — `ExpressionChangedAfterItHasBeenChecked`. |
| 05 | RxJS | On **Projects**, type a search quickly — results flicker / land on a stale, wrong list. |
| 06 | Performance | The project grid does more DOM work than it should and reuses nodes incorrectly when filtered. |
| 07 | Routing | Open project 1, then navigate to project 2 via a link — the page still shows project 1's data. |
| 08 | RxJS | The "Live tick" on a project keeps running after you leave the page (memory leak). |
| 09 | RxJS | Open the **Legacy Migration** (archived) project — tasks fail to load and nothing tells the user. |
| 10 | Change detection | On a project, click **Mark all done** — the table doesn't update though the data changed. |
| 11 | Forms | In the task form, set a due date *before* the start date — no validation error appears. |
| 12 | Forms | The task form's **Save** button is disabled forever; the title field never becomes valid. |
| 13 | DI | Change your display name in **Settings**, leave and return — it resets to "Guest". |
| 17 | Performance | The **Projects** grid is janky / slow to render (typing and scrolling stutter). |

## Test bugs (`npm test`)

| # | Category | Symptom |
|---|----------|---------|
| 14 | Testing | `ProjectService` spec fails — asserts the signal before the HTTP call resolves. |
| 15 | Testing | `Dashboard` spec fails to even create the component (`NullInjectorError`). |
| 16 | Testing | `Settings` spec fails on a hard-coded, wrong text expectation. |

## Suggested order

Warm up with the test bugs (14–16, fast feedback), then the visible UI bugs
(02, 10, 13, 11, 12), then the subtler async/lifecycle ones (01, 05, 07, 08, 09,
04), then performance (06, 17). Use `/learn` whenever a concept is fuzzy.
