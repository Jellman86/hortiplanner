# Seed trays and module trays Implementation Plan

> **Status: Historical (implemented in `v0.2.0`).** Unchecked boxes below reflect the original plan document, not open work. See [docs/spec.md](../../spec.md) for current behaviour.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A tray container records how many physical trays it spans and, for module trays, how many cells each has, set when a batch is started or plants are pricked out or potted on into a tray.

**Architecture:** Two nullable columns on `containers` (`trays numeric(4,1)`, `cells_per_tray int`), set once at creation from optional request fields on `POST /api/batches` and `POST /api/containers/{id}/transfer`. A C# and a TypeScript formatter turn them into the same sentence, shown on the tray page, the new batch check step, the Production timeline, recent work and Ask Hortiplanner. A shared Svelte component asks the three questions on both screens.

**Tech Stack:** .NET 10 minimal API, EF Core + PostgreSQL, xunit v3 with Testcontainers; Svelte 5, openapi-typescript, vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-tray-groups-design.md`

## Global Constraints

- `Trays`: halves only, 0.5 to 99. `CellsPerTray`: 2 to 1,000, null means seed trays. `CellsPerTray` without `Trays` is invalid.
- Only `ContainerKind.Tray` may carry a layout; otherwise 400.
- New request fields are omitted from JSON when null (`JsonIgnore WhenWritingNull`) so queued work keeps its fingerprint.
- Common cell sizes offered: 15, 24, 28, 40, 45, 54, 60, 77, 84, 104, 126, 150, 200, plus "Another size".
- Wording: "In 1½ module trays of 104 cells", "In 3 seed trays", "In 1 seed tray", "In half a module tray of 60 cells", "In 2½ seed trays". Whole, natural UK English sentences; every action a styled button.
- Docs, `web/src/lib/helpCopy.ts` and `src/Hortiplanner.Api/Assistant/` updated in the same PR (AGENTS.md).
- Migrations are added with `ConnectionStrings__Hortiplanner=Host=localhost dotnet ef migrations add TrayLayouts --project src/Hortiplanner.Api --output-dir Data/Migrations`.

## Review Focus

- A queued (offline) start or transfer made before this change, without the new fields, still replays and is recognised as the same request: covered by an existing-shape request test in Task 1.
- Trays given for a pot group, bench lot or garden bed: refused with 400 (Task 1).
- `trays = 1.3` or `0` or `cellsPerTray = 1`: refused with 400 (Task 1).
- Switching "Going into" away from Tray after choosing module trays must not send a layout (Task 3 unit test on the request builder).
- Existing trays with no layout show no layout line and nothing breaks (Task 2 formatter returns null).

---

### Task 1: Store the layout when a tray is made

**Files:**
- Modify: `src/Hortiplanner.Api/Data/Container.cs`, `src/Hortiplanner.Api/Data/HortiplannerDbContext.cs` (container mapping, check constraints)
- Create: `src/Hortiplanner.Api/Work/TrayLayout.cs`
- Create: migration `TrayLayouts` under `src/Hortiplanner.Api/Data/Migrations`
- Modify: `src/Hortiplanner.Api/Work/WorkEndpoints.cs` (`StartBatchRequest`, `TransferRequest`, `IsValidStart`, `IsValidTransferRequest`, both `new Container {…}`)
- Test: `tests/Hortiplanner.Tests/TrayLayoutTests.cs`

**Interfaces:**
- Produces: `Container.Trays` (`decimal?`, init), `Container.CellsPerTray` (`int?`, init); `TrayLayout.IsValid(ContainerKind kind, decimal? trays, int? cellsPerTray) : bool`; request fields `Trays`/`CellsPerTray` on both requests.

- [ ] **Step 1: Write failing tests** in `TrayLayoutTests`:
  - `A_batch_sown_into_module_trays_keeps_its_layout`: start with `containerKind = "Tray", trays = 1.5, cellsPerTray = 104`; `GET /api/containers/{id}` has `trays == 1.5`, `cellsPerTray == 104`.
  - `Pricking_out_into_seed_trays_keeps_how_many`: transfer `type = "PrickedOut", containerKind = "Tray", trays = 3`; the new container has `trays == 3`, `cellsPerTray` null.
  - `A_layout_is_refused_where_it_does_not_fit`: 400 for `containerKind = "PotGroup", trays = 2`; `trays = 1.3`; `trays = 0`; `trays = 99.5`; `cellsPerTray = 1, trays = 1`; `cellsPerTray = 1001, trays = 1`; `cellsPerTray = 60` with no trays.
  - `A_tray_started_without_a_layout_has_none`: today's request shape gives null for both.
- [ ] **Step 2:** Run `dotnet test tests/Hortiplanner.Tests --filter TrayLayoutTests`; expect failures.
- [ ] **Step 3:** Add the properties and mapping (`trays` as `numeric(4,1)`, check constraints `ck_containers_trays` for range and halves `(trays * 2) = floor(trays * 2)`, `ck_containers_cells_per_tray` 2–1000, `ck_containers_layout_kind`: both null unless kind = 'Tray', cells only with trays). Add `TrayLayout.IsValid` and use it in both validators; set the properties in both `new Container`. Add the fields to `ContainerResponse` (`Trays`, `CellsPerTray`, defaulted null). Generate the migration.
- [ ] **Step 4:** Run the tests; expect PASS. Run `TransferTests`, `BackdatingTests`, `ContainerStockTests` too.
- [ ] **Step 5:** Commit.

### Task 2: Say the layout everywhere a tray is described

**Files:**
- Modify: `src/Hortiplanner.Api/Work/TrayLayout.cs` (add `Describe`)
- Create: `web/src/lib/trayLayout.ts`, `web/src/lib/trayLayout.test.ts`
- Modify: `src/Hortiplanner.Api/Work/WorkEndpoints.cs` (`RecentAction` gains `Trays`, `CellsPerTray`), `src/Hortiplanner.Api/Production/LifecycleTimelineBuilder.cs` (event detail text), `src/Hortiplanner.Api/Assistant/AssistantTools*.cs` (container descriptions), `web/src/screens/work/ContainerView.svelte` (line under the label, beside pot size)
- Test: `tests/Hortiplanner.Tests/TrayLayoutTests.cs`

**Interfaces:**
- Produces: `TrayLayout.Describe(decimal? trays, int? cellsPerTray) : string?` and `trayLayoutText(trays: number | null | undefined, cellsPerTray: number | null | undefined): string | null`, both returning exactly the Global Constraints sentences (with a leading "In "), null when `trays` is null.

- [ ] **Step 1: Failing tests**, identical cases in xunit (`[Theory]`) and vitest: (1.5,104) → "In 1½ module trays of 104 cells"; (3,null) → "In 3 seed trays"; (1,null) → "In 1 seed tray"; (0.5,60) → "In half a module tray of 60 cells"; (1,60) → "In 1 module tray of 60 cells"; (2.5,null) → "In 2½ seed trays"; (null,null) → null. Plus `Lifecycle_timeline_says_how_the_trays_were_laid_out`: after a module-tray prick out, the lifecycle timeline event for it contains "module trays of 60 cells".
- [ ] **Step 2:** Run both; expect failures.
- [ ] **Step 3:** Implement both formatters; thread the layout into the timeline text, recent work and assistant container output; show it on `ContainerView` after the place and pot size.
- [ ] **Step 4:** `dotnet test --filter TrayLayoutTests`, `npm --prefix web run test -- trayLayout`; expect PASS. Regenerate OpenAPI types the way the repo does (`npm --prefix web run` script that refreshes `web/src/api/schema.d.ts`).
- [ ] **Step 5:** Commit.

### Task 3: Ask for the layout when starting, pricking out and potting on

**Files:**
- Create: `web/src/screens/work/TrayLayoutPicker.svelte`
- Modify: `web/src/lib/trayLayout.ts` (add `suggestedTrays`, `commonCellSizes`, `layoutForRequest`), `web/src/screens/work/StartBatch.svelte` (container step and check step), `web/src/screens/work/Transfer.svelte`
- Test: `web/src/lib/trayLayout.test.ts`, `web/e2e/tray-layouts.spec.ts`

**Interfaces:**
- Consumes: `trayLayoutText` (Task 2), request fields (Task 1).
- Produces: `TrayLayoutPicker` props `{ trays: number (bindable), cellsPerTray: number | null (bindable), plants: number | null }`; `suggestedTrays(plants: number | null, cells: number | null): number` (plants ÷ cells rounded up to the next half, minimum 0.5, else 1); `layoutForRequest(kind, trays, cells): { trays?: number; cellsPerTray?: number }` (empty unless kind is "Tray").

- [ ] **Step 1: Failing tests:** `suggestedTrays(200, 104) === 2`, `suggestedTrays(150, 104) === 1.5`, `suggestedTrays(30, 60) === 0.5`, `suggestedTrays(null, 60) === 1`, `suggestedTrays(200, null) === 1`; `layoutForRequest("PotGroup", 2, 60)` is `{}`; `layoutForRequest("Tray", 1.5, null)` is `{ trays: 1.5 }`. Playwright `tray-layouts.spec.ts`: prick out from a seeded tray into Tray → Module trays → 104 → 1½, and the new tray's page reads "In 1½ module trays of 104 cells".
- [ ] **Step 2:** Run; expect failures.
- [ ] **Step 3:** Build the picker: segmented buttons **Seed trays** / **Module trays**; for modules a cell size choice of `commonCellSizes` plus **Another size** opening a number box (2–1,000); **How many trays?** with −½ / +½ buttons and presets ½, 1, 1½, 2, 3, 4. Suggest trays from `plants` until the person changes trays themselves. Remember the last cell size in `localStorage` (`hortiplanner.cellsPerTray`), wrapped in try/catch. Show it in StartBatch and Transfer only while "Going into" is Tray; send `layoutForRequest(...)` spread into the request; add the layout sentence to the StartBatch check step's "How many" summary.
- [ ] **Step 4:** `npm --prefix web run check`, `npm --prefix web run test`, `npm --prefix web run e2e -- tray-layouts` (and the iPhone/WebKit project if the repo runs one for work screens); expect PASS.
- [ ] **Step 5:** Commit.

### Task 4: Documentation and Ask Hortiplanner

**Files:**
- Modify: `docs/spec.md` (Container model line and main flows 1 and 4), `docs/usage/daily-work.md` (start a batch, Prick out / Pot on), `web/src/lib/helpCopy.ts` (start batch and transfer help), `src/Hortiplanner.Api/Assistant/` product map / embedded docs.
- Test: existing `AssistantHelpDocsTests` and any docs consistency tests.

- [ ] **Step 1:** Update the text to describe seed trays, module trays, cell sizes and how many trays, and that it records how they were filled.
- [ ] **Step 2:** `dotnet test --filter "AssistantHelpDocsTests|AssistantTests"`; expect PASS.
- [ ] **Step 3:** Commit.
