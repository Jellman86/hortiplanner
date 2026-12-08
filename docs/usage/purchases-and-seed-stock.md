# Purchases, invoices, and seed stock

Hortiplanner links supplier buying straight to **Seed stock**, batch costing, and received UK Plant Passports so you only enter an invoice once. Both **Purchases** and **Seed stock** show the four-stage nursery pathway at the top (**Upload invoice** -> **Check seed stock** -> **Sow and grow** -> **Sell and passport**) so anyone can move between buying and held seed with one press.

## Managing suppliers

Open **Buying** > **Suppliers** to keep your supplier list up to date.

- Choose **Add a supplier** to run the 4-step wizard (**Name and logo**, **Contact details and address**, **Registrations**, and **What they supply and notes**). Numbered step chips track progress, show checkmarks on completed steps, and let you step back to earlier steps at any time.
- Each supplier has its own detail page showing their logo, registration numbers, total spend, and purchase history.
- Staff recording work can fill in missing supplier registration numbers from **New batch** or **Edit batch**, while supplier contact details stay owner-only.

## Recording a purchase

Open **Buying** > **Purchases** and choose **Add a purchase**. The guided wizard adapts to what you are buying (three steps for plants and sundries, or a four-step flow when seed lines are present) and uses numbered step chips across desktop and compact numbered pills on phones:

1. **Invoice and details:** pick the supplier, purchase date, and invoice reference. If you have the supplier's PDF or a photo of the invoice, choose **Fill in from an invoice** (or **Read an invoice with AI** when the optional AI assistant is configured) here.
2. **Items and costs:** add each line and mark it as **Seed**, **Plants**, or **Sundries** (compost, pots, labels, carriage). Enter quantity, cost before VAT, and VAT rate. For **Seed** lines, Hortiplanner automatically previews a clean **Seed store name** (stripping supplier SKU codes, e-commerce listing tags such as `300x`, `- Perennial - Flower`, `Packet`, or `Wholesale`, promotional notes such as `FREE OF CHARGE` or `LOWER GERM`, and inline `(PP ...)` plant passport blocks while keeping the raw invoice line verbatim), extracts structured suggestions for common name, variety, category, and UK VAT band, populates **Suggested matches** using common name, variety, and botanical hints, and lets you edit the **Seed store name**, choose **Match to plant**, or press **Create new plant** to add a new catalogue entry (with species lookup and automatic Xylella host checks) without leaving the purchase draft. VAT is calculated using the UK rates in force on the purchase date, and any figure you type by hand is preserved. Use **Mark all plants as seed** when a seed invoice was initially read as plants.
3. **Check and save:** check the cost before VAT, VAT by rate, and total with VAT against the supplier invoice before saving with **Save purchase**.
4. **Put new seed in stock** *(shown when the purchase includes seed lines)*: saving takes you straight to the **New seed** tab (**Check your new seed**) on **Purchase details**, where you can assign a shared storage place with **Apply to all**, link each seed line to a plant, press **Save seed details** (or **Skip for now**), or press **Sow now** (which saves any pending plant or storage edits first before starting a batch).

![Purchases list showing unpaid balance, supplier badges, Not paid and Has seed filters, and purchase totals](../images/purchases-desktop-light.png)

### Reading supplier invoices automatically

When you upload a supplier invoice (up to 10 MB; up to 10 pages for PDFs):

- **Phone photos (HEIC and other formats):** before uploading or reading, your browser converts iPhone HEIC/HEIF and other browser-decodable images (such as GIF, BMP, or TIFF) to JPEG, scaling very large photos down to 3,200 pixels on the longest edge so phone uploads work reliably alongside JPEG, PNG, and WebP files.
- **Digital PDFs** are read directly inside the Hortiplanner application container, handling forwarded email order confirmations, unheaded Shopify-style `Order summary` layouts, and typographic ligatures.
- **Scanned PDFs and photos** are sent only to your local `hortiplanner-ocr` sidecar container (configured via `InvoiceOcr__Url`). Files stay in memory and are never sent outside your stack.
- **Mixed PDFs** read text from digital pages and OCR scanned pages. If the OCR sidecar is offline, digital pages are still extracted and Hortiplanner warns you which scanned pages need manual entry.
- **Discounts and UK VAT:** whole-invoice discounts and loyalty points are allocated proportionally across goods lines so line totals match what you paid. Carriage and delivery charges become **Sundries** lines. For mixed UK seed orders where uniform VAT rates do not match the printed VAT total, Hortiplanner checks zero-rated edible vegetable and culinary herb seed alongside standard-rated ornamental flower seed, and converts VAT-inclusive order totals back to ex-VAT net figures so totals agree.
- **Clear error messages:** if a file is over 10 MB, an unsupported format, or the OCR sidecar is unreachable, Hortiplanner explains what happened and lets you enter the purchase by hand. You always review every field before saving. To test the reader without saving, choose **Clear the form** in the notice card.

### Optional AI invoice reading

If the owner has turned on **Ask Hortiplanner** under **Settings** > **Features** and configured an OpenRouter API key and model under **Settings** > **AI assistant**, opt-in AI buttons appear beside standard local reading:

- **Read an invoice with AI** on step 1 of **Add a purchase** or **Change this purchase**, and **Upload & read with AI** inside **Production** > **New plant lifecycle**.
- **Read with AI** on an already-uploaded file in **Purchase details** > **Invoice**.
- **Read saved invoice with AI** (or **Read receipt 1 with AI** when several receipts are attached) inside **Change this purchase**.
- **Try reading with AI instead** in the notice card after a standard local read.

If the chosen OpenRouter model cannot read images, AI reading is offered for PDFs only. Every AI button explains what happens: only that single invoice document is sent to your configured OpenRouter model with data collection denied (`data_collection: "deny"`), scanned PDFs use OpenRouter's Mistral OCR parser, and nothing is saved until you check the result. The extracted lines run through the exact same VAT, total reconciliation, and seed-matching checks as local reading. Spend is recorded against your **Ask Hortiplanner** usage and shares the hourly request limit.

### Viewing, editing, and re-reading a saved purchase

Opening any purchase opens tabbed **Purchase details**:

- **Overview:** supplier details, paid status, line items with VAT, linked batches or seed stock, and actions (**Mark paid** / **Mark as not paid**, **Change**, **Open supplier**, or **Void**).
- **Invoice:** view saved PDF receipts or receipt photos beside the purchase record, attach more files with **Add a receipt**, press **Read this invoice** (or **Read with AI**) to re-read an already-uploaded receipt into **Change this purchase**, download or open full screen, or press **Remove receipt** to hide a receipt uploaded by mistake while keeping the underlying database append-only.
- **New seed** *(shown when the purchase has seed lines)*: review the seed stock entries created from this purchase, set a shared storage place or plant links, save details, or choose **Sow now**.

![Tabbed Purchase details screen showing Overview and Invoice tabs, line items with Start a batch, and payment and edit controls](../images/purchase-detail-desktop-light.png)

Editing a saved purchase opens the 3-step **Change this purchase** wizard (**Supplier and details**, **Items and costs**, **Check and save**). Step 1 also offers **Read saved invoice** (or **Read saved invoice with AI**) to re-read an attached receipt directly into the form. Saving voids the old record and saves a corrected replacement in its place, keeping the paid date, attached receipts, and batch links intact. When a correction changes the packet quantity on a carried **Seed** line, Hortiplanner also updates the linked **Seed stock** starting packet count (even if sowings have already started) as long as the lot is still open, has no confirmed balance, and still matches the old invoice quantity; if the new quantity is lower than the packets already sown, the correction is refused with the minimum allowed quantity, while closed, balance-confirmed, manually adjusted, or manually changed seed lots stay untouched. Once a batch has been started from a line, the supplier and date stay locked, and re-reading an invoice matches those batch-linked lines one-to-one so existing batch links are preserved while flagging unmatched rows to check.

## Tracking seed stock before sowing

Open **Seed store** (the **Seed stock** screen) to see packets, seeds, and grams held in storage before they are sown.

### How seed stock gets created and linked

- **From purchases:** saving a purchase with **Seed** lines automatically creates matching **Seed stock** entries (marked under **Needs checking** if optional packet details such as sow-by date or seeds per packet are still blank). The saved purchase keeps the supplier's raw line text verbatim, while **Seed store** receives the clean **Seed store name**, moves supplier codes, promotional notes, and inline `(PP ...)` passport wording into **Notes** (keeping UK Plant Passport rules intact), takes two-letter **Part D** country codes as `originCountry` when present, and links any selected plant immediately.
- **By hand (with optional packet photo reading):** choose **Add seed stock** to run the 3-step wizard:
  1. **What seed is this?:** if the optional AI assistant is configured with an image-capable model, you can press **Read a photo of the seed packet** to prefill plant, variety, supplier, lot, sow-by date, packet contents, and price. Otherwise, fill in the plant or description, unit (**Packets**, **Seeds**, or **Grams**), and starting amount. Once step 1 is filled in, you can choose **Skip details and save** or continue.
  2. **Storage and packet details:** storage place, supplier, seeds per packet, packet notes, and lot or reference.
  3. **Origin, sow-by and cost:** country of origin, sow-by month, optional purchase cost or **It cost nothing (own seed or gift)**, and notes.
- **Linking existing seed stock to an invoice later (owner only):** if you entered seed stock by hand before recording the supplier's invoice, open the entry's detail screen and choose **Link to a purchase invoice** to run the 3-step wizard (**Pick purchase**, **Pick seed line**, **Check and link**). Hortiplanner links the stock to the supplier's **Seed** line so it inherits the purchase cost, supplier, and retained invoice without disturbing any trays already sown from it. If saving the invoice earlier created an untouched placeholder seed stock entry on that line (with no storage place, notes, edits, sowings, adjustments, manual costs, or passports), Hortiplanner retires that unused placeholder cleanly as part of linking; if the placeholder has already been used or edited, linking is safely refused to protect your records.

### Balances, drawdown, and cost sharing

- **Balances, adjustments, and editing packet counts:** Filter **Seed store** by **In stock**, **Needs checking**, or **Finished**, and open **Open lifecycle**, **Plant info**, **Sow from this**, or **Details** directly from the table or cards. You can edit a seed lot's details, storage place, sow-by date, and starting packet count in both **Seed stock details** and **Crop lifecycle** even after sowing has started (provided the unit stays fixed, enough seed covers already-measured sowings, and the lot has not been confirmed or marked finished or discarded), or use **Adjust stock** to add extra packets found, fix a recount, or write off spilt seed without going below zero. For owners editing a purchase-linked packet lot, Hortiplanner shows what the linked invoice currently records and offers **Also update the linked invoice quantity** to update the invoice line's packet count atomically while keeping the paid line total, VAT, receipts, and links intact (hidden from staff and bench sessions). For seed lots without a linked purchase invoice, the owner can also use **Set seed cost** or **Change seed cost** directly on the crop's **Lifecycle** page.
- **Needs checking and unmeasured sowings:** Highlights packets missing a linked plant, needing a received UK Plant Passport, approaching or past their sow-by date, or needing a balance check. Unmatched non-regulated packets sitting unsown on the shelf stay listed here for when you want to catalogue or sow them, without triggering bell alerts, Missing details items or Inspection readiness warnings until sown (regulated missing passports and sow-by dates still alert). You can confirm exact remaining packets (`0`, presets such as half left or whole packets, or a custom count and seeds per packet) directly on the unmeasured sowing card inside the crop's **Lifecycle** timeline, inside **Seed stock details** (open straight away when uncertain), or from **Needs a look** > **Missing details** (including one-tap bulk confirmation when several single-packet sowings just need marking empty).
- When you start a batch from **Seed stock**, or retrospectively connect a sown batch via **Link batch**, Hortiplanner automatically works out and draws down the amount sown when it is unambiguous (whole packets including multi-packet sowings, half packets, grams on gram stock, or seed counts once seeds per packet are filled in) and allocates a proportional share of the seed cost to the batch. If an entered sowing needs more than the remaining balance logged in **Seed store**, **New batch** warns you so you can update the packet count first or tick to leave that sowing unmeasured on purpose. Unmeasured sowings stay marked clearly as **Check packet** until someone confirms what remains.
- Marking an active packet as **Empty, mark finished** allocates the full seed cost proportionally across its sown batches without leaving unallocated pence behind, whereas **Discard** keeps wasted unsown remainder off your crop margins. Purchase costs and invoices stay hidden from staff and bench sessions, while confirming remaining physical packets is open to everyone.
- **Own or leftover seed without an invoice:** if you sow saved or leftover seed with no supplier invoice, confirming its cost under **Costs to fill in**, on the tray, or with **Own or leftover seed** in the crop lifecycle clears the missing-invoice provenance warning while keeping genuine invoice gaps flagged. Non-regulated ornamental seed shows ready for passports once counted, while regulated crops (such as tomato or pepper) still require a held received passport first.

![Seed stock ledger showing search, In stock / Needs checking / Finished filters, remaining packet and gram balances, and Sow from this actions](../images/seed-stock-desktop-light.png)
