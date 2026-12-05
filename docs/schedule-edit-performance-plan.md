# Schedule Management — "Edit" Table Performance Investigation & Fix Plan

Scope investigated: `src/app/marathon/schedule-management/edit/**`
Symptom: On marathons with a **large schedule**, clicking the **Edit** (expand) button in
the schedule table is slow (several seconds), and typing anywhere on the page (especially the
runner autocomplete / inputs) causes noticeable lag.

## Status (updated 2026-12-05)

| Step | Status |
| ---- | ------ |
| 1 — Memoize expensive getters + `OnPush` on leaf components | ✅ Done |
| 2 — Precompute availability flags | ✅ Done |
| 3 — `OnPush` on the schedule-edit subtree | ✅ Done (scoped down, as advised in §5.5) |
| 4 — Stable `@for` track keys | ✅ Done |
| 5 — Reduce CD frequency (zoneless / `runOutsideAngular`) | ⬜ Not done — optional follow-up |
| 6 — Minor cleanups | ✅ Mostly done — remaining `console.log`s are intentional (see below) |

Verified on 2026-12-05 (user-reported):

- Perceived speed on the edit table is improved.
- Live language switch still re-renders dates/durations — the re-navigation path from §5.2
  works; no locale-change signal needed.

Remaining (optional):

1. **Full regression checklist** (§4) — shared components were converted to `OnPush`; the other
   consumer screens (calendar, donations, public schedule list, …) could use a glance.
2. **Step 5** (zoneless / `runOutsideAngular`) — only if profiling ever shows residual
   keystroke cost.

---

## 1. Root cause summary

The table renders one row per schedule line and, for each row, evaluated several **expensive
expressions directly inside template bindings** (method calls and getters). None of the involved
components used `OnPush` change detection. Because the app runs on **zone.js + default change
detection**, *every* asynchronous event on the page — including **every keystroke** — triggered a
full change-detection pass that re-executed all of those expensive expressions for **every row**.

For a large schedule this becomes O(lines × runners × availabilities) of heavy work
(Markdown rendering + `Temporal` parsing) on every keystroke and every expand click, which is
what produced the multi-second stalls and typing lag.

### The expensive per-row work executed on every CD cycle (before the fix)

Location: `schedule-table-old-element.component.html`

1. **Markdown re-rendered every cycle** (`app-simple-md`)
   - `simple-md.component.ts` exposed `get markdownText()` which called
     `markdown.renderInlineSimple(this.data)` on **every** change detection.
   - Used for **`line.game`** and **`line.category`** on every row (2× per line) plus the
     setup-block text. `markdown-it` is comparatively expensive; running it thousands of times
     per keystroke dominated the cost.

2. **Temporal parsing/formatting every cycle** (`app-element-temporal-datetime`,
   `app-element-temporal-duration`)
   - `element-temporal-datetime.component.ts` had `get date()` → `temporal.parseDate(...)`, and
     the template called `temporal.format.format(date, format)` on every CD.
   - Rendered ~2× (time + day header) per line, plus 2× duration (estimate + setup).

3. **Availability checks as template method calls**
   - `[class]="{ 'is-warning': !matchesAvailabilities(line) }"` and
     `[class]="{ 'has-text-warning': !isAvailable(line, runner) }"`.
   - `matchesAvailabilities()` iterated all runners; `isAvailable()` parsed `Temporal` dates for
     **every availability of every runner** via `temporalService.parseDate(...)` — all executed
     on every CD cycle, for every row and every runner.

4. **`shouldShowDay(i)` / `getRowParity(i)`** were method calls in bindings (cheaper, but
   still ran every cycle for every row). These remain method calls, but are now light: with
   `OnPush` on the table they only run when the table actually re-checks, and they do no
   parsing or rendering.

### Why typing lags specifically

- The runner search input (`normal-run-editor.component.html`, `<ng-autocomplete (inputChanged)>`)
  fires on **every keystroke**. Each keystroke = a zone.js task = a full CD pass over the whole
  page, which re-runs all the per-row work above across the entire (large) table.
- Note: the game/category/console inputs already use `[ngModelOptions]="{ updateOn: 'blur' }"`,
  which limits *model* updates, but does **not** stop change detection from firing on keydown/keyup
  events, so the heavy bindings still re-ran while typing. With `OnPush` on the table subtree,
  these keystrokes no longer reach the table at all (no changed inputs, no `markForCheck`).

### Why clicking "Edit" takes seconds

- `toggleExpand()` does `this.expanded = new Set(this.expanded)` (reassign to trigger CD) and
  causes the row's detail to render `app-normal-run-editor`. That instantiation itself is fine,
  but the accompanying change-detection pass re-evaluated every expensive binding for the whole
  table (see above). On a large schedule that single pass is what took seconds.

### Secondary contributors

- **`changeDetection: ChangeDetectionStrategy.Eager`** is set on most components in this project
  (~127 files). `Eager` **is** a valid Angular 22 change-detection strategy — confirmed by a clean
  `ng build` (no TS errors) against `@angular/core@22.0.7`. However, at runtime Angular reduces the
  strategy to a single boolean on `ComponentDef`:
  `readonly onPush: boolean; /** Whether or not this component's ChangeDetectionStrategy is OnPush */`
  (see `node_modules/@angular/core/types/_debug_node-chunk.d.ts`). Because `Eager !== OnPush`, these
  components get `onPush: false`, i.e. they are **dirty-checked on every change-detection tick** —
  the same eager behavior as the legacy `Default`. Nothing shields the heavy table from unrelated
  events (e.g. keystrokes). The fix is to switch the hot components to **`OnPush`**.
- **`@for (line of lines; track line)`** tracked by object identity. `computeSchedule()` mutates
  the existing line objects (good, identity preserved), but any flow that replaced the `lines`
  array (e.g. after `submit()` sets `this.lines = newLines`) forced a full re-create of every row.
- `scheduleDrop()` logged `console.log({ ...event })` on every drag drop (minor).

---

## 2. Fix plan (ordered by impact / effort)

The goal is to stop re-computing expensive values on every change-detection cycle. Two
complementary approaches: (A) memoize/cache the expensive computations, and (B) reduce how often
change detection runs and how much it touches.

### Step 1 — Convert expensive getters to cached values (highest impact) — ✅ Done

- **`simple-md`**: the `get markdownText()` getter was replaced with an `@Input() set data(...)`
  setter that renders once and stores the result in a plain `markdownText` field
  (`simple-md.component.ts`). Component marked `ChangeDetectionStrategy.OnPush`.
- **`element-temporal-datetime`**: parse + format now happens in `updateFormatted()`, called from
  the `dateTime` / `format` input setters; the template binds to the cached `formatted` field.
  Component marked `OnPush`.
- **`element-temporal-duration`**: same pattern — `toHumanReadable()` runs in the `duration`
  setter, template binds to `formatted`. Component marked `OnPush`.
- Locale handling: no locale-change signal/observable was added. Language switching goes through
  `LocaleService.useLanguage()` → route change → view rebuild, which re-runs the input setters.
  This is the accepted trade-off (see §5.2); the live language switch still needs one manual
  verification pass (§4).

### Step 2 — Precompute availability state instead of template method calls — ✅ Done

- `matchesAvailabilities(line)` / `isAvailable(line, runner)` were removed from template bindings.
- `schedule-table-old-element.component.ts` now holds two precomputed maps:
  `lineAvailability: Map<V2ScheduleLine, boolean>` and `runnerAvailability: Map<LineRunner, boolean>`,
  rebuilt in `recomputeAvailabilities()`, which runs from `ngOnChanges` whenever the `lines` or
  `availabilities` input references change.
- The template binds to `isLineAvailable(line)` / `isRunnerAvailable(runner)` — O(1) map lookups,
  no `Temporal` parsing in the CD hot path.
- `edit.component.ts` supports this by reassigning the array after in-place mutations
  (`this.lines = [...this.lines]` in `computeSchedule()` and `removeScheduleLine()`), so the
  child's `ngOnChanges` fires and the maps stay fresh.
- **Not done (micro-optimization, still open):** memoizing `temporalService.parseDate` results for
  availability `from`/`to` strings. Inside `recomputeAvailabilities()` the same availability
  strings are still parsed once per line × runner. This only runs on input changes now (not per
  keystroke), so it is low priority.

### Step 3 — Adopt `OnPush` on the table + editor components — ✅ Done (scoped down)

- `ChangeDetectionStrategy.OnPush` (replacing `Eager`) is set on exactly the planned set:
  - `schedule-table-old-element.component.ts`
  - `normal-run-editor.component.ts`, `setup-block-editor.component.ts`
  - `simple-md`, `element-temporal-datetime`, `element-temporal-duration`,
    `element-table-cell`, `element-table-detail`
  - (`submit-header.component.ts` was also converted; harmless bonus.)
- With `OnPush`, keystrokes in unrelated inputs no longer force the big table to re-check.
- OnPush-safety measures added:
  - The existing `expanded = new Set(expanded)` reassignment pattern kept, plus
    `ChangeDetectorRef.markForCheck()` in `toggleExpand()` and `toggleCollapseAll()` since the
    parent calls those through a `ViewChild`.
  - `edit.component.ts` reassigns `this.lines = [...this.lines]` after in-place mutations
    (`computeSchedule()`, `removeScheduleLine()`).
- Deliberately **not** done: a project-wide sweep of the ~127 remaining `Eager` components
  (per §5.5). `edit.component.ts` itself stays `Eager` — it is the parent; the perf isolation
  comes from the `OnPush` children below it.
- Also deliberately not changed: the deprecated, unused
  `edit/schedule-table/schedule-table.component.ts` (still `Eager`, still has a `console.log`
  in `scheduleDrop`). It is not rendered by `edit.component.html`. Delete or fix it only if it
  is ever revived.

### Step 4 — Improve `@for` tracking — ✅ Done

- `trackLine(line)` in `schedule-table-old-element.component.ts`: saved lines track by `id`;
  unsaved lines (`id === -1`) get a stable client-side key (`new-N`) stored in a `WeakMap`
  keyed by the line object. Template uses `@for (line of lines; track trackLine(line))`.
- Prevents unnecessary DOM re-creation when the `lines` array is replaced (e.g. after save).

### Step 5 — Reduce change-detection frequency from typing (optional, still open)

The steps above already remove the expensive work from the keystroke path, so this step is a
follow-up, not a requirement, for closing the performance issue.

- The app still boots with `provideZoneChangeDetection()` (`src/main.ts`); no
  `runOutsideAngular` around the autocomplete.
- If profiling shows residual keystroke cost, in order of effort:
  1. Run the runner-search subscription / heavy handlers outside Angular
     (`NgZone.runOutsideAngular`) and re-enter only when results are ready.
  2. Move toward a **zoneless** setup (Angular 22 supports `provideZonelessChangeDetection()`),
     which — combined with `OnPush` + signals — eliminates keystroke-triggered global CD
     entirely. This is app-wide in blast radius; do not bundle it into this fix.

### Step 6 — Minor cleanups — ✅ Mostly done

- Removed: `console.log({ ...event })` in the old table's `scheduleDrop()` and the
  `console.log(...)` in `edit.component.ts` `initTimeline()`.
- Kept intentionally: the error-path `console.log`s in `edit.component.ts`
  (`save()`/`publish()` catch blocks) — they aid debugging failed saves and do not run on CD.
- The `estimateChangedDebounce` (lodash `debounce`, 500ms) is unchanged; keep it.

---

## 3. Suggested implementation order

All steps 1–4 and the relevant part of 6 are implemented. What remains:

1. **Runtime verification** (§4) — profile the edit table against a large schedule.
2. **Locale-switch spot check** (§4, checklist item 2).
3. Optional follow-ups, only if profiling still shows problems: Step 5, and the availability
   `parseDate` memoization noted in Step 2.

## 4. How to verify the fix

### Pre-implementation baseline (captured 2026-08-03)

- `npm run build` — **succeeds**, no TypeScript errors (only unrelated Dart Sass `@import` /
  `lighten()`/`darken()` deprecation warnings). Confirms `ChangeDetectionStrategy.Eager` compiles
  and is a valid Angular 22.0.7 strategy.
- `npm run lint` — **clean**, zero ESLint errors/warnings.
- Tests — none yet (being written separately). No test baseline available.

### Post-implementation build status (captured 2026-12-05)

- `npm run build` — **succeeds** on `fix/schedule-editor-lagg` with steps 1–4 in place.
- Runtime behavior is **not yet verified** — the checks below are still open.

### Verification steps

- ✅ (2026-12-05, user-reported) Perceived speed on the edit table improved on a large schedule;
  live language switch re-renders dates/durations correctly.
- Optional formal check: use Angular DevTools "Profiler" (or Chrome Performance) to confirm
  change-detection duration per keystroke drops from seconds to <16ms.
- Remaining glance: availability warning colors, save/publish, drag-drop reorder, and the other
  `OnPush`-converted shared components' consumer screens (see §4 checklist).

## 5. Compatibility / blast-radius analysis

The components changed are **shared across the whole app**, so downstream screens must be
checked — not just the edit table.

### Consumers of the shared components

- **`app-simple-md`** — also used in: public schedule list
  (`marathon-schedule-list`), `run-details`, live ticker (`marathon-schedule-current`),
  `submission-category`, `submission-game`.
- **`app-element-temporal-datetime` / `app-element-temporal-duration`** — also used in:
  calendar (`calendar-controller`, `calendar-view-row`, `calendar-view-table`), marathon home
  (`details`), `donations`, submit header, profile history (`moderated`, `submission`,
  `saved-games`), public schedule list, `run-details`, and the newer `schedule-table` /
  `schedule-edit-row`.

### Risk per change

1. **Memoize `simple-md` — LOW RISK. ✅ Implemented as planned.**
   Every consumer binds `[data]` to a string or a `| translate` output; value changes always change
   the string reference, so the input setter recomputes correctly. Markdown output does **not**
   depend on locale, so there is no hidden refresh dependency.

2. **Memoize temporal components — LOW RISK, one open manual check.**
   Their output depends on the **runtime locale**. The implementation took the re-navigation
   path: `LocaleService.useLanguage()` → route change → view rebuild → input setters re-run.
   No locale-change signal was added.
   - ✅ **Verified (2026-12-05):** live language switching still updates dates/durations.
     Should a future screen ever keep a stale date after a live language switch, the remedy is
     the safeguard from the original plan: expose a locale-change signal/observable from the
     temporal service, recompute the cached string, and `markForCheck()` on it.

3. **`OnPush` on the shared cell components — SAFE because inputs change by reference.**
   - `[dateTime]="line.date"` / `run.date`: reassigned as new `Temporal` objects in
     `computeSchedule()` → reference changes → OnPush updates. ✅
   - `[duration]`, `[data]`: primitive strings, new value = new reference. ✅
   - In-place mutation without reassignment was audited; `edit.component.ts` now reassigns
     `this.lines = [...this.lines]` after in-place mutations, and the `expanded` set
     reassignment pattern was kept.

4. **Precompute availability flags — NO external impact** (local to the edit table). ✅
   Freshness depends on the `lines` input reference changing whenever line contents change;
   `edit.component.ts` guarantees this via array reassignment.

5. **Replacing `ChangeDetectionStrategy.Eager` — SCOPED DOWN as advised.**
   `Eager` appears in ~127 components. Only the schedule-edit subtree and the memoized shared
   cells were converted; the rest were left alone to keep the OnPush regression surface small.

### Bottom line

No change touches data models, service contracts, or public/HTTP APIs — this is rendering /
change-detection behavior only. The worst-case failure mode is "a value doesn't visually refresh"
(most plausibly on a live language switch), never broken functionality or data loss.

### Regression test checklist (after implementation — open)

- Calendar, marathon home, donations table, submit header, profile history, **public** schedule
  list, `run-details` — dates / durations / markdown still render correctly.
- Switch site language live and confirm dates/durations re-render on those pages.
- Edit table: expand/collapse, edit game/category (blur), drag-reorder, add/remove runner,
  availability warning colors, save & publish.

## 6. Files referenced

- `edit/edit.component.ts` / `.html`
- `edit/schedule-table-old-element/schedule-table-old-element.component.ts` / `.html`
- `edit/schedule-table/normal-run-editor/normal-run-editor.component.ts` / `.html`
- `edit/schedule-table/setup-block-editor/setup-block-editor.component.ts`
- `edit/schedule-table/schedule-table.component.ts` (deprecated, unused, unchanged)
- `components/simple-md/simple-md.component.ts`
- `elements/temporal/element-temporal-datetime/element-temporal-datetime.component.ts` / `.html`
- `elements/temporal/element-temporal-duration/*`
- `elements/element-table-cell/element-table-cell.component.ts`
- `elements/element-table-detail/element-table-detail.component.ts`
- `services/termporal/temporal-service.service.ts`
- `assets/table/index.ts`
