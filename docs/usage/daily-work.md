# Daily work and production

Hortiplanner is designed so everyday bench work builds your stock list, survival figures, and traceability history automatically. Every event is append-only: mistakes are corrected by undoing or recording a correction rather than silently overwriting history.

## Starting a batch

Open **New batch** (from the top bar on desktop, the bottom bar on a phone, or the **Start a new batch** button on **Record work** and **Production**):

1. **Choose the plant** (or add a new one with plant lookup across your nursery list, cached species, iNaturalist, GBIF, and Wikipedia). If you are sowing from held packets, choose an item from **Seed stock** to draw down what remains and share its cost automatically.
2. **Choose how it started:** seed, bought-in plants, or cuttings (linked to a numbered mother plant in **Mother plants** when tracked).
3. **Enter how much went in:**
   - For seed, you can enter an exact count, an approximate ("about") count, a weight in grams, a whole, half, or part packet, or "don't know". Anything other than an exact count starts the tray as **not counted yet** so you never have to invent a number.
   - If the optional AI assistant is configured, you can photograph a seed packet to prefill the plant, sow-by date, quantity, and price.
4. **Choose the date, source, and place:** today is filled in by default, or pick an earlier day when writing up work later. Bought-in plants require a supplier for UK Plant Passport traceability.
5. **Check and start:** review every answer on one page, save the batch, and print its container label.

## Recording daily work

**Record work** is the home screen for phones, bench tablets, and desktop browsers.

- **Scan or find a tray:** scan a printed label barcode or QR code with a handheld scanner or phone camera. If a tray has no label yet, use **No label? Find a tray** to search by plant name, place, or code (this also works offline from the device's cached list).
- **One-press repeats and undo:** recent actions appear with **Do it again** (for sowing or potting another tray with the same details) and **Undo** (to reverse the last action, including germination with a count).
- **Writing up earlier work:** change **Recording for** on a tray to an earlier day; subsequent actions on that tray use that date until you switch back to today or half an hour passes.
- **Offline queues:** if signal drops in a polytunnel, recorded work waits in a per-person queue on the device and syncs automatically when the connection returns.

## Working on a tray

Opening any tray shows five tabs:

- **Overview:** what is in the tray, its stage and location, **Likely next step**, and recent activity. On desktop screens these sit side by side; on phones, secondary actions collapse under **More actions** so the main next step stays within easy thumb reach.
- **About this plant:** growing notes, species facts, photos, and family tree links.
- **Edit batch:** a 3-step guided wizard (**Batch details**, **Start date and count**, and **Supplier, lot and origin**) with a before-and-after review screen before saving corrections. Start kind, start date, and starting count can be changed only while no plant observations (such as germination, losses, treatments, or counts) have been recorded; after that, use **Count** to adjust numbers.
- **Costs and takings** *(owner only)*: seed or plant share, pot allowances, extra costs, per-plant cost, and sales from this batch.
- **History:** full chronological log of every event, who recorded it, and any undone actions.

![Tabbed tray Overview screen on desktop showing tray contents, recent activity, Likely next step, Grow and move, and Care and records](../images/tray-desktop-light.png)

| Phone tray view with collapsible More actions | 3-step Edit batch mobile wizard |
| --- | --- |
| <img src="../images/tray-phone-light.png" width="260" alt="Phone tray screen showing Likely next step buttons above the collapsible More actions toggle"> | <img src="../images/edit-batch-phone-light.png" width="260" alt="Phone Edit batch step 1 of 3 wizard showing progress bar and core batch details"> |

### Common tray actions

- **Germinated:** enter an exact count, a rough guess (marked as "about" so many), or **Not sure yet**. For seed sown by weight, Hortiplanner can suggest an estimate based on earlier batches of the same plant.
- **Prick out / Pot on:** choose how many plants move to the new pot size and place, and print labels for the new container. Partial moves create a new container under the same batch lineage.
- **Move:** scan or pick the destination place (or scan the tray then scan the place's QR label).
- **Count:** record an actual stock count on a tray.
- **Lost:** record how many were lost (or **All of them** to close the tray) and why (failed to germinate, damping off, pest, disease, frost, or other).
- **Treat / Note / Plant health:** log treatments, notes, batch photos, or plant health examinations.
- **Sell:** record a direct tray sale, or invoice trade customers under **Selling** > **Invoices**.

## Production overview and bulk actions

Under **Production**, trays are grouped by stage with live totals (including uncounted trays shown beside counted plants, for example `40 + 2 uncounted`).

- Filter by stage, place, or search term.
- Select multiple trays to run bulk actions in one go: **Germinated**, **Move**, **Treat**, **Mark ready**, or print **A4 label sheets**.

![Production overview screen showing stage filter pills with plant counts, place and supplier filters, and the tray table](../images/production-desktop-light.png)

## Places, climate, and repeating jobs

- **Places:** build any nested layout (site, greenhouse, polytunnel, bench, bay, standing bed, cold frame, sales area). Each place gets a short code (such as `P0001`) for QR labels, optional photos, and an optional outline drawn on a map or on your own uploaded nursery photo.
- **Climate:** view hourly and daily temperature and humidity charts fed by greenhouse sensors.
- **Jobs:** set up repeating nursery tasks (watering checks, feed schedules, inspections). Due jobs appear on **Record work**, and overdue alerts appear under the top-bar bell.
