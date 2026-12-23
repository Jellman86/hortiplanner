<p align="center">
  <img src="web/public/icon-192.png" alt="Hortiplanner app icon: a linen-bound ledger with a sprig of rosemary" width="128" height="128">
</p>
<h1 align="center">Hortiplanner</h1>
<p align="center"><strong>Simple, open-source record keeping for small plant nurseries.</strong></p>
<p align="center">
  <a href="docs/index.md">Docs</a> &bull;
  <a href="#quick-start">Quick Start</a> &bull;
  <a href="docs/spec.md">Product Spec</a> &bull;
  <a href="CHANGELOG.md">Changelog</a>
</p>
<p align="center">
  <a href="https://github.com/Jellman86/hortiplanner" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Hortiplanner-Star%20on%20GitHub-2D4F40?style=for-the-badge&labelColor=233D32&color=2D4F40&logo=github&logoColor=F7F3EA" alt="Star Hortiplanner on GitHub">
  </a>
</p>

> [!NOTE]
> **Early preview (`v0.2.0`).** Hortiplanner (formerly GrowLog) is actively developed and targets small plant nurseries in England and Wales. Scotland has a separate plant health authority and is not yet verified. Early releases are ready to evaluate and test with regular PostgreSQL backups in place, rather than unattended production use without review.

Hortiplanner is built for the people doing the work at the bench. Scan a label, press what happened, and get on with the day. Stock counts, survival figures, plant labels, and UK Plant Passport records come straight from that daily work, with no separate paperwork.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/record-work-desktop-dark.png">
    <img src="docs/images/record-work-desktop-light.png" alt="Hortiplanner Record work dashboard showing label scanning, recent activity with Do it again and Undo, live nursery totals, and plants at each stage" width="100%">
  </picture>
</p>
<p align="center"><sub>Screenshots use Hortiplanner's built-in example data; no real nursery or customer records are shown. See <a href="docs/images/README.md">screenshot capture notes</a>.</sub></p>

## What it does

- **Production lifecycles, daily work, and bell compliance:** Record sowing, cuttings from numbered mother plants, bought-in stock, germination (including uncounted seed and rough seedling counts), pricking out, potting on, moves, losses, treatments, stock counts, and tray sales across trays, groups of pots, bench lots, and garden beds, with separate **For sale**, **Display or seed saving**, and **Personal use** batch purposes, across the **Lifecycle Bench**, unified **Production** plant lifecycles, **Trays & bulk work**, and **New plant lifecycle** wizard. Every change is stored in an append-only event log with one-press repeats, undo, and batch photo strips, while the **Needs a look** bell (**Alerts** and **Missing details**) puts APHA checks, botanical name auto-fill and *Xylella* confirmations, provenance gaps, uncounted trays, and packet balance checks (`Check packet`) in one inline queue.
- **Record work.** Scan or find a tray first on a phone. A desk puts urgent alerts and overdue jobs beside the scanner, with quick access to recent work and nursery totals.
- **Start work from + New:** Open a batch, bulk treatment or tray move from the top bar on a desk, the bottom bar on a phone, or **Start something new** on Record work. With Plant passports on, choose places and check their trays in the plant health wizard. Inspection readiness lists trays still due by place. Owners can start supplier invoices from Record work with Purchases on. The full **+ New** menu includes the available office and list forms.
- **Supplies and pots.** Keep consumables and pot sizes in Seed store. Link a supplier invoice line to a pot size or add it to Consumables. Leave it unlinked to manage stock separately. Record a rough amount, an exact count or just the item used on a batch in Production.
- **Seed stock ledger and smart species search:** Recognise packets by their photos, group them by box, plant type or supplier, and scan a box label to see what is inside. Put away several entries together and sow from the list or cards. Track packets, seeds, and grams held before sowing (including **own-saved seed** linked to its parent batch). Seed lines from saved purchases appear in **Seed store** automatically (or via **Add seed stock** and **Link to a purchase invoice**), with derived remaining balances, partial-packet cost sharing, automatic drawdown on sowing, and smart species search that ranks full species ahead of genus records, handles multi-word fallback, and enriches botanical names cleanly.
- **Purchases and suppliers:** Record supplier purchases with per-line VAT at historical UK rates, supplier logos, a 4-step **Add a supplier** wizard, a numbered **Add a purchase** wizard (flowing into **Put new seed in stock** when seed lines are present), and tabbed **Purchase details** (**Overview**, **Invoice**, and **New seed**). Read digital PDFs (including forwarded email and Shopify-style order confirmations), mixed PDFs, scanned PDFs, or phone photos (with browser-side conversion for iPhone HEIC and other image formats) locally, re-read saved receipts into **Change this purchase**, soft-remove receipts, or use opt-in AI invoice reading when **Ask Hortiplanner** is configured.
- **UK Plant Passports, inspection readiness, and email alerts:** Keep permanent received-passport records and 3-year issued-passport records (for single trays or multi-package consignments, with country-of-origin rules, GB high-risk *Xylella* warnings, and package passport previews). Record tray examinations one tray at a time or a whole bench at once (telling minor problems apart from notifiable ones), place holds across affected batches and their descendants when a notifiable pest or disease is suspected, follow any batch in **Trace a batch** (including seed lot references and APHA seed-marketing/packer numbers alongside plant passport registrations), check **Inspection readiness** and print or export CSV from the **Plant health register**, and send checklist emails or scheduled alert digests via **Settings** > **Email & alerts**.
- **Costing, invoicing, and seasonal money ledger:** Track seed, plant, and pot-size potting costs, issue trade invoices and credit notes, record daily till totals, compare sales and purchases by document date, current unpaid balances including VAT, and spending mix in the **Money** seasonal ledger, and inspect per-plant and per-batch takings, costs, profit, and lost-plant costs in **Figures** (with CSV export).
- **Printing labels and bench cards:** Print container, plant, and place labels and bench cards as PDFs via Typst (individually or on A4 sticker sheets), or send directly to network ZPL and TSPL thermal label printers with a 3-step setup wizard (including Zebra ZPL `~HI` / `~HS` model, firmware and DPI auto-detection), saved stock rolls (including stick-in soil tags with safe tip margins and waterproof pot stickers), a stock-aware **Test bench** with live Zebra status, remote sensor calibration (`~JC` / `GAPDETECT` / `BLINEDETECT`), alignment rulers, a 5-label resin darkness sweep, and remote printer controls (`~PS`, `~JA`, `~WC`, `^JUS`), plus an interactive visual label studio with drag-and-drop field ordering and label routing.
- **Places, mapping, and climate:** Drag greenhouses, polytunnels, benches and bays into place beneath fixed sites, or choose a destination with the keyboard. You can see the crops, stages, and trays in a place and everywhere inside it, and open those containers in **Trays & bulk work**, where bulk selection follows the places shown; draw outlines on a map or on your own uploaded nursery photo; attach place photos; and chart temperature and humidity from greenhouse sensors.
- **Offline mobile work, flexible sign-in, and API/MCP access:** Queue daily work offline on phones with per-person queues and camera QR scanning, sign in with passkeys, passwords, name-tap, bench PINs, or OpenID Connect (OIDC), and issue owner Bearer tokens under **Settings** > **API access** for the REST API and built-in `/mcp` server.
- **Optional AI assistant, packet reading, and invoice reading:** Connect an OpenRouter API key under **Settings** > **AI assistant** to enable the **Ask Hortiplanner** panel alongside your nursery work (with embedded documentation lookup, live nursery records, per-person spend tracking, and opt-in owner-only financial access), seed packet photo reading, and opt-in AI invoice reading (`data_collection: "deny"` and Mistral OCR for scanned PDFs). Buying screen details are shared only when finance sharing is enabled and the person can see purchases.
- **Glasshouse Ledger interface:** Warm botanical light and dark themes across phone, tablet, and desktop layouts, plain-English help tooltips, top-bar **Search**, and 10 selectable botanical app icons in **My account**.

## Documentation

Start with the [documentation index](docs/index.md):

- [Getting started](docs/setup/getting-started.md): deploy with Docker Compose, finish first-run setup, load optional example data, and plan backups.
- [Configuration and settings](docs/setup/configuration.md): environment variables, sign-in levels, OIDC, feature toggles, printers, sensors, and optional AI setup.
- [Daily work and production](docs/usage/daily-work.md): starting batches (including multi-packet sowings), recording work on phones and bench tablets, offline queues, checking and changing seed and module tray sizes before recording them together, managing trays and places, editing seed used on linked batches, and linking existing batches with automatic seed drawdown.
- [Purchases, invoices, and seed stock](docs/usage/purchases-and-seed-stock.md): suppliers, the purchase wizard, local and optional AI invoice reading, the seed stock ledger with honest **Check packet** confirmations and cost sharing, and linking stock to invoices.
- [UK Plant Passports and plant health](docs/usage/plant-passports.md): received and issued passports, regulated-seed markings on plants and lifecycles, growth rules, pest holds, consignments, tracing, and the register.
- [Printing, costing, selling, and backups](docs/usage/printing-and-costs.md): Typst PDFs, thermal printers, batch costing, trade invoices, till totals, figures, and CSV import/export.
- [Product specification](docs/spec.md) and [Changelog](CHANGELOG.md).

## Quick Start

Container images are published to GitHub Container Registry for tagged releases (such as `:v0.2.0`) and the rolling development branch (`:dev`):

- **Application (`ghcr.io/jellman86/hortiplanner`):** ASP.NET Core on .NET 10 serving the Svelte 5 web app and API on HTTP port `8080`, with Typst bundled for label PDFs. Health checks are exposed at `/api/health` (readiness, checking PostgreSQL) and `/api/health/live` (liveness).
- **Optional OCR sidecar (`ghcr.io/jellman86/hortiplanner-ocr`):** Local Python OCR service on port `8081` (with `/health`) for reading scanned supplier PDFs and invoice photos. Models are baked into the image so it can run on an internal Docker network without outbound internet access.
- **Database:** PostgreSQL 18 (`postgres:18-alpine`).

Minimal Docker Compose example (replace placeholders before running, and see [Getting started](docs/setup/getting-started.md) for HTTPS, reverse-proxy, Data Protection key encryption, and backup setup):

```yaml
services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: hortiplanner
      POSTGRES_USER: hortiplanner
      POSTGRES_PASSWORD: change-me
    volumes:
      - pgdata:/var/lib/postgresql

  ocr:
    image: ghcr.io/jellman86/hortiplanner-ocr:v0.2.0
    restart: unless-stopped

  app:
    image: ghcr.io/jellman86/hortiplanner:v0.2.0
    depends_on:
      - db
      - ocr
    ports:
      - "8080:8080"
    environment:
      ConnectionStrings__Hortiplanner: Host=db;Database=hortiplanner;Username=hortiplanner;Password=change-me
      Passkeys__ServerDomain: localhost
      Passkeys__Origin: http://localhost:8080
      TZ: Europe/London
      InvoiceOcr__Url: http://ocr:8081
      Demo__Enabled: "false"

volumes:
  pgdata:
```

Open `http://localhost:8080` to create the first owner account. For real nursery deployments behind HTTPS, set `Passkeys__ServerDomain` to your domain, remove `Passkeys__Origin` (it defaults to `https://<Passkeys__ServerDomain>`), and see [Configuration and settings](docs/setup/configuration.md) and [src/Hortiplanner.Api/Accounts/README.md](src/Hortiplanner.Api/Accounts/README.md).

## Try reading a supplier invoice

1. Under **Buying**, open **Purchases** and choose **Add a purchase**.
2. On step 1 (**Invoice and details**) of the **Add a purchase** wizard, choose **Fill in from an invoice** (or **Read an invoice with AI** when **Ask Hortiplanner** is configured). Upload a digital PDF, a scanned PDF, or a photo up to 10 MB (the browser converts iPhone HEIC and other image formats automatically before upload).
3. Follow the steps to check the supplier, date, and reference, then check each item (**Seed**, **Plants**, or **Sundries**), quantity, cost before VAT, and VAT against the invoice. Adjust any differences before saving, and put any new seed lines into **Seed stock**.
4. To try the reader without saving a purchase, choose **Clear the form** in the notice card after checking the draft, or stop reading while it is in progress.

Hortiplanner reads files within its own deployment (digital PDFs directly in the application, and scans or photos in the local OCR container when configured). If a scan or photo is hard to read, try the supplier's digital PDF or enter the purchase by hand.

## Local development

Prerequisites:

- [.NET 10 SDK](global.json)
- Node 26
- Docker (used by backend tests for throwaway PostgreSQL containers)
- [Typst](https://typst.app) on `PATH` (or `Typst__Path` set), used for label generation and backend tests

Run checks locally:

```sh
# Backend restore, build, and tests (needs Docker and Typst)
dotnet test --solution Hortiplanner.slnx

# Web client checks and build
cd web
npm ci
npm run lint
npm run check
npm test
npm run build
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for database migrations, regenerating the OpenAPI client, running Playwright browser and iPhone layout tests, and wording and UI rules.

## Licence

[GNU Affero General Public License v3.0 or later](LICENSE).
