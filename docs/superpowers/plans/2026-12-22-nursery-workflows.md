# Hortiplanner mobile workflows and record accuracy

> **Status: Historical (partially implemented in PRs #228 to #236 on `dev`, and superseded by the 25 December 2026 full application review, issue #237).** Do not use unchecked boxes below as an active to-do list. The query-benchmarking background note (`#116`) remains for reference only; see [docs/spec.md](../../spec.md) and [CHANGELOG.md](../../../CHANGELOG.md) for current behaviour.

Reviewed against dev f16b393 on 22 December 2026. The screenshots under `docs/images/mobile-review/` are design examples with synthetic records, not evidence of implemented features.

## How to pick up the work

1. Read AGENTS.md, CONTRIBUTING.md and docs/spec.md. Check the current branch, local changes, commits and any existing PR before starting another. Continue an in-progress slice on its branch. For new slices start from current dev and use a short-lived branch and PR back to dev.
2. Take the first relevant unchecked item. Record status, tests, remaining risks and commit or PR here. Keep implementation, external docs, spec, helpCopy, Ask product knowledge, embedded docs and tool responses in sync. Regenerate OpenAPI and its client for contract changes.
3. Use synthetic data. Run the regression on the original behaviour first. Run the web checks, affected browser journeys at phone width including WebKit, and relevant .NET tests against disposable PostgreSQL with Typst. Never use a nursery printer, customer records or a production database for automated tests.
4. Separate code review, digital rendering and physical qualification in the result. Check the current UK guidance with the operator before changing statutory rules. Keep a trace of all decisions. No live deployment is implied by this backlog.

## Checkpoints

- Continue on local branch `fix/nursery-reporting-and-passport-printing`, based on `origin/dev` at f16b393. Commit 06f160e contains this plan and the seven example screens. No deployment has been made from this branch.
- 57ffe4c fixes the Money and package printing items below. Before the fix, comparing net amounts changed £240 and £180 owed to £200 and £150. A 30-line package returned HTTP 500. After the fix, Money and Ask retain the full unpaid amounts. CSV keeps its separate document and payment dates. The print endpoint returns 422 before opening a socket, both PDF copies contain all 30 codes, and a one-page job still reaches the test TCP listener. Physical printing, payment allocations and cash reporting remain separate work.
- 90d8016 fixes Production milestones. Five new cases failed against the old helper, including Ready showing Sold at zero sales. The list and timeline now keep Ready to sell current even with eight previous sales. Bought-in plants and cuttings skip sowing and emergence. No database or stock changes were needed.
- Through 90d8016, all 661 web unit tests, 29 Playwright cases and 68 targeted .NET tests passed. Svelte checks, the production build, lint and formatting on edited sources passed. The backend used disposable PostgreSQL and Typst with the Money, AssistantTieredAccess, AssistantHelpDocs, Consignment, Printer, PassportLabel, LabelSheet and Lifecycle test classes. The browser run used mock API fixtures against a local preview of the build. Run lifecycles-iphone, money-figures-iphone and plant-health-passport-iphone in Chromium and iPhone WebKit, plus mobile-tablet-responsive in Chromium. This was a targeted run. The earlier full-suite macOS baseline is below.

### Record work, register, Production cards and place names

Branch `t3/nursery-mobile-ux`, on top of 61138d3. Not pushed or deployed.

- Record work leads with **Scan with the camera** on phones and touch screens. The code box keeps its place and focus for keyboard scanners where there is a mouse. An empty submit explains what to enter. A camera that fails offers code entry, the tray search and another try. The continuous scanner in Move, MoveMany and HealthCheckWizard is unchanged. A place code typed there that nobody knows now says so. Phone order is holds and warnings, jobs, the last action, shortcuts, then setup notices.
- A tray's photos and missing cost follow its actions. The hold notice and the disabled actions are unchanged and covered by a test.
- The register starts with a readiness summary, dates, print, trace and counts. All fit a 390 × 844 screen with nothing on hold. With a tray on hold, print and trace still fit and the counts are just below.
- Production cards on a phone lead with stage, warnings, plants, place and timeline, with the rest under More details. The stage steps no longer run into each other at phone width.
- Places are shown with what they are inside, in the list, the move dialog, tray headings, the tray search and Production. The place pickers still use commas.
- New browser tests are in `record-work-iphone`, `register-iphone`, `production-layouts` and `place-page`. They failed against 61138d3 first.
- Still open: trials with staff and wet labels, duplicate breadcrumbs and Back on phones, and new screenshots for the user docs.

## First slice · correct misleading outputs

- [x] **Money.** MoneyEndpoints.GetSummaryAsync groups trade invoices by issue date, purchases by purchase date and till takings by day. PaidOn determines open balances. Call the chart sales and purchases and explain dates, credits, period net and outstanding balances. Avoid claims of cash flow or profitability. In web/src/lib/money.ts keep gross supplier and customer balances unchanged across VAT and period switches. Separate the VAT basis for analytical values. Till amounts have no VAT split, so keep that limitation visible. Verify Help, Ask, exports and narrow layouts.
- [x] **Package printing.** LabelPrinter renders one PNG per direct job. A 60-line package at 100 × 150 mm produced three PDF pages containing all 60 codes, but PNG compilation failed. Detect overflow before sending bytes. Offer the complete PDF with an actionable explanation and keep single-page direct printing. Never truncate, reissue, alter stock or claim physical success on a socket write. Keep focus on recovery after failure. Cover one and multiple pages, copies and refusal.

| December example | Correct reading |
| --- | --- |
| Separate retail till £48, £120 unpaid customer invoice, £60 unpaid supplier bill | £108 gross sales less purchases. Cash movement is +£48. |
| Both invoices at 20%, no VAT breakdown for the till | £100 net trade sale and £50 net purchase. £98 combines gross and net. It is not an exact net result. |
| Switch VAT view or show last year | Current balances stay £120 due in and £60 due out. |
| Customer pays in January | December activity stays unchanged. January gets the receipt. Keep current debt distinct from historical debt. |

## Next slices · one reviewable change at a time

### Daily work and production

- [x] Repair milestoneStops in web/src/lib/lifecycles.ts. Ready used to mark Sold as current even when sold was zero. Separate stage from quantities. Cover partial sale, sold out, unknown count, all lost, purchased stock and cuttings. Skip inapplicable sowing and emergence stages. Test visible and accessible wording.
- [x] Record work should lead with one labelled Scan a label button and a shared code, plant and place lookup. Preserve keyboard wedge and Enter. Blank submit currently does nothing. On camera failure offer inline code/search and retry. Keep actual holds visible, show one repeatable recent action, prioritise staff jobs over owner setup. On trays move likely actions before optional photos.
- [ ] Keep the dock, global search and desktop tables. Reduce duplicate mobile breadcrumbs and back actions. Prioritise readable stage, quantity, place, timeline and unresolved source on Production cards. Cards and the single tap into the camera are done. Aim for under ten seconds for a routine event. Test with real staff, smaller screens, sun and wet labels.
- [ ] Keep fixed site roots, drag and tap alternatives. Full place paths, the difference between moving a bench and moving stock, and same-named benches are done. Group jobs and health checks by place. Preserve individual exceptions and stale sensor states. Collapse missing plant photos and surface mother and cutting history.
- [ ] Preserve per-person offline events. Test interrupted updates, storage failure, staff handover and reconnect twice with a new hold. Confirm one original author and one stock change. Test a scan after offline launch before lazy-loading critical dependencies.

<img src="../../images/mobile-review/concept-today.png" width="210" alt="Proposed Record work screen"> <img src="../../images/mobile-review/concept-fallback.png" width="210" alt="Code entry when the camera fails"> <img src="../../images/mobile-review/concept-crops.png" width="210" alt="Stage and quantity separated">

### Plant passports with minimal interruption

- [ ] Carry invoice, supplier, received label, batch and origin through split, transfer and propagation. Allow a person to check OCR. Missing required incoming evidence creates a dated supplier task, owner and escalation path. Never infer legal validity from the invoice. Separate record gaps from pest holds. Do not make optional costs a condition of bench work.
- [ ] Review wizards in Consignments.svelte and server decisions in Passports. Derive the route from confirmed sale context, trade unit, destination, special rules and existing attached coverage. Test trade, distance, in-person personal use, own-site boundary cases and different registrations. Do not generalise the ten-mile rule to all movements. Refer unsupported movements for review.
- [ ] Verify recipient mismatch risk. Invoiced lines only prefill an empty recipient. Test a selected different customer, mixed customers, legitimate ship-to exceptions, split packages, credit after preview and holds placed before issue. Check again server-side. Preserve who examined which trays, who confirmed authorisation and why. A local future date alone cannot establish authorisation. Distinguish warning, review and blocked action.
- [ ] The register layout and condensed readiness are done, with holds and overdue checks kept in view. Trace supplier to affected split trays, issued records and recipients and back again in under a minute. Preserve original passport values across renames. Distinguish issue, print attempt, attachment and dispatch. Check three-year retrieval and annual renewal with the operator.

<img src="../../images/mobile-review/concept-register.png" width="210" alt="Register with prominent records"> <img src="../../images/mobile-review/dispatch.png" width="210" alt="Example dispatch review">

### Buying, inputs, selling and bookkeeping

- [ ] One start-a-crop entry with packet, supplier line, cuttings and manual paths. Retain retrospective linking. Review uncertain invoice fields, duplicates and unsorted lines. Test stock empty versus filtered empty. Evaluate Stock with Seed, Pots and Consumables tabs. Keep original routes.
- [ ] Seed from A, pots from B and compost from C must remain independently traceable. Usage is optional. Skip creates no event, unknown amount prompts recount, estimates stay marked, exact counts reset balances. A late undo must respect the latest count. Never add the physical usage charge again when potting allowances cover it.
- [ ] Track payments and allocations with date, method, reference, reversal and retry protection. £30 against £120 leaves £90 even on retry. Reconcile till summaries with trade receipts and tray sales. A £50 till including £20 from a tray stays £50. Separate cancellation, price-only credits, physical returns, write-offs and refunds. Keep posted values stable across rate changes. Agree tax basis with the accountant.
- [ ] Batch recovery is receipts less costs so far. Unsold plants, missing costs or unpriced sales must be explicit. Preserve unknown versus free. Verify one £10 packet split into thirds sums to £10 including the remaining stock, and 40 pots at 12p add £4.80 once. Round at the document boundary. Retain deterministic spare-penny allocation. Cross-check API, UI, CSV and Ask.
- [ ] Benchmark 1, 3 and 10 seasons. Money currently loads complete histories. Measure queries, payload, memory and p95 before optimising. Aggregate in PostgreSQL without changing per-document rounding. Compare cached and rebuilt totals after credits and backdated corrections. Measure phone start-up and scanning before splitting bundles or throttling decoding.

### Printing, permissions and coverage

- [ ] Printer profiles need language, actual dpi, printable width, loaded roll, gaps or marks, orientation and offsets. TSPL currently forces a 2 mm gap. Single and package passports share a printer selector despite different default media. Route by actual rendered job. Distinguish raw TCP from IPP and LPR. Use PDF for OS-managed printers. Preserve server destination restrictions.
- [x] Keep each [ZPL graphic field](https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-gf.html) within 99,999 bytes. A single 100 × 150 mm package page at 300 dpi used to send 262,256 bytes in one field. The regression checks every rendered row, band offset and copy count at 203, 300 and 600 dpi. All 43 print and consignment tests passed. This verifies the command stream only.
- [ ] Qualify Ethernet Zebra GX430t 300 dpi and thermal-transfer ZD421 variants with ZPL, then Ethernet TSC TTP-247 203 dpi with TSPL. Test 50 × 25 and 100 × 150 mm, plus A4 sheets. Log model, firmware, ribbon and media. Print 50 labels per setup, scan first, middle and last after handling and watering. Exercise jams, roll changes, network loss and reprint. Never promise untested rigid or loop tags.
- [ ] Keep owner-only settings and finances separate from staff, station and API permissions. Test immediate revocation and unsent work. Guide setup by feature. Show last backup separately from last verified restore. Rehearse restoring records and photos in isolation. Check AI consent and source links, especially external invoice or photo processing.
- [ ] Verify 320, 390, 768 and 1440 CSS pixels, large text, focus, fixed navigation and real phone keyboards. Aim at 44 CSS pixels for frequent actions. Check errors and successful saves with a screen reader. Retain a tap equivalent to dragging.

<img src="../../images/mobile-review/money.png" width="210" alt="Payment example with fixed balances"> <img src="../../images/mobile-review/printing.png" width="210" alt="Large package routed to PDF">

## Baseline evidence and references

The local walkthrough used demo records, 44 views at four widths. Recent started at y = 1892, the first timeline at 1128 and register print at 4064 on a 390 × 844 owner view. Recheck after design changes. The sample app survived an offline loss, reload and reconnect with the correct final count. A separate calculation probe matched 10,000 positive invoice drafts across 0%, 5% and 20% VAT. Six sample designs at three resolutions produced ZPL and TSPL command streams. Six digital tray and place QR images decoded. These observations do not establish physical printer support or statutory compliance.

On macOS the certificate test using EphemeralKeySet failed in the baseline. The [Ubuntu run](https://github.com/Jellman86/hortiplanner/actions/runs/50614845008/job/156179190431) passed. Keep this separate from new failures.

Consult [GOV.UK plant passports](https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain), [Defra questions](https://planthealthportal.defra.gov.uk/plant-passports/plant-passport-question-and-answer), [HMRC VAT records](https://www.gov.uk/guidance/record-keeping-for-vat-notice-70021), [cash accounting](https://www.gov.uk/vat-cash-accounting-scheme), [WCAG targets](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [offline UX](https://web.dev/articles/offline-ux-design-guidelines). The product scope reviewed is England and Wales.
