# Printing, costing, selling, and backups

## Printing labels, bench cards, and place signs

Hortiplanner generates crisp PDFs via the bundled Typst engine and can also send labels directly to network thermal printers.

- **Individual PDFs:** print pot stickers (such as 51 × 34 mm or 50 × 25 mm), stick-in soil tags (such as 98 × 25 mm), 100 × 150 mm bench cards, and place signs straight from a tray, plant, or place screen.
- **A4 sticker sheets:** on **Record work**, press **Print labels on A4**, choose trays, places or plants, and print a sheet of labels on an ordinary office printer.
- **Network thermal printers and label stock rolls (ZPL and TSPL):** open **Settings** > **Printers** to run the 3-step printer setup wizard (with presets for Zebra ZT230, Zebra desktop, TSC, Citizen, and Raspberry Pi `p910nd` USB bridges), test TCP connectivity without wasting a label (**Check connection**), add your physical rolls to **Label stock rolls** (including presets for Bluepoint 98 × 25 mm stick-in soil tags with a 25 mm tip safe zone and 51 × 34 mm waterproof pot stickers), and drag label kinds or stock rolls straight onto printer cards (with full tap and dropdown controls on phones and keyboards). Single **Plant passports** and larger **Package passports** route separately.
- **Calibration, alignment and stock-aware Test bench:** each printer card offers a stock-aware **Test bench** tailored to the currently loaded stock roll: **Live status and connection** (0 labels; queries Zebra ZPL `~HI` / `~HS` for model, firmware, DPI, ribbon, media, printhead latch and pause state, and auto-detects DPI during setup), **Calibrate sensors** (sending ZPL `~JC` with your media settings, or TSPL `GAPDETECT` / `BLINEDETECT`), **Alignment ruler** with live ±0.5 mm X/Y nudge buttons plus a **Darkness sweep (5 labels)** with rub-test bars and QR codes to pick the sharpest resin heat setting in one go, real sample prints (**Plant label**, **Tray label with scannable QR**, **Plant passport**, **Bench card**, **Place label**) ranked for the loaded roll, and **Remote printer controls** (**Resume / unpause** `~PS`, **Clear print queue** `~JA`, **Save settings to printer** `^JUS`, and **Print Zebra config** `~WC` / TSPL `SELFTEST`). Print buttons show the loaded roll and warn before printing if the loaded roll size does not match the label being printed.
- **Interactive visual label studio:** under **Settings** > **Labels**, link any label kind to a saved stock roll and drag fields directly inside a scaled visual representation of the physical label stock (shaped as a pointed stick-in soil tag with a one-tap **Flip tip side** button, a pot sticker, or a bench card), toggle fields on or off, inspect the live monochrome Typst preview alongside it, and save-and-test straight to your network printer. **Plant passports** and **Package passports** stay locked to the statutory APHA layout so Parts A to E remain compliant.

If a package passport needs several pages, **Open the PDF instead** and print every page for that package. Hortiplanner checks the page count before sending a direct print job. For a reprint, use the original issued passport. Check the physical label before attaching it.

## Batch costing and Costs to fill in

While **Costs** is enabled under **Settings** > **Features**, Hortiplanner tracks what each batch costs to grow:

- **Material cost:** drawn automatically from a linked purchase line, from **Seed stock** (allocated proportionally when sowing part of a packet), or entered directly on **Start a batch** (with an option for "It cost nothing"). Unlinked seed or bought-in batches (including trays that have already germinated or been potted on) can also be connected retrospectively using **Link to seed stock or invoice** on **Costs and takings**, **Edit batch**, or **Costs to fill in**.
- **Potting allowances:** configure standard per-pot costs (pot, compost, and label) under **Seed store** > **Pot sizes**. Hortiplanner applies them automatically when plants are potted on. Recording supplies used updates stock and the batch history without adding another charge. Use the **Money** and **Figures** tabs to switch between spending and batch costs.
- **Extra costs:** record additional batch costs from the tray's **Costs and takings** tab. Cost entries are append-only corrections keeping both ex-VAT and inc-VAT figures and the VAT rate applied.
- **Costs to fill in:** reached from the top-bar bell or **Money and figures** > **Figures**, this list highlights active batches that are still missing a starting cost, and offers **Link to seed stock or invoice** beside direct cost entry for unlinked seed or bought-in batches.

## Selling, invoices, and till totals

- **Customers:** manage trade and repeat buyers under **Selling** > **Customers**, with UK GDPR contact erasure when a customer asks for personal details to be removed while keeping financial and passport history intact.
- **Invoices and credit notes:** raise trade invoices under **Selling** > **Invoices**. Sales are reversed only through credit notes so stock counts and invoiced quantities always agree. A line can take plants from a tray: the list shows each tray's label, pot size, how many are there and where it is, so you can pick the size you're selling. Selling straight from a tray with **Sold** needs the tray counted first, and offers **Count this tray** if it isn't. Cancelling an invoice shows the number of the credit note that cancels it, with **Open the credit note** to print it, and puts any plants it took back in their trays. If the nursery's name, its address or (once registered for VAT) its VAT number isn't filled in, **New invoice** says so and offers **Go to Nursery details**, because an issued invoice can't be changed. What you've written is kept for when you come back to **Invoices**. If the signal drops while you're issuing an invoice, press **Issue invoice** again: it won't be issued twice.
- **Daily till totals:** record cash, card, and retail takings under **Money and figures** > **Money**, such as the total from your card reader's daily summary. Till totals are immutable once saved; fix mistakes by voiding and re-entering.

## Money and Figures

Under **Money and figures** (owner only):

- **Money** shows sales and purchases by document date. Trade invoices and credit notes count when issued, purchases count on their purchase date and till totals count on the day taken. Payments can fall in different months. The period and VAT choices leave current unpaid balances at their full amounts including VAT. Compare activity across **Last 12 months**, **This calendar year**, or **All time**, with a **VAT mode** switch (**Excluding VAT** or **Including VAT**, defaulting to match whether the nursery is VAT registered), a chart showing the running difference, its low point and first recovery to zero or above, a **Spending mix** breakdown (**Compost, pots and sundries**, **Seeds**, **Bought-in plants**), unpaid supplier bills and unpaid customer invoice counts and totals, recent daily till takings, and CSV export. Invoice lines marked **Not for the nursery** are left out of spending and the spending mix unless **Count spending on items that aren't for the nursery** is ticked under **Settings** > **Nursery details**, and Money says how much was left out; what's still owed to suppliers is always the full invoice. The CSV has a **For the nursery** column marking each spending row **Yes** or **No**. A till total doesn't say how much VAT is in it, so once the nursery is registered for VAT, **Excluding VAT** still shows takings as entered and the CSV leaves their net and VAT columns empty for your accountant to work out.
- **Figures:** breaks down per-plant and per-batch takings, growing costs, profit, germination performance, survival, and the cost of lost plants, with charts and CSV export.
- **Optional Ask Hortiplanner finance access:** when the owner opts in under **Settings** > **AI assistant**, **Ask about finances** inside **Money** and **Ask about figures** inside **Figures** can query sales and purchases, spending mix, unpaid bills and invoices, purchases, and batch costing. This opt-in access stays strictly owner-only and is never available to staff or bench stations.

![Figures screen showing takings, growing costs, lost-plant cost, Costs to fill in link, and per-plant breakdown table](../images/figures-desktop-light.png)

## Data import, export, and backups

Open **Settings** > **Data and backups** (owner only):

- **CSV import:** bring existing lists of plants, suppliers, or customers in from spreadsheets.
- **CSV export:** download your nursery records as plain CSV files at any time.
- **Database backups:** schedule automated `pg_dump` backups of PostgreSQL outside the container and test restoring them periodically. See [Getting started](../setup/getting-started.md) for deployment backup guidance.
