# Daily work and production

Hortiplanner is designed so everyday bench work builds your stock list, survival figures, and traceability history automatically. Every event is append-only: mistakes are corrected by undoing or recording a correction rather than silently overwriting history.

## Starting a batch

Open **New batch** (from the top bar on desktop, the bottom bar on a phone, or one of the **Start something new** launchers on **Record work**). Step 1 lets you pick a batch origin right away (**Sow from Seed store**, **From a supplier invoice** for owners when Purchases is enabled, **Take cuttings**, or starting from a plant directly). Choosing a **Seed store** packet or a **Plants** purchase line pre-fills the supplier, lot or purchase date, cost link, and country of origin and helps you match or pick the plant automatically; **Seed** invoice lines load straight into **Seed stock** drawdown. A 6-step numbered wizard then guides you through each choice, with clickable completed steps if you want to go back:

1. **Find the plant:** choose a plant from your nursery list (or add a new one with smart plant lookup across your nursery list, cached species, iNaturalist, GBIF, and Wikipedia). Specific species and varieties appear ahead of broad genus-only groups, genus-only search cards are labelled clearly, multi-word packet names fall back automatically to shorter terms, and picking a genus saves `Genus sp.` cleanly so Part A of UK Plant Passports stays valid while allowing a later species upgrade on the plant card. When adding a new plant from seed stock or sowing pickers, you can confirm and edit separate common name, variety, botanical name, and category before saving. If you are sowing from held packets, pick an entry from **Seed store** to draw down what remains and share its cost automatically. If the optional AI assistant is configured, you can photograph a seed packet to prefill the plant, sow-by date, quantity, and price.
2. **How many?:** choose how it started (seed, bought-in plants, or cuttings) and enter how much went in. For seed, you can enter an exact count, an approximate ("about") count, a weight in grams, one or more whole packets, a half or part packet, or "don't know". Anything other than an exact count starts the tray as **not counted yet** so you never have to invent a number. That original sowing amount stays visible in tray history, tray cards (`Originally sown:`), and crop timelines even after germination counts or pricking out, and you can adjust an uncounted sowing's quantity or seed stock usage post hoc via **Edit sowing** on the crop's **Production** timeline.
3. **Where from?:** confirm the date (today is filled in by default, or pick an earlier day when writing up work later), supplier, lot or reference, sow-by date, mother plant (for cuttings), optional cost, and country of origin. Bought-in plants require a supplier for UK Plant Passport traceability.
4. **Photos:** attach optional photos of the seed packet, label, packaging, or the plant itself.
5. **Where is it going?:** choose the container type, pot size, and place.
6. **Check and start:** review every answer on one page, save the batch, and print its container label.

## Recording daily work

**Record work** is the home screen for phones, bench tablets, and desktop browsers. Across desktop and phones (hidden on bench stations), an interactive **Lifecycle Bench** strip tracks active crops across **Buying** (owner only), **Seed store**, **Growing**, and **Ready** and jumps straight to each filtered view, while quick launchers sit under **Start something new** (**Sow from Seed store**, owner-only **Start from a supplier invoice**, **Take cuttings**, **Log a supplier invoice**, and **Start a new batch**).

- **Needs a look bell (`Alerts` and `Missing details`):** tap the bell on **Record work** or in the top bar to switch between **Alerts** (reminders grouped into **Needs attention** and **Housekeeping** on uniform cards with category icons, item counts, and task-specific actions, covering overdue jobs, plant health holds, missing APHA registration or crop health checks, authorisation renewals, missing receipts/passports, sow-by dates, batch provenance gaps, missing botanical names, unchecked Xylella hosts, and sown packet checks) and **Missing details**, an inline queue showing unconfirmed seed packet balances (`Check packet`, with single-tap presets and bulk confirmation for finished single packets), sown seed packets not yet matched to a plant, missing regulated-seed plant passports, trays uncounted after germination, batches with provenance gaps, missing batch costs, growing plants missing full botanical names (with one-tap **Auto-fill botanical names**, seed-description suggestions, and inline species matching), and unchecked Xylella host checks (highlighting GB high-risk host genera/species and offering two-tap bulk confirmation for non-high-risk plants). Selecting any category filter shows an expandable plain-English guide explaining why that check matters and how to clear it (with offline symptom photos, vector notes, APHA reporting instructions, and official GOV.UK, Defra, and Wikipedia links under **Xylella checks**). Alerts link straight to the filtered **Missing details** category where each item resolves inline, and staff and bench views keep costs, invoices, and owner-only compliance queues hidden. Unmatched packets still sitting unsown in **Seed store** do not trigger bell alerts or Missing details items until they are sown (unless they require a received plant passport or are near their sow-by date). Every item can be resolved inline without leaving the queue.

- **Scan or find a tray:** scan a printed label barcode or QR code with a handheld scanner or phone camera. If a tray has no label yet, use **No label? Find a tray** to search by plant name, place, or code (this also works offline from the device's cached list).
- **One-press repeats and undo:** recent actions appear with **Do it again** (for sowing or potting another tray with the same details) and **Undo** (to reverse the last action, including germination with a count).
- **Writing up earlier work:** change **Recording for** on a tray to an earlier day; subsequent actions on that tray use that date until you switch back to today or half an hour passes.
- **Offline queues:** if signal drops in a polytunnel, recorded work waits in a per-person queue on the device and syncs automatically when the connection returns.

## Working on a tray

Opening any tray shows five tabs:

- **Overview:** what is in the tray, its stage and location, **Likely next step**, and recent activity. On desktop screens these sit side by side; on phones, secondary actions collapse under **More actions** so the main next step stays within easy thumb reach.
- **About this plant:** growing notes, species facts, photos, and family tree links.
- **Edit batch:** a 4-step guided wizard (**Core batch details**, **Starting date and count**, **Supplier, lot and origin**, and **Check changes**) with a before-and-after review screen before saving corrections. Start kind, start date, and starting count can be changed only while no plant observations (such as germination, losses, treatments, or counts) have been recorded; after that, use **Count** to adjust numbers, while a batch linked to **Seed store** lets you update **Used from Seed store** (even after germination) so remaining seed balances stay accurate. From step 3 of **Edit batch** (as well as from **Costs and takings** or **Costs to fill in**), unlinked trays can also be connected retrospectively to seed stock or a purchase invoice using **Link to seed stock or invoice**.
- **Costs and takings** *(owner only)*: seed or plant share, pot allowances, extra costs, per-plant cost, sales from this batch, and **Link to seed stock or invoice** when the batch has not yet been linked to a source.
- **History:** full chronological log of every event, who recorded it, and any undone actions.

![Tabbed tray Overview screen on desktop showing tray contents, recent activity, Likely next step, Grow and move, and Care and records](../images/tray-desktop-light.png)

| Phone tray view with collapsible More actions | Edit batch mobile wizard |
| --- | --- |
| <img src="../images/tray-phone-light.png" width="260" alt="Phone tray screen showing Likely next step buttons above the collapsible More actions toggle"> | <img src="../images/edit-batch-phone-light.png" width="260" alt="Phone Edit batch wizard showing step progress and core batch details"> |

### Linking existing batches to seed stock or a purchase

If a tray was sown or potted before its seed stock or supplier invoice was entered in Hortiplanner, you can connect it retrospectively without starting a new batch. Even trays that have already germinated or been potted on can be linked:

1. Open **Link to seed stock or invoice** from step 3 of **Edit batch**, from the tray's **Costs and takings** tab (owner only), or from **Costs to fill in** (owner only).
2. Follow the 4-step **Link batch** wizard (**Choose source**, **Pick stock or invoice**, **Amount and details**, and **Check and link**):
   - **Seed stock** *(owner or staff, for seed batches)*: pick the matching seed stock entry. Hortiplanner automatically works out how much seed was used from the batch's recorded sowing details whenever unambiguous (and pre-fills it for you to adjust or clear with **Not sure** if unsure).
   - **Purchase invoice line** *(owner only, for bought-in plants or older seed lines not held in **Seed store**)*: pick the supplier purchase line. If the batch already has a different supplier recorded, you must explicitly tick the box to replace the supplier before linking.
3. Choose whether to fill in any blank supplier, lot/reference, or sow-by details on the batch from the linked source, review the summary, and press **Link this batch**. Every link updates costing, stock balances where an amount was entered, and the batch's correction history. Cuttings batches come from a mother plant and cannot be linked to seed stock or a purchase.

### Common tray actions

- **Germinated:** enter an exact count, a rough guess (marked as "about" so many), or **Not sure yet**. For seed sown by weight, Hortiplanner can suggest an estimate based on earlier batches of the same plant.
- **Prick out / Pot on:** choose how many plants move to the new pot size and place, and print labels for the new container. Partial moves create a new container under the same batch lineage. When transferring from an uncounted or roughly estimated tray, count what you moved and choose **None left**, **Leave uncounted** (leaving the remaining tray uncounted until counted later), or **Roughly how many** (recording the remaining seedlings as a rough estimate).
- **Move:** scan or pick the destination place (or scan the tray then scan the place's QR label).
- **Count:** record an actual stock count on a tray.
- **Lost:** record how many were lost (or **All of them** to close the tray) and why (failed to germinate, damping off, pest, disease, frost, or other).
- **Treat / Note / Plant health:** log treatments, notes, batch photos, or plant health examinations.
- **Sell:** record a direct tray sale, or invoice trade customers under **Selling** > **Invoices**.

## Production lifecycles, trays, and bulk actions

Open **Production** in the sidebar (or bottom bar on a phone) to follow every crop as a unified plant lifecycle from supplier invoice or seed packet through sowing, germination, growing, selling, and UK Plant Passports.

- **Plant lifecycles and timelines:** search by plant, variety, batch code, tray label, supplier, or reference, filter by stage (**Seed store**, **Sown**, **Germinated**, **Growing**, **Ready**, **Sold**) or **Provenance gaps**, and include finished crops when looking back. Even when an invoice or seed lot was logged after sowing, acquisition steps stay ordered before sowing and germination on the timeline. Multi-packet seed lots track packet progression (`Packet 1 of 3`, running remaining stock after each sowing and adjustment), unmeasured sowings flag directly on their sowing card for balance confirmation or sowing edits, and every event renders clear medallion icons alongside treatment, health check, loss reason, note text, invoice receipt links (owner only), inline **Undo**, full seed-stock editing, **Adjust stock**, and faded place photos and mini-map previews for photographed or mapped nursery locations. Opening any crop shows its milestone pathway, timeline of office and growing steps, inline fixes for missing details (including **Own or leftover seed** and **Record received seed passport**), and **Open APHA trace** (owner only). Live non-regulated crops with complete provenance, binomial botanical name, GB origin, operator registration, active count, and no plant health holds automatically report `passportReady` in line with UK Plant Passport drafting rules; regulated seed crops still require a held received passport first.
- **New plant lifecycle:** choose **New plant lifecycle** to run the 4-step wizard that lets you upload a supplier invoice (with local OCR or **Upload & read with AI**), add seed stock, or start a growing batch in one flow.
- **Nursery pathway and plain-English help:** key pages across **Production**, **Seed store**, and **Buying** display the four-stage nursery flow (**Upload invoice** -> **Check seed stock** -> **Sow and grow** -> **Sell and passport**) alongside plain-English help tooltips explaining terms like provenance gaps, Xylella host checks, and germination rates.
- **Trays & bulk work:** switch to **Trays & bulk work** at the top of **Production** to see active trays grouped by stage with live totals (including uncounted trays shown beside counted plants, for example `40 + 2 uncounted`), filter by stage, place, or supplier, and select multiple trays to run bulk actions in one go (**Germinated**, **Move**, **Treat**, **Mark ready**, or print **A4 label sheets**).

![Production overview screen showing stage filter pills with plant counts, place and supplier filters, and the tray table](../images/production-desktop-light.png)

## Places, climate, and repeating jobs

- **Places:** build any nested layout (site, greenhouse, polytunnel, bench, bay, standing bed, cold frame, sales area). Each place gets a short code (such as `P0001`) for QR labels, optional photos, and an optional outline drawn on a map or on your own uploaded nursery photo.
- **Climate:** view hourly and daily temperature and humidity charts fed by greenhouse sensors.
- **Jobs:** set up repeating nursery tasks (watering checks, feed schedules, inspections). Due jobs appear on **Record work**, and overdue alerts appear under the top-bar bell.
