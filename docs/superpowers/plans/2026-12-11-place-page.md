# A richer place page, and Production filtered to a place: Implementation Plan

> **Status: Historical (implemented in `v0.2.0`).** See [docs/spec.md](../../spec.md) for current behaviour.

**Goal:** The place page answers what is growing, how much, at what stage and where inside. **Trays & bulk work** can be opened showing one place and everything inside it. The Places list says how much is in each place.

**Architecture:** One pure helper, `web/src/lib/placeTotals.ts`, decides which rows belong to a place, adds them up and puts them into words. The place page, the Places list and **Trays & bulk work** all use it, so their figures can't disagree. Small components draw the repeated parts (`StageTotals.svelte`, `CropCard.svelte`, `InsidePlaceCard.svelte`). `Home.svelte` carries the chosen place, and where Back goes, in the view it already keeps in history.

**Spec:** `docs/superpowers/specs/2026-12-11-place-page-design.md`

## Global Constraints

- Whole, natural UK English sentences, with separate wording for one and several. Every action is a styled button.
- No migration. `trays` and `cellsPerTray` already exist on containers and are only added to `ProductionRow`.
- No em dashes in `docs/**/*.md` or `src/Hortiplanner.Api/Assistant/*.cs`.
- Docs, `helpCopy.ts` and Ask Hortiplanner change in the same pull request.

## Review Focus

- A "Bench 1" in each of two greenhouses must never be merged. Test: unit and browser.
- A tray holding two crops is listed under each, and counted once in the place's trays. Test: unit.
- Trays nobody has counted must be named wherever plants are totalled, never shown as 0 plants. Test: unit.
- Moving everything out of the filtered place must leave the place chosen, not a blank picker. Test: unit (`growingPlaces`).
- Opening a tray from the filtered list and going back keeps the filter, and Back then still leads to the place. Test: browser.
- The place page loads its two lists together, so it is no slower than before.

## Tasks

- [x] 1. `ProductionRow` carries `Trays` and `CellsPerTray`, with a server test. Regenerate the API client.
- [x] 2. `trayLayoutShort` ("1½ module trays of 104"), tested beside `trayLayoutText`.
- [x] 3. `placeTotals.ts`, test-first: `rowsIn`, `growingTotals`, `totalsByPlace`, `growingPlaces`, `cropsIn`, `insideName` and the wording helpers.
- [x] 4. `filterRows` filters by a set of place ids. Production's picker uses full paths and `initialPlaceId`. Home and Manage pass the place through, with Back and the tray's Back.
- [x] 5. The place page: header photo, summary, crop cards, Inside cards, Change this place, and the empty state.
- [x] 6. The Places list: totals on each row, quieter when nothing is growing.
- [x] 7. Browser tests (`place-page.spec.ts`), including accessibility and no sideways scrolling.
- [x] 8. Screenshots in light and dark at 390, 1,280 and 1,440 pixels; critique and polish.
- [x] 9. Docs, help copy, Ask Hortiplanner's product map, README.
- [x] 10. All checks, then the pull request.
