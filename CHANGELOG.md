# Changelog

All notable changes to Hortiplanner are recorded in this file.

## [0.1.0]

Initial early-preview release targeting small plant nurseries in England and Wales.

### Production, trays, and seed stock

- Append-only event store on PostgreSQL for sowing, bought-in plants, cuttings, germination (including uncounted seed and rough seedling counts), pricking out, potting on, moves, losses, treatments, stock counts, corrections, notes, and tray sales.
- **Record work** screen with barcode and phone-camera QR scanning, one-press **Do it again** repeats, **Undo**, local date selection for writing up earlier work, and offline per-person work queues.
- **Start a batch** 6-step numbered wizard with plant search (nursery list, cached species, iNaturalist, GBIF, and Wikipedia), optional seed or plant cost entry, and **Seed stock** selection.
- **Seed stock** ledger for packets, seeds, and grams held before sowing, auto-created from seed purchase lines or added via a 3-step **Add seed stock** wizard, with derived remaining balances, partial-packet cost allocation, automatic drawdown on sowing, and a 3-step **Link to a purchase invoice** wizard (owner-only, safely retiring untouched auto-created placeholders while protecting maintained or used stock).
- Tabbed tray screen (**Overview**, **About this plant**, **Edit batch**, **Costs and takings**, **History**) with collapsible secondary actions under **More actions** on phones, a 4-step **Edit batch** wizard (ending with **Check changes**), and a 4-step **Link batch** wizard (reachable from **Edit batch**, **Costs and takings**, and **Costs to fill in**) to connect already-sown or already-germinated trays retrospectively to seed stock or supplier purchase lines with full `CatalogueChange` audit history.
- **Production** view grouped by stage with live counts (including uncounted trays), search and filters, and bulk actions across chosen trays (germinated, move, treat, mark ready, and A4 label sheets).
- **Mother plants** register with sequentially numbered cuttings batches, and **Batch photos** strips across trays, batch edits, and trace reports.

### Purchases and suppliers

- Four-stage nursery lifecycle pathway bar (**1. Upload invoice** -> **2. Check seed stock** -> **3. Sow and grow** -> **4. Sell and passport**) across **Purchases** and **Seed stock**, plus consistent numbered multi-step wizards with clickable backtracking and compact mobile pills across purchases, suppliers, seed stock, batches, and linking flows.
- **Suppliers** directory with supplier logos, registration numbers, a 4-step **Add a supplier** wizard, and per-supplier detail and purchase history pages.
- **Purchases** workflow with a 3-step wizard for non-seed orders (or a 4-step ingestion flow into **Put new seed in stock** on **Purchase details** -> **New seed**, with **Apply to all** and **Sow now** saving pending edits first), a 3-step **Change this purchase** wizard (safely voiding and replacing while preserving paid dates, receipts, and batch links), item kinds (**Seed**, **Plants**, and **Sundries**), per-line VAT calculation at historical VAT rates, and tabbed **Purchase details** (**Overview**, **Invoice**, and **New seed**).
- Local supplier invoice reading for digital PDFs, mixed PDFs, scanned PDFs, and photos (with browser-side conversion for iPhone HEIC/HEIF and other browser-decodable formats before upload) via the optional `hortiplanner-ocr` sidecar, supporting column-aware line parsing, forwarded email and Shopify-style order summaries, ligatures, UK mixed edible (0%) vs ornamental (20%) seed VAT, VAT-inclusive order totals, discount and loyalty-point allocation, total reconciliation, and live progress updates.
- Retrospective **Read this invoice** on saved receipts in **Purchase details** -> **Invoice** and **Read saved invoice** inside **Change this purchase** (preserving locked headers and batch-linked lines via one-to-one matching), plus soft **Remove receipt** preserving append-only database integrity.

### UK Plant Passports and plant health

- Permanent received-passport records (including prompts for pepper, chilli, and tomato seed) and 3-year issued-passport records with structural botanical name and ISO country-code checks.
- Country-of-origin rules derived at issue time (indoor 2-week and outdoor 4-week growth rules, active-growth confirmation, and 1-year rules for Xylella hosts and plane trees).
- Tray plant health examinations and suspected notifiable-pest holds across affected trays and descendant batches until cleared by the owner.
- **Consignments** and packages with automatic passport requirement checks, package passport previews, and multi-species package passport labels.
- **Trace a batch** search (by batch, tray, plant, supplier, supplier passport code, or recipient) and printable **Plant health register** with CSV exports.

### Costing, selling, and money figures

- Batch costing combining seed or purchase line shares, pot-size potting allowances (pots, compost, and labels), and extra batch costs, with per-plant cost and lost-plant cost tracking.
- **Costs to fill in** list for batches missing a cost (including **Link to seed stock or invoice** for unlinked batches), **Invoices** and credit notes, **Customers** with UK GDPR contact erasure, daily till totals (including Square import), **Money** monthly summaries, and **Figures** profitability breakdowns with CSV export.

### Printing, places, and climate

- Typst-rendered PDF labels and bench cards (50 x 25 mm labels and 100 x 150 mm bench cards or place signs), A4 sticker sheet printing, and direct ZPL and TSPL printing to network thermal label printers.
- Freely nested **Places** with QR codes, place photos, and optional map outlines (street/satellite map or uploaded nursery photo).
- Greenhouse **Climate** charts and hourly/daily summaries fed by temperature and humidity sensors over `/api/sensor-readings`.

### Accounts, assistant, and interface

- Flexible sign-in levels (no login, name-tap, per-person passkey/password/name-tap, or strict), bench stations with staff PINs, optional OpenID Connect (OIDC) staff sign-in, profile pictures, and optional sign-in tunes.
- Repeating **Jobs** and per-person **Needs a look** alerts in the top bar, plus **Data and backups** status, CSV import/export, and evaluation-only example data (`Demo__Enabled`).
- Optional **Ask Hortiplanner** AI assistant, seed packet photo reading, and opt-in AI invoice reading (**Read an invoice with AI**, **Read with AI**, **Read saved invoice with AI**, and **Try reading with AI instead**) via OpenRouter (`data_collection: "deny"`, Mistral OCR parser for scanned PDFs, nothing saved until checked), with read-only nursery lookups, per-person saved conversations, rate limiting, and per-person spend tracking.
- **Glasshouse Ledger** light and dark themes, responsive phone, tablet, and desktop layouts, top-bar **Search**, feature toggles, and 10 selectable botanical app icons in **My account**.
