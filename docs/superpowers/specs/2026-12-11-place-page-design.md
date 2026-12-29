# A richer place page, and Production filtered to a place

> **Status: Historical (implemented in `v0.2.0`).** See [docs/spec.md](../../spec.md) for current behaviour.

## Why

Staff asked to "see what's in a place". The place page already lists it, but as plain cards of tray codes with
one line per batch: no photos, no totals by crop, no tray layout, and nothing that says how a greenhouse's
benches compare. The owner's view is that the page is "rough and not rich" and the Places screen as a whole is
weak. They also want a way from a place to a filtered view of Production.

Production's own place filter matches one place by its exact name. It doesn't include the benches inside a
greenhouse, and two benches with the same name in different greenhouses are merged.

## Goals

- Looking at a place answers, at a glance: what is growing here, how much of it, at what stage, and where inside.
- From a place, one tap opens Production's **Trays & bulk work** showing only what is in that place and every
  place inside it, so bulk actions (move, treat, mark ready, print labels) work on exactly that.
- The page looks finished on a phone and on a desk, in light and dark.

## Non-goals

- No new database tables or migrations.
- No change to how places are created, moved or retired, beyond tidying where those controls sit.
- No map changes.
- No change to the lifecycle **Production** list's own filters (only **Trays & bulk work** gets the place filter).

## Anti-goals

- A place page that is slower to open than today.
- Totals that disagree with Production for the same place.
- Losing any existing action: move trays here, check plant health here, move everything, print label, ask about
  it, rename, move into, add inside, change type, stop using, delete.

## The design

### 1. Production filtered by place, including places inside it

- **Trays & bulk work** filters by place id, not name. Choosing a place includes every place inside it.
- The place picker lists places by their full path (for example "Greenhouse 2, Bench 3"), so duplicate names
  are told apart, and it offers only places that have something growing in them or inside them.
- A place can be passed in when the screen opens (the same way `initialStage` is today), so the place page can
  open it pre-filtered. **Back** returns to the place.
- Ask Hortiplanner's page context (`productionShowing`) names the place by its path.

### 2. The place page

From top to bottom on a phone. On a desk, the summary and "What's here" take the wide column, and actions, the
map and photos sit to the side as now.

1. **Header:** the name, kind and where it sits, as today, with the place's newest photo as a small rounded
   thumbnail beside the heading when it has one.
2. **Summary strip:** a row of compact figures for this place and everything inside it: plants, trays and pots,
   crops (distinct plants), and places inside. Under it, one line of stage chips with plant counts, for example
   "Sown 120 · Germinated 48 · Ready 30", in growing order and with the same stage colours Production uses.
3. **Actions:** **See in Production** (new, primary on a desk beside **Move trays here**), then the existing
   actions. **Check plant health here** is kept.
4. **What's here, grouped by crop.** One card per plant (common name and variety), ordered by plant count, most
   first. Each card shows:
   - the plant's photo thumbnail (the existing `size=Small` URL) or its initials tile when it has none;
   - the total plants and the number of trays, and the stage chips for just that crop;
   - its trays as a compact list: label code, count, stage, the tray layout when recorded (for example
     "1½ module trays of 104"), and, when the tray sits in a place inside this one, that place's name;
   - a badge for **Display or seed saving** and **Personal use** batches, as today.
   Tapping a tray opens it, tapping the crop heading opens the plant. A crop with more than five trays shows the
   first five and a button to show the rest.
5. **Inside.** Cards for each place directly inside, each with its newest photo (small) or a kind icon, its kind,
   and its own plant and tray totals including what is inside it. An empty place says "Nothing growing".
6. **Map and photos**, as today.
7. **Change this place:** the owner's rename, move, add inside, change type, stop using and delete controls,
   grouped under one heading so they no longer sit among the everyday actions.

Empty state: "Nothing is growing here at the moment." with **Move trays here** beside it.

### 3. The Places list

The list of places gets the same totals per row: plants and trays (including places inside), with the existing
photo stack. Rows with nothing growing are quieter. No other change.

## Data

Everything comes from the existing `/api/locations` and `/api/production` responses (rows already carry
`locationId`, `plantId`, `hasPhoto`, `stage`, `quantity`, `purpose` and `containerKind`). If tray layouts are not
on production rows, add `trays` and `cellsPerTray` to `ProductionRow` (no migration: they are on `containers`).
Totals are computed with one shared helper so the place page, the Places list and Production agree.

## What's left to the builder

- Exact visual treatment within the existing design system (cards, chips, spacing), checked by screenshots in
  light and dark at 390, 1,280 and 1,440 pixels, and critiqued and polished before review.
- Whether the summary strip and stage chips reuse Production's existing components or a small new one.
- Tests: unit tests for the totals and descendant filter helper; browser tests for the grouped page, **See in
  Production** landing pre-filtered (including a duplicate bench name in two greenhouses), and Back.
- Docs in the same change: `docs/usage/daily-work.md`, `docs/spec.md`, `web/src/lib/helpCopy.ts`, Ask
  Hortiplanner's product map and help docs, and README/docs index if they describe Places.
