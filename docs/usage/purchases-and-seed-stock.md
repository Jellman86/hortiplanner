# Purchases, invoices, and seed stock

Hortiplanner links supplier buying straight to **Seed stock**, batch costing, and received UK Plant Passports so you only enter an invoice once. Choose **+ New**, then **Supplier invoice** to upload a PDF or photo. After checking and saving the invoice, go to **Seed store** to match any packets to plants and check their lot, balance and sow-by date. Start batches from those packets or bought-in plants and record the work as they grow. When the plants are ready, **+ New** opens a sale or a consignment if your nursery uses those features.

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

- **Overview:** supplier details, paid status, line items with VAT, linked batches or seed stock, and actions (**Mark paid** / **Mark as not paid**, **Change**, **Open supplier**, or **Void a duplicate**). Each line not yet in use also offers **Not for the nursery**, and a line already marked offers **Count for the nursery**.
- **Invoice:** view saved PDF receipts or receipt photos beside the purchase record, attach more files with **Add a receipt**, press **Read this invoice** (or **Read with AI**) to re-read an already-uploaded receipt into **Change this purchase**, download or open full screen, or press **Remove receipt** to hide a receipt uploaded by mistake while keeping the underlying database append-only.
- **New seed** *(shown when the purchase has seed lines)*: review the seed stock entries created from this purchase, set a shared storage place or plant links, save details, or choose **Sow now**.

![Tabbed Purchase details screen showing Overview and Invoice tabs, line items with Start a batch, and payment and edit controls](../images/purchase-detail-desktop-light.png)

Editing a saved purchase opens the 3-step **Change this purchase** wizard (**Supplier and details**, **Items and costs**, **Check and save**). Step 1 also offers **Read saved invoice** (or **Read saved invoice with AI**) to re-read an attached receipt directly into the form. Saving voids the old record and saves a corrected replacement in its place, keeping the paid date, attached receipts, and batch links intact. When a correction changes the packet quantity on a carried **Seed** line, Hortiplanner also updates the linked **Seed stock** starting packet count (even if sowings have already started) as long as the lot is still open, has no confirmed balance, and still matches the old invoice quantity; if the new quantity is lower than the packets already sown, the correction is refused with the minimum allowed quantity, while closed, balance-confirmed, manually adjusted, or manually changed seed lots stay untouched. Once a batch has been started from a line, the supplier and date stay locked, and re-reading an invoice matches those batch-linked lines one-to-one so existing batch links are preserved while flagging unmatched rows to check.

### Items bought for home or family

Sometimes a nursery invoice includes something that isn't for the nursery, such as a packet of seed for the family garden. Save the whole invoice as normal, then mark that line instead of removing it or voiding the invoice:

- Tick **Not for the nursery** on the line while adding or changing the purchase, or press **Not for the nursery** on the line in **Purchase details**.
- The line stays on the invoice, so the totals still match the paper copy and the amount owed is still the full invoice.
- It never goes into **Seed stock** and can't start a batch. Seed already added to the store from that line is set aside, and shows as discarded.
- A line that has started a batch, or whose seed has been sown, is nursery stock and can't be marked.
- Changed your mind? Press **Count for the nursery** and the line, and any seed set aside from it, comes back.
- Every change is recorded in the audit history with who made it and when.

By default, marked lines are left out of spending on **Money**, item costs and supplier spending, and **Money** says how much was left out. To count them, tick **Count spending on items that aren't for the nursery** under **Settings** > **Nursery details**. The Money CSV marks each spending row as for the nursery or not either way.

### Voiding an invoice entered twice

**Void a duplicate** is only for an invoice that was entered twice by mistake. You must give a reason, and Hortiplanner records who voided it, when and why. To keep the paper trail intact, an invoice can't be voided when:

- a batch was started from it, or seed from it has been sown;
- its seed is still in the store and any of its open seed lots lacks a matching lot on another live invoice from the same supplier with the same reference. The other lot must be for the same plant or, if no plant is linked, have the same description. It must be on a line for the nursery and still count as nursery stock.

For something bought for home or family, use **Not for the nursery** on the line instead. Voided invoices stay visible: press the **Voided** filter on **Purchases** to see them, with who voided each one and why. Invoices replaced by **Change** aren't listed there, because the corrected copy takes their place.

## Consumables and pot sizes

Owners can open **Seed store** and choose **Consumables** for compost, feed or labels, or **Pot sizes** for pots and their usual potting costs. Choose **Add a consumable**, name the item and give it a unit such as litres. Leave the amount blank if you haven't counted it.

With Purchases on, open a saved purchase in **Buying**. In **Overview**, choose **Add to Consumables** beside a nursery sundries item. Check the name and enter the unit you use when growing. If two 50 litre bags are still full, put 100 in stock and use litres. You can add each line once. Give separate lots distinctive names, for example by including the date.

The compost can come from a different supplier to the seed. Record use on as many batches as needed in [Production](daily-work.md#recording-supplies-used). Owners can follow a linked supply back to its own purchase. This keeps the original seed history intact.

### Receiving pots from a supplier

In **Buying**, open the saved invoice and choose **Add to Pot sizes** on a nursery sundries line. Pick an existing size or add a new one. Enter the individual pots delivered, for example 100 for two sleeves of 50. Leave the number blank if you already counted them or just want to keep the link. You can also leave the line alone and manage pots entirely in **Seed store**.

A delivery adds to the balance for that size. If the starting stock is unknown, only confirm you had none if you are sure. Otherwise count the pots when convenient. Use **Remove pot link** on the invoice to undo a mistake before linking it again. A later stocktake stays intact. Correcting the invoice keeps the link. Remove it before voiding the invoice or setting that item aside.

The purchases spreadsheet in the data export includes the linked size and number received. Use either **Pot sizes** or **Consumables** for a line. When recording supplies used on a batch, choose the pot size. Pots of the same size share a balance, so a batch does not claim a particular supplier’s delivery. Recording use does not add a second charge or change the usual potting allowance.

## Tracking seed stock before sowing

Open **Seed store** (the **Seed stock** screen) to see packets, seeds, and grams held in storage before they are sown.

### Finding and putting away seed

**List** shows a row for each entry. **Cards** gives the pictures more room. **Group by** starts with **Type of plant** until there is a seed box, then defaults to **Box**. You can also choose **Supplier** or **Nothing**. This device remembers your choices. Entries kept loose, including those directly in a store or another place, come last under **Not in a box yet**.

Choose a place to include the boxes inside it. Search by name, supplier, lot or storage path. **Sow from this** starts a batch with the packet details filled in. The balance shows how much is left. A bar and the amount sown appear after measured use. If the balance is uncertain, check the packet first.

For one entry choose **More** then **Put in a box**. For several, tick up to 500 entries and choose **Put away**. Choose a destination and **Put away here**. Stores and boxes come first, but you can keep seed in any active place. The owner can add a store or a box here before putting the seed away. Creating a place and moving the seed are separate steps. If any entry is finished or the place is unavailable, none of the entries move. If the connection drops, retry the same move.

To make nested boxes and print their scannable labels, see [Places](daily-work.md#places-climate-and-repeating-jobs).

### Packet photos

Each entry in **Seed store** and on its details page shows a seed packet preview. Uploaded packet photos appear directly in full frame; until a packet photo is added, Hortiplanner frames the nursery's own plant photo or a species picture inside a kraft-paper seed packet without covering the picture with text. Opening **Packet photos** on the details page notes when a species picture is in use, because it may differ from your variety. Named plants can gain a picture in the background when their botanical name matches a species. The nursery's name and care notes stay unchanged.

Choose **Add a photo** in an empty picture space, under **More**, or in **Open details**. You can keep up to 30 photos per entry, including the front and back. Open a thumbnail for the full photo. The first is the main picture. Choose **Make main picture** to change it. The owner or the person who uploaded a photo can choose **Remove this photo**. If the main photo goes, the oldest remaining one takes its place.

With an image-capable Ask Hortiplanner account, choose **Read this photo** to send the picture for reading. Check the suggestions before choosing **Fill in missing details**. This can add a missing sow-by date, seeds per packet, packet wording or **Lot or reference**. Existing values stay unchanged. You can close the photo without sending it or saving suggestions.

In **Add seed stock**, choose whether to **Keep this photo with the seed stock** before using the suggested details. Saving the entry also saves the chosen photo, even with **Skip details and save**. If only the photo fails, choose **Retry photo** or continue without it. The entry is already saved.

### How seed stock gets created and linked

- **From purchases:** saving a purchase with **Seed** lines automatically creates matching **Seed stock** entries. The saved purchase keeps the supplier's raw line text verbatim, while **Seed store** receives the clean **Seed store name**, moves supplier codes, promotional notes, and inline `(PP ...)` passport wording into **Notes** (keeping UK Plant Passport rules intact), takes two-letter **Part D** country codes as `originCountry` when present, and links any selected plant immediately.
- **By hand (with optional packet photo reading and own-saved seed):** choose **Add seed stock** to run the 3-step wizard:
  1. **What seed is this?:** if the optional AI assistant is configured with an image-capable model, you can press **Read a photo of the seed packet** to prefill plant, variety, supplier, lot, sow-by date, packet contents, and price. Otherwise, fill in the plant or description, unit (**Packets**, **Seeds**, or **Grams**), and starting amount. For seed harvested from your own plants, tick **Saved from our own plants**: this hides the supplier field, defaults origin country to `GB`, optionally lets you pick the **Parent batch** it was saved from (prioritising display or seed-saving batches and matching plants), notes that no received supplier UK Plant Passport is needed, and records the lot at zero cost without nagging for a supplier invoice. Once step 1 is filled in, you can choose **Skip details and save** or continue.
  2. **Storage and packet details:** storage place, supplier (for bought seed), seeds per packet, packet notes, and lot or reference.
  3. **Origin, sow-by and cost:** country of origin, sow-by month, optional purchase cost or **It cost nothing (own seed or gift)**, and notes.
- **Linking existing seed stock to an invoice later (owner only):** if you entered seed stock by hand before recording the supplier's invoice, open the entry's detail screen and choose **Link to a purchase invoice** to run the 3-step wizard (**Pick purchase**, **Pick seed line**, **Check and link**). Hortiplanner links the stock to the supplier's **Seed** line so it inherits the purchase cost, supplier, and retained invoice without disturbing any trays already sown from it. If saving the invoice earlier created an untouched placeholder seed stock entry on that line (with no storage place, packet photos, notes, edits, sowings, adjustments, manual costs, or passports), Hortiplanner retires that unused placeholder cleanly as part of linking; if the placeholder has already been used or edited, linking is safely refused to protect your records.

### Balances, drawdown, and cost sharing

- **Balances, adjustments, and editing packet counts:** Filter **Seed store** by **In stock**, **Needs checking**, or **Finished**. Choose **More** for **Open lifecycle**, **Plant info** when linked, or **Open details**. You can edit a seed lot's details, storage place, sow-by date, and starting packet count in both **Seed stock details** and **Crop lifecycle** even after sowing has started (provided the unit stays fixed, enough seed covers already-measured sowings, and the lot has not been confirmed or marked finished or discarded), or use **Adjust stock** to add extra packets found, fix a recount, or write off spilt seed without going below zero. For owners editing a purchase-linked packet lot, Hortiplanner shows what the linked invoice currently records and offers **Also update the linked invoice quantity** to update the invoice line's packet count atomically while keeping the paid line total, VAT, receipts, and links intact (hidden from staff and bench sessions). For seed lots without a linked purchase invoice, the owner can also use **Set seed cost** or **Change seed cost** directly on the crop's **Lifecycle** page.
- **Needs checking and unmeasured sowings:** Highlights packets missing a linked plant, needing a received UK Plant Passport, approaching or past their sow-by date, or needing a balance check. Unmatched non-regulated packets sitting unsown on the shelf stay listed here for when you want to catalogue or sow them, without triggering bell alerts, Missing details items or Inspection readiness warnings until sown (regulated missing passports and sow-by dates still alert). You can confirm exact remaining packets (`0`, presets such as half left or whole packets, or a custom count and seeds per packet) directly on the unmeasured sowing card inside the crop's **Lifecycle** timeline, inside **Seed stock details** (open straight away when uncertain), or from **Needs a look** > **Missing details** (including one-tap bulk confirmation when several single-packet sowings just need marking empty).
- When you start a batch from **Seed stock**, or retrospectively connect a sown batch via **Link batch**, Hortiplanner automatically works out and draws down the amount sown when it is unambiguous (whole packets including multi-packet sowings, half packets, grams on gram stock, or seed counts once seeds per packet are filled in) and allocates a proportional share of the seed cost to the batch. If an entered sowing needs more than the remaining balance logged in **Seed store**, **New batch** warns you so you can update the packet count first or tick to leave that sowing unmeasured on purpose. Unmeasured sowings stay marked clearly as **Check packet** until someone confirms what remains.
- Marking an active packet as **Empty, mark finished** allocates the full seed cost proportionally across its sown batches without leaving unallocated pence behind, whereas **Discard** keeps wasted unsown remainder off your crop margins. Purchase costs and invoices stay hidden from staff and bench sessions, while confirming remaining physical packets is open to everyone.
- **Own-saved seed and leftover seed without an invoice:** ticking **Saved from our own plants** on **Add seed stock**, **Seed stock details**, or the inline seed editor on a crop's **Lifecycle** records seed harvested on the nursery, shows an **Own-saved seed** pill with a clickable link to the **Parent batch** if chosen, values the seed at £0.00 without missing-cost or missing-invoice alerts, and clears received-passport warnings even for regulated species (because no received supplier passport exists for own-saved seed). Seed stock linked to a commercial supplier purchase invoice cannot be marked as own-saved seed, and own-saved seed cannot be linked to a supplier purchase invoice. The parent batch must come from a different seed source. Hortiplanner also checks this when you use **Link batch** to record seed stock after sowing. If you sow leftover bought seed with no supplier invoice, saying it cost nothing, or that nobody knows what it cost, under **Costs to fill in**, on the tray, or with **Own or leftover seed** in the crop lifecycle clears the missing-invoice provenance warning. Typing a price doesn't clear it, because a price says what the seed cost, not where it came from while keeping genuine invoice gaps flagged; bought regulated crops (such as tomato or pepper) still require a held received passport first.
