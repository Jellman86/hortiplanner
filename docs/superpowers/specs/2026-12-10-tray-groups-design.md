# Seed trays and module trays

> **Status: Historical (implemented in `v0.2.0`).** See [docs/spec.md](../../spec.md) for current behaviour.

## Why

The nursery asked to "log multiple trays and modules for each cultivar so record keeping can be more accurate". Modules are cell or plug trays that seedlings are pricked out into before going into individual pots. Today a tray in Hortiplanner is one container with one label and a plant count, and nothing says how many physical trays it spans or whether they are seed trays or module trays, so the record never matches what is on the bench.

What the nursery told us:

- One variety is sown into one to four seed trays, depending on the size of the packet.
- When pricking out, the number of module trays depends on how many seedlings came up, and part trays are normal: 200-odd seedlings filled one and a half module trays.
- Module trays in use have 104, 60, 45 and 30 cells, but any size you can buy should work.
- A variety's module trays stay together on one bench as a group until they are potted on.
- The number of seedlings is typed in; the trays describe how they are laid out.
- Potting on takes a whole group or part of one. That already works.

## What it does

- When a batch is started into a **Tray**, or plants are pricked out or potted on into a **Tray**, the screen also asks:
  - **What sort of trays?** **Seed trays** or **Module trays**.
  - For module trays, **How many cells does each tray have?** A choice of common sizes (15, 24, 28, 30, 40, 45, 54, 60, 77, 84, 104, 126, 150 and 200) or **Another size**, which takes any number from 2 to 1,000. The last size chosen is remembered on the device.
  - **How many trays?** In halves, from a half to 99, with buttons for −½, +½ and presets. For module trays with a known count of plants it starts at the plants divided by the cells, rounded up to the nearest half. Otherwise it starts at 1.
- The group keeps one label and one place, as a tray does now. Plants are counted exactly as now.
- The tray's page says how it was laid out when it was filled: "In 1½ module trays of 104 cells" or "In 3 seed trays". The check step of a new batch, the Production timeline, recent work and Ask Hortiplanner say the same.

## Decisions

- **The layout belongs to the container**, as two nullable columns set when it is created: `Trays` (a decimal in halves, 0.5 to 99) and `CellsPerTray` (2 to 1,000, null for seed trays). Only a `Tray` can have them; any other kind with a layout is refused with 400. A tray started without them is shown as before, so existing trays need no migration of data.
- **It is a record of how the trays were filled, not a live figure.** Potting on part of a group leaves the recorded trays as they were; the plant count shows what is left. Working out "trays left" from plants would be wrong whenever cells are left empty or doubled up.
- **The requests gain optional `trays` and `cellsPerTray`**, omitted when empty, so work already waiting on a device keeps the fingerprint it was queued with.
- **One label for the group,** because the trays never go their own ways. Separate labels per tray were considered and rejected: three or four times the printing and scanning for nothing.
- **Not a pot size.** Adding "60-cell module" to the pot size list was considered and rejected: it records the cell size but not how many trays, which is what was asked for. Pot size stays as it is.

## Approaches considered

1. **One label for a group of trays, with the number of trays and the cell size recorded (chosen).** Matches how the trays are handled.
2. **A label for each tray, tied together as a group.** More accurate if trays split up, but they don't, and it multiplies printing and scanning.
3. **Module sizes as pot sizes.** Quickest, but doesn't record how many trays.

## Not doing

- Changing a group's trays or cell size after it is made. A mistake is put right by undoing the work and doing it again, as with other work.
- Printing the layout on the 50 × 25 mm label.
- Pot allowances or costs per cell.
- Splitting a group into separate labelled trays.

## Left to the builder

- Exact wording beyond what is above, following "Words on screen" in CONTRIBUTING.md.
- Repeat shortcuts in recent work fill the same trays again, using the same number of trays and, for module trays, the same number of cells in each.
- Where the layout appears in the CSV export, if containers are exported.


## Cells used

Filling module trays with an exact count records the number of cells used, one plant per cell. Hortiplanner says "210 cells used in 2½ module trays of 104". When the original count is unknown, the layout reads "In 2½ module trays of 104 cells". Seed trays keep their existing wording. Taking plants out later leaves the original cells used as recorded.

## Several sizes at once (added 11 December 2026)

**Why.** The nursery pricked one variety out into a big module tray and part of a small one, each with its own name tag, and could record only one size at a time. Going through Prick out twice worked but was clumsy.

**What it does.** Prick out and Pot on have **Add another tray size**. Each size has its own count, layout, container and label, in the same batch. Everything is saved together or not at all, and one Undo straight afterwards takes back every size. 30 cells joins the common sizes, because the nursery uses it.

**Approaches.**

1. **A label for each size (chosen).** Says how many plants are in each, and lets one be potted on, counted or moved without the other. It matches the name tag on each tray.
2. **One label covering both sizes.** One less label to print, but it can't say how many plants are in each, and both would have to be handled together.
3. **Several separate transfers sent by the screen.** No server change, but a lost connection half way would record only some of them.

**Decisions.** Trays of the same size still share a label. One event is stored for each size, so history, figures, corrections and undo need no new rules. The request gains an optional `otherSizes`, omitted when empty, so existing requests keep their fingerprint.

**Not doing.** Several sizes when starting a new batch: the trays seen were pricked out, not sown.
