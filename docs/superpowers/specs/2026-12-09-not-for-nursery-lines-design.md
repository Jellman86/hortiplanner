# Lines not for the nursery, and deliberate voiding

> **Status: Historical (implemented in `v0.2.0`).** See [docs/spec.md](../../spec.md) for current behaviour.

## Why

A supplier invoice was voided because most of it was bought for the family garden. That took the whole invoice out of the records, along with seed bought on it to grow for sale, which lost its proof of purchase and cost. An invoice is the record of what was bought. If part of it isn't for the nursery, that part should be marked, not the whole invoice thrown away. Voiding should be kept for real mistakes, such as an invoice entered twice.

## Goals

- Any invoice line can be marked **Not for the nursery**: while checking a new invoice, while changing one, or afterwards on the saved invoice with one button.
- A nursery setting, **Count spending on things not for the nursery**, decides whether those lines count in the money figures. It is off by default, so they are left out.
- Voiding takes a reason, and is refused while anything from the invoice is still in use as nursery stock.
- Who voided an invoice, when and why can be seen afterwards.

## Non-goals and anti-goals

- No new admin level. Both people who run the nursery are Owners. A new level can be designed once the product is feature complete.
- No undo for voiding. A voided invoice that should come back is entered again, as now.
- The invoice's own totals never change. The paper and the record must always agree.
- The amount owed to a supplier never leaves anything out, because the whole invoice is owed whatever the setting.

## Approaches considered

1. **A tick on each line (chosen).** It keeps what the line was (seed, plants or sundries), can be changed afterwards without making another copy of the invoice, and matches the paper.
2. A fourth line type, "Not needed". It is less work, but loses what the item was, and changing it means correcting the whole invoice, which leaves more voided copies behind.

For voiding:

1. **Make voiding deliberate (chosen).** It needs a reason, it is refused while seed or batches from the invoice are in use, and it only lets go of untouched seed when a live copy of the same invoice exists.
2. A new admin level above Owner. Rejected: more work, and both people would be admins anyway.

## Design

### Data

- `purchase_lines.not_for_nursery` (boolean, default false). This is the only line column that may change after saving. The existing trigger that refuses all updates is narrowed to refuse updates to the financial columns and deletes. Changes are recorded in the catalogue audit as now.
- `purchases.void_reason` (text, up to 500 characters) and `purchases.voided_by` (user).
- `nursery_settings.count_not_for_nursery_spending` (boolean, default false).

### Marking a line

- `POST /api/purchases/{id}/lines/{lineId}/not-for-nursery` with `{ notForNursery }`.
- Marking is refused (`LineInUse`) if a batch was started from the line, or seed from its seed lot has been sown.
- When a seed line is marked, its seed lot is set aside (`SeedStock.SetAsideAt`), which shows it as discarded. Nothing is deleted and no adjustment is written, because seed adjustments are append-only and a purchase line can only ever have one seed lot. (Built differently from the first draft, which removed untouched lots and discarded worked-on ones: that could not be undone.)
- When a seed line is unmarked, its set-aside seed lot comes back. If it has no seed lot, a new one is made from the line, as on a new invoice.
- New invoices and corrections carry the tick:
  - a marked seed line makes no seed lot;
  - a correction that marks a line already in use is refused;
  - seed carried onto a marked line is set aside as above;
  - packet-count syncs keep the tick.
- Marked lines can't start batches, can't be linked to seed stock or batches, and can't be turned into seed stock.

### Voiding

- `POST /api/purchases/{id}/void` now needs `{ reason }`; it gives 400 without one.
- It is refused (409 `PurchaseRefused`) in three cases:
  - `BatchesStarted`: a batch came from it;
  - `SeedInUse`: seed from it has been sown;
  - `SeedHeld`: it still has open seed lots and no other live invoice from the same supplier has the same reference.
- When voiding goes ahead, any open seed lots are set aside as above.
- The voided invoice records who voided it and why. Corrections still void the old copy behind the scenes, with the reason "Changed".

### Money

- When the setting is off, marked lines are left out of:
  - monthly spending and the spending breakdown;
  - Ask Hortiplanner's money answers;
  - supplier spending totals.

  The summary reports how much was left out, so the screen can say so.
- The money CSV and the full data export always list every line. A new last column says whether each line was for the nursery.

### Screens

- **Invoice form:** each item has a "Not for the nursery" tick. A ticked seed item hides the seed store fields, and the review step shows the mark.
- **Invoice detail:**
  - a marked line shows a pill and a button to count it for the nursery again; an unmarked line that isn't in use has a "Not for the nursery" button;
  - the Void button becomes "Void a duplicate", which opens a short panel asking for the reason and explaining what to do instead;
  - a voided invoice shows a banner saying who voided it, when and why, and its actions are hidden.
- **Purchases list:** a "Show voided invoices" filter shows invoices voided by hand, not the copies replaced by corrections.
- **Money:** a note says how much spending not for the nursery is being left out.
- **Settings → Nursery details:** the new setting.

### Everywhere else

- MCP gets a `set_purchase_line_not_for_nursery` tool; the purchase read tools show the new fields.
- Ask Hortiplanner's purchase tool shows the mark, and its product model and docs describe it.
- Docs updated:
  - usage docs on purchases and money;
  - settings;
  - `docs/spec.md`;
  - `helpCopy.ts`.

## Left to the builder

- Exact wording on screen, within the Words on screen rules.
- Test layout.
