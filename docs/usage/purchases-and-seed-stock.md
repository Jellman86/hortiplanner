# Purchases, invoices, and seed stock

Hortiplanner links supplier buying straight to **Seed stock**, batch costing, and received UK Plant Passports so you only enter an invoice once.

## Managing suppliers

Open **Buying** > **Suppliers** to keep your supplier list up to date.

- Choose **Add a supplier** to run the 4-step wizard: name and logo, contact details and address, registration numbers (including UK Plant Passport registration and seed marketing numbers), and what they supply plus notes.
- Each supplier has its own detail page showing their logo, registration numbers, total spend, and purchase history.
- Staff recording work can fill in missing supplier registration numbers from **New batch** or **Edit batch**, while supplier contact details stay owner-only.

## Recording a purchase

Open **Buying** > **Purchases** and choose **Add a purchase**. The 3-step wizard keeps phone and desktop entry clear:

1. **Supplier and invoice:** pick the supplier, purchase date, invoice reference, and optional payment status. If you have the supplier's PDF or a photo of the invoice, choose **Fill in from an invoice** here.
2. **Items:** add each line and mark it as **Seed**, **Plants**, or **Sundries** (compost, pots, labels, carriage). Enter quantity, net cost before VAT, and VAT band (**Standard**, **Reduced**, or **None**). VAT is calculated using the UK rates in force on the purchase date, and any figure you type by hand is preserved.
3. **Totals and VAT:** check the net total, VAT by rate, and grand total against the supplier invoice before saving.

![Purchases list showing unpaid balance, supplier badges, Not paid and Has seed filters, and purchase totals](../images/purchases-desktop-light.png)

### Reading supplier invoices automatically

When you upload a supplier invoice (up to 10 MB; up to 10 pages for PDFs):

- **Digital PDFs** are read directly inside the Hortiplanner application container.
- **Scanned PDFs and JPEG, PNG, or WebP photos** are sent only to your local `hortiplanner-ocr` sidecar container (configured via `InvoiceOcr__Url`). Files stay in memory and are never sent outside your stack.
- **Mixed PDFs** read text from digital pages and OCR scanned pages. If the OCR sidecar is offline, digital pages are still extracted and Hortiplanner warns you which scanned pages need manual entry.
- Whole-invoice discounts and loyalty points are allocated proportionally across goods lines so line totals match what you paid. Carriage and delivery charges become **Sundries** lines.
- You always review every field before saving. To test the reader without saving, choose **Clear the form** in the notice card.

### Viewing and editing a saved purchase

Opening any purchase opens tabbed **Purchase details**:

- **Overview:** supplier details, paid status, line items with VAT, linked batches, and actions (mark paid, edit, or void).
- **Invoice:** view saved PDF receipts or receipt photos beside the purchase record, or attach another receipt.
- **New seed** *(shown when the purchase has seed lines)*: review the seed stock entries created from this purchase and add packet details (such as seeds per packet, sow-by date, storage place, or UK seed plant passport details) or sow straight from a line.

![Tabbed Purchase details screen showing Overview and Invoice tabs, line items with Start a batch, and payment and edit controls](../images/purchase-detail-desktop-light.png)

Editing a saved purchase safely voids the old record and saves a corrected replacement in its place, keeping the paid date, attached receipts, and batch links intact. Once a batch has been started from a line, that line cannot be removed or changed to sundries, and the supplier and date stay fixed.

## Tracking seed stock before sowing

Open **Production** > **Seed stock** to see packets, seeds, and grams held in storage before they are sown.

### How seed stock gets created

- **From purchases:** saving a purchase with **Seed** lines automatically creates matching **Seed stock** entries (marked under **Needs checking** if optional packet details such as sow-by date or seeds per packet are still blank).
- **By hand:** choose **Add seed stock** to run the 3-step wizard:
  1. **What seed is this:** plant or description, unit (**Packets**, **Seeds**, or **Grams**), and starting amount. Once step 1 is filled in, you can choose **Skip details and save** or continue.
  2. **Storage and packet details:** supplier, lot or reference, seeds per packet (when tracked in packets), and storage place.
  3. **Origin, sow-by and cost:** country of origin, sow-by month, UK Plant Passport details where required (for example pepper, chilli, and tomato seed), and purchase cost.

### Balances, drawdown, and cost sharing

- Filter the list by **In stock**, **Needs checking**, or **Finished**.
- When you start a batch from **Seed stock**, Hortiplanner draws down the amount sown (whole packets, half or part packets, exact seed counts, or grams) and allocates a proportional share of the seed cost to the new batch.
- Remaining balances are derived from the starting quantity, sowing events, and any manual adjustments. Purchase costs stay hidden from staff and bench sessions.

![Seed stock ledger showing search, In stock / Needs checking / Finished filters, remaining packet and gram balances, and Sow from this actions](../images/seed-stock-desktop-light.png)
