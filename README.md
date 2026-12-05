# Hortiplanner

Simple, open-source record keeping for small plant nurseries. Formerly called GrowLog.

Hortiplanner is built for the people doing the work. Scan a label, press what happened, and get on with the day. Stock counts, survival figures, plant labels, and plant health records come straight from that daily work, with no separate paperwork.

**Status: `v0.1.0` early preview.** Hortiplanner is actively developed and targets small plant nurseries in England and Wales (Scotland has a separate plant health authority and is not yet verified). Early releases are ready to evaluate and test with backups in place, rather than unattended production use without review. See the [product specification](docs/spec.md) and [changelog](CHANGELOG.md) for what is built and what comes next.

## What it does

- **Production tracking and daily work:** Record sowing, cuttings (from numbered mother plants), bought-in stock, germination (including uncounted seed and rough seedling counts), pricking out, potting on, moves, losses, treatments, stock counts, and tray sales. Every change is stored in an append-only event log with one-press repeats, undo, and batch photo strips. Trays open onto a tabbed screen (**Overview**, **About this plant**, **Edit batch**, **Costs and takings**, **History**) with collapsible secondary actions on a phone and guided multi-step wizards.
- **Seed stock ledger:** Track packets, seeds, and grams held before sowing. Seed lines from saved purchases appear in **Seed stock** automatically (or can be added via a 3-step wizard), with derived remaining balances, partial-packet cost sharing, UK plant passport prompts for pepper, chilli, and tomato seed, and automatic drawdown when starting a batch.
- **Purchases and suppliers:** Record purchases from suppliers with per-line VAT at the rates in force on the purchase date, supplier logos, a 4-step **Add a supplier** wizard, a 3-step **Add a purchase** wizard, and tabbed **Purchase details** (**Overview**, **Invoice**, and **New seed**). Optionally read digital PDFs, scanned PDFs, or invoice photos locally to prefill a purchase draft.
- **UK Plant Passports and plant health:** Keep permanent received-passport records and 3-year issued-passport records (for single trays or multi-package consignments, with country-of-origin rules and package passport previews). Record tray examinations, place suspected notifiable-pest holds across affected batches until cleared, follow any batch in **Trace a batch**, and print or export CSV from the **Plant health register**.
- **Costing, invoicing, and money figures:** Track seed, plant, and pot-size potting costs, issue trade invoices and credit notes, record daily till totals, review monthly income and spending in **Money**, and inspect per-plant and per-batch takings, costs, profit, and lost-plant costs in **Figures** (with CSV export).
- **Printing labels and bench cards:** Print container, plant, and place labels and bench cards as PDFs via Typst (individually or on A4 sticker sheets), or send directly to network ZPL and TSPL thermal label printers.
- **Places, mapping, and climate:** Nest sites, greenhouses, polytunnels, benches, and bays freely; draw outlines on a map or on your own uploaded nursery photo; attach place photos; and chart temperature and humidity from greenhouse sensors.
- **Offline mobile work and flexible sign-in:** Queue daily work offline on phones with per-person queues and camera QR scanning. Sign in with passkeys, passwords, name-tap (on private networks), bench PINs, or an optional OpenID Connect (OIDC) provider.
- **Optional AI assistant and packet reading:** Connect an OpenRouter API key to enable **Ask Hortiplanner** (read-only questions about plants, photos, and nursery records, with per-person spend tracking) and seed packet photo reading.
- **Glasshouse Ledger interface:** Warm botanical light and dark themes across phone, tablet, and desktop layouts, top-bar **Search**, and 10 selectable botanical app icons in **My account**.

## Running Hortiplanner

### Published container images

Container images are published to GitHub Container Registry for tagged releases (such as `:v0.1.0`) and the rolling development branch (`:dev`):

- **Application (`ghcr.io/jellman86/hortiplanner`):** ASP.NET Core on .NET 10 serving the Svelte 5 web app and API on HTTP port `8080`, with Typst bundled for label PDFs. Health checks are exposed at `/api/health` (readiness, checking PostgreSQL) and `/api/health/live` (liveness).
- **Optional OCR sidecar (`ghcr.io/jellman86/hortiplanner-ocr`):** Local Python OCR service listening on port `8081` (with `/health`) for reading scanned supplier PDFs and invoice photos. Models are baked into the image at build time so it can run on an internal Docker network without outbound internet access.
- **Database:** PostgreSQL 18 (`postgres:18-alpine`).

Key environment variables for the application container:

| Variable | Purpose |
| --- | --- |
| `ConnectionStrings__Hortiplanner` | Required PostgreSQL connection string (for example `Host=db;Database=hortiplanner;Username=hortiplanner;Password=...`). |
| `Passkeys__ServerDomain` | Required domain name used for WebAuthn passkeys and sign-in redirects (for example `nursery.example.com` or `localhost`). |
| `TZ` | Container timezone (for example `Europe/London`) so UK dates and daily work align with local time. |
| `InvoiceOcr__Url` | Optional internal URL of the OCR sidecar (for example `http://ocr:8081`). Digital PDFs and manual entry still work without it. |
| `Oidc__Authority`, `Oidc__ClientId`, `Oidc__ClientSecret` | Optional OpenID Connect settings for a shared staff login (plus optional `Oidc__DisplayName` and `Oidc__OwnerGroup`). Can also be configured in **Settings**. |
| `Demo__Enabled` | Set to `true` only on evaluation deployments to allow loading example data and clearing records in **Settings**. Keep `false` or unset for real records. |

When deploying for real nursery use, run behind a TLS reverse proxy, back up PostgreSQL regularly, and see [src/Hortiplanner.Api/Accounts/README.md](src/Hortiplanner.Api/Accounts/README.md) for encrypting Data Protection keys (`DataProtection__CertificatePath` and `DataProtection__CertificatePassword`).

Minimal Docker Compose example (replace placeholders before running):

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
    image: ghcr.io/jellman86/hortiplanner-ocr:v0.1.0
    restart: unless-stopped

  app:
    image: ghcr.io/jellman86/hortiplanner:v0.1.0
    depends_on:
      - db
      - ocr
    ports:
      - "8080:8080"
    environment:
      ConnectionStrings__Hortiplanner: Host=db;Database=hortiplanner;Username=hortiplanner;Password=change-me
      Passkeys__ServerDomain: localhost
      TZ: Europe/London
      InvoiceOcr__Url: http://ocr:8081
      Demo__Enabled: "false"

volumes:
  pgdata:
```

### Local development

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

## Try reading a supplier invoice

1. Under **Buying**, open **Purchases** and choose **Add a purchase**.
2. On step 1 (**Supplier and invoice**) of the 3-step **Add a purchase** wizard, choose **Fill in from an invoice**. You can upload a digital PDF, a scanned PDF, or a JPEG, PNG, or WebP photo up to 10 MB.
3. Follow the steps to check the supplier, date, and reference, then check each item (**Seed**, **Plants**, or **Sundries**), quantity, net cost, and VAT against the invoice. Adjust any differences before saving.
4. To try the reader without saving a purchase, choose **Clear the form** in the notice card after checking the draft, or stop reading while it is in progress.

Hortiplanner reads files within its own deployment (digital PDFs directly in the application, and scans or photos in the local OCR container when configured). If a scan or photo is hard to read, try the supplier's digital PDF or enter the purchase by hand.

## Documentation and licence

- [Product specification](docs/spec.md)
- [Changelog](CHANGELOG.md)
- [Contributing guide](CONTRIBUTING.md)
- [Licence: GNU Affero General Public License v3.0 or later](LICENSE)
