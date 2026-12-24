# Printing, costing, selling, and backups

## Printing labels, bench cards, and place signs

Hortiplanner generates crisp PDFs via the bundled Typst engine and can also send labels directly to network thermal printers.

- **Individual PDFs:** print pot stickers (such as 51 × 34 mm or 50 × 25 mm), stick-in soil tags (such as 98 × 25 mm), 100 × 150 mm bench cards, and place signs straight from a tray, plant, or place screen.
- **A4 sticker sheets:** on **Record work**, press **Print labels on A4**, choose trays, places or plants, and print a sheet of labels on an ordinary office printer.
- **Checking the roll before you print:** print buttons show the loaded roll and warn you if its size does not match the label.

If a package passport needs several pages, **Open the PDF instead** and print every page for that package. Hortiplanner checks the page count before sending a direct print job. For a reprint, use the original issued passport. Check the physical label before attaching it.

## Setting up printers and label rolls

These pages are in **Settings**, for the owner.

- **Setting up a network printer (ZPL and TSPL):** open **Settings** > **Printers** and press **Set up a printer**. Three steps ask for the printer's model, its address on your network, and the roll and kinds of label it prints. There are presets for the Zebra ZT230, Zebra desktop, TSC and Citizen printers, and for Raspberry Pi `p910nd` USB bridges. The connection is checked without printing a label, and a Zebra printer that answers also tells Hortiplanner its model and dots an inch. The last step lists what to do on the first day.
- **Which printer prints each label:** **Printers** has a table with a row for each kind of label and a tick box for each printer. A kind with no ticks opens as a PDF. Single **Plant passports** and larger **Package passports** have their own rows, so each can go to a different printer.
- **Label rolls:** open **Settings** > **Label rolls** to save the rolls you buy. **Add a roll** offers common sizes to start from, such as Bluepoint 98 × 25 mm stick-in soil tags with a 25 mm tip left blank, and 51 × 34 mm waterproof pot stickers. Each roll says which printer it is loaded in. To change the roll in a printer, open **Printers** and press **Adjust and test** beside it.

## Adjusting and testing a printer

Each printer has its own **Adjust and test** page. Open **Settings** > **Printers** and press **Adjust and test** beside the printer. Work down the page after setting up a printer or changing its roll:

1. **Is it ready?** Check the printer without using a label. A Zebra printer reports its model, firmware, dots an inch, and whether it is out of labels or ribbon, open or paused. If it is paused, press **Resume printing**.
2. **Roll:** choose the roll that is loaded, then press **Calibrate sensors** so the printer finds the gap or black mark between labels.
3. **Line it up:** print the alignment ruler, then move the print 0.5 mm at a time or type the exact distances. You can turn the print here too.
4. **Darkness and speed:** press **Lighter** or **Darker**, or print a darkness sweep of five labels, rub them and scan their QR codes, then save the best one with one press. Leave **Save this darkness for this roll** ticked to keep the darkness and speed with the roll, so they come back whenever that roll is loaded.
5. **Print a sample:** choose a kind of label and press **Print sample**. The sample is drawn to fit the loaded roll.

**More printer controls** holds the print method, media sensor and gap, along with clearing the print queue, saving to the printer's memory, printing its configuration and removing the printer.

## Designing your labels

Under **Settings** > **Labels**, link any label kind to a saved stock roll and drag fields directly inside a scaled visual representation of the physical label stock (shaped as a pointed stick-in soil tag with a one-tap **Flip tip side** button, a pot sticker, or a bench card), toggle fields on or off, switch between arranging the fields and seeing the label exactly as it prints, and save and test straight on your network printer. When a kind of label follows a saved roll, its size comes from that roll. **Margins** stays folded away with a line saying which edges are left blank. **Plant passports** and **Package passports** stay locked to the statutory APHA layout so Parts A to E remain compliant.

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
