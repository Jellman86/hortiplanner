# One "+ New" for starting things, and a plant health check wizard

> **Status: Historical (implemented in `v0.2.0`).** See [docs/spec.md](../../spec.md) for current behaviour.

## Why

Staff couldn't find the bench plant health check: it is only reached from a place's page, so you have to know it lives there. More broadly, the only "start something" button in the app is **New batch**, but most work starts somewhere else: an invoice, a health check, a treatment, a sale. The owner wants one front door for starting most things, each leading into its own step-by-step flow ("this should be the start of the flow for most things"), and left the shape to us. Early screens here have been rough, so this change has an explicit UI review (below).

## What it does

### + New

- The top bar's **New batch** button becomes **+ New**, and so does the phone's bottom bar button. It opens a menu, which is a sheet from the bottom on a phone. The menu lists what this person can start, grouped under short headings:

  | Group | Item | Opens |
  |---|---|---|
  | Growing | **Batch**: sow seed, take cuttings or bring in plants | New batch, as today |
  | Growing | **Plant health check** | the new wizard (below) |
  | Growing | **Treatment**: spray or feed several trays | the existing bulk treatment flow, at its first step |
  | Growing | **Move trays** | the existing move-many flow, at choosing the place |
  | Office (owner) | **Supplier invoice** | Buying's upload or photograph step |
  | Office (owner) | **Sale** | a new trade invoice |
  | Office (owner) | **Consignment** | a new consignment with plant passports |
  | Lists | **Plant**, **Place**, **Supplier**, **Customer**, **Job** | each list's add form |

- An item appears only when the person may use it and its feature is turned on: Passports for the health check and consignments; Invoices, Purchases and TraySales as they already gate those screens; Jobs. Bench stations show only the Growing items.
- Each item opens its flow already at its first "new" step, never on a list page first.
- **Keyboard and focus:**
  - **N** opens the menu, unless you're typing in a field.
  - Arrow keys move through the items and Esc closes the menu.
  - Focus returns to the button when the menu closes.
  - The menu follows the standard menu-button pattern for screen readers.
- The **Start something new** launchers on Record work show the same items with the same words, through one shared list of items, so the two can never drift apart.
- The "Upload invoice → Check seed stock → Sow and grow → Sell and passport" strip on Buying and Seed store is removed. Its explanation stays in the help guide.

### Plant health check wizard

It uses the same step layout as New batch (`WizardSteps`):

1. **Where are you checking?**
   - Scan a place's label, or tick one or more places from the list of places that hold trays. Each shows its path and how many trays it holds, including places inside it.
   - Ticking a greenhouse covers its benches, and a tray is never listed twice.
   - Places are listed in the order they're kept in. A search box filters them.
2. **What did you find?** This is today's bench check list (`BenchHealthCheck`):
   - Every tray starts as **No concerns**, with "Give every tray the same answer, then change any that differ."
   - Any tray can be changed to **Minor problem** (with a note) or **I suspect a notifiable pest or disease** (with a note). The second puts the tray on hold and shows the APHA advice.
   - Trays are grouped under their place's name.
3. **Check and save.** A one-sentence summary, such as "23 trays checked: 22 with no concerns and 1 minor problem (aphids on C000041)." The **Save the check** button records each tray as today: one examination per tray, retried without doubling, with failures kept on the list.

Shortcuts into the same wizard:

- **Check plant health here**, on a place's page, opens step 2 with that place chosen.
- The bell's crop health check reminder gets a **Check plant health** action that opens step 1.

A single tray keeps its own health check on its page. The check still needs a signal and still needs Plant passports turned on.

## Decisions

- **A menu, not a launcher page.** It's one press from anywhere, it's the pattern people know ("+ New" in Drive, Notion and Xero), and it doesn't add a screen.
- **Reuse every existing flow.** Only the health check gets a new wrapper, around the existing bench check list. The server and its rules are unchanged.
- **Tick several places, not individual trays.** Inspections are done by bench or area. Single trays have their own check.
- **One shared list of items** drives the top bar menu, the phone sheet and Record work's launchers.

## UI review (required)

Before it goes to review, render the menu, the phone sheet and each step of the wizard:

- at 390 × 844 (iPhone) and 1440 × 900;
- in light and dark;
- in empty, normal and long-list states (for example 40 places, and a tray with a long variety name).

Critique the screenshots for spacing, alignment, hierarchy, tap target size (44 pixels or more), wrapping, consistency with New batch and the existing wizards, and the copy rules in CONTRIBUTING.md. Fix what the critique finds, render again, and attach the final screenshots to the PR.

## Not doing

- New server endpoints, unless choosing places needs a count of trays for each place that doesn't exist yet.
- Changing any existing flow's steps.
- Recording a health check offline.

## Docs (AGENTS.md)

- `docs/usage/` (daily work, plant passports, the overview of how to start things), `docs/spec.md` and `README.md` where they mention New batch.
- `web/src/lib/helpCopy.ts`, including removing the pathway copy if nothing uses it.
- Ask Hortiplanner's product map in `src/Hortiplanner.Api/Assistant/`.
