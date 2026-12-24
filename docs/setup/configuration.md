# Configuration and settings

Hortiplanner splits configuration into two layers:

- **Deployment settings** passed as container environment variables (database connection, hostname, timezone, optional OCR sidecar, optional OIDC defaults, Data Protection certificate, and evaluation mode).
- **Nursery settings** changed inside the app under **Settings** (nursery details and whether spending on items not for the nursery counts, email and alerts, enabled features, sign-in level, staff accounts, printers, label rolls, label sizes, sensors, maps, and AI assistant).

## Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `ConnectionStrings__Hortiplanner` | Yes | None | PostgreSQL connection string, for example `Host=db;Database=hortiplanner;Username=hortiplanner;Password=...`. |
| `Passkeys__ServerDomain` | Yes | None | Domain name used for WebAuthn passkeys and external sign-in callbacks, for example `nursery.example.com` or `localhost`. |
| `Passkeys__Origin` | No | `https://<Passkeys__ServerDomain>` | Full origin URL used for passkey verification and OIDC redirect URLs. Override this for local HTTP testing (for example `http://localhost:8080`). |
| `TZ` | Recommended | Container UTC | Timezone such as `Europe/London` so dates on daily work, invoices, and plant passports match local nursery time. |
| `Species__MatchPlants` | No | `true` | Match plants that already have a botanical name but no species link in small background groups. Set this to `false` to stop this worker. Existing links, names and care details stay as they are. |
| `Species__Online` | No | `true` | Allow online species searches. With this off, the background matcher can still use saved scientific and accepted names. Leave matching on and set this to `false` for local matching only. |
| `InvoiceOcr__Url` | No | Disabled | Internal URL of the optional `hortiplanner-ocr` sidecar, for example `http://ocr:8081`. Digital PDFs and manual entry work without it. |
| `Setup__Token` | No | None | Optional one-time token required to complete initial owner setup on a fresh database. Unused once an owner exists. |
| `DataProtection__CertificatePath` | Recommended | Unencrypted keys | Path inside the container to a password-protected PKCS#12 (`.pfx`) file used to encrypt Data Protection keys stored in PostgreSQL. See [Accounts README](../../src/Hortiplanner.Api/Accounts/README.md). |
| `DataProtection__CertificatePassword` | With certificate | None | Password for the PKCS#12 certificate file. |
| `Oidc__Authority` | No | None | OpenID Connect issuer URL for shared staff sign-in (for example Authentik or Keycloak). Can also be configured in **Settings** > **Signing in**. |
| `Oidc__ClientId` | With OIDC | None | OIDC client ID. |
| `Oidc__ClientSecret` | With OIDC | None | OIDC client secret. |
| `Oidc__DisplayName` | No | Default sign-in label | Button label shown on the sign-in screen (for example your nursery name). |
| `Oidc__OwnerGroup` | No | None | Optional OIDC group name whose members automatically receive owner permissions. |
| `Demo__Enabled` | No | `false` | Set to `true` only on evaluation deployments to enable loading example data and clearing records in **Settings** > **Data and backups**. Keep `false` for real records. |
| `Email__Disabled` | No | `false` | Set to `true` (for example on staging or backup-restore drills) to block all outgoing SMTP emails, tests, checklists, and scheduled digests cleanly without changing saved settings. |
| `Email__SmtpHost` | No | None | Optional deployment-level SMTP server hostname used when in-app **Settings** > **Email & alerts** has no saved host. |
| `Email__SmtpPort` | No | `587` | Optional deployment-level SMTP port (`587` for StartTLS, `465` for SSL on connect). |
| `Email__SmtpSecurity` | No | `StartTls` | Optional SMTP transport security mode: `StartTls`, `SslOnConnect`, or `None`. |
| `Email__SmtpUsername` | No | None | Optional deployment-level SMTP login username. |
| `Email__SmtpPassword` | No | None | Optional deployment-level SMTP login password (never exposed to browsers). |
| `Email__FromAddress` | No | None | Optional default sender email address when using environment SMTP fallback. |
| `Email__FromName` | No | Nursery name | Optional sender display name for outgoing emails. |
| `Email__DigestWorker` | No | `true` | Set to `false` to disable the background scheduled email digest worker in this container while keeping manual test emails and inspection checklists active. |
| `Typst__Path` | No | `typst` | Path to the Typst binary used for PDF labels and bench cards. Already on `PATH` in the published container image. |

## Sign-in levels and staff access

Configure how staff sign in under **Settings** > **Signing in**, **Staff**, and **Bench stations**:

- **Sign-in levels:** Choose the level that fits how your nursery runs: no login (for a trusted single-user setup), name-tap (on a private network), per-person credentials (passkey, password, or name-tap), or strict sign-in.
- **Staff accounts:** Owners can invite staff, reset access, and choose roles. Staff see **Record work**, **Production**, **Seed store**, **Plants**, **My account**, and **About Hortiplanner**. Business figures, purchase costs, invoices, customers, and nursery settings stay hidden from staff and bench sessions. Staff can open a place from Search or by scanning its label. Only owners can remove place photos.
- **Bench stations:** Pair a shared potting-bench tablet under **Settings** > **Bench stations**. Staff switch quickly with a personal bench PIN, and the tablet layout puts the active tray side by side with its next actions. For [Prick out and Pot on](../usage/daily-work.md), tray sizes appear side by side when there is room. Press **Done** before switching staff to keep the work.
- **OpenID Connect (OIDC):** Connect an existing identity provider either through the `Oidc__*` environment variables or in **Settings** > **Signing in**. Register `<Passkeys__Origin>/signin-oidc` as the redirect URI in your identity provider.

Settings uses the space beside its menu, with related panels side by side where they fit. In **Email & alerts**, the help button beside **Security** explains how to connect to the mail server.

Owners manage **Consumables** and **Pot sizes** under **Seed store**. Staff can record use on a batch without seeing purchase details. Manual entries work with Purchases switched off. Turning Purchases on also allows owners to add sundries from invoices. Back up the database before upgrading. The migration keeps existing pot counts and leaves old batches unchanged. The data export includes supplies and batch inputs.

## Turning features on or off

Open **Settings** > **Features** to hide sections your nursery does not need (such as **Purchases**, **Invoices**, **Passports**, **Costs**, **Climate**, **PlacesMap**, **MotherPlants**, **Jobs**, **TraySales**, **BenchStations**, or **Assistant**).

- Turning a feature off hides its sidebar links, tabs, and related prompts.
- Existing records are preserved in PostgreSQL and reappear if you turn the feature back on later.

## API access and MCP server

Under **Settings** > **API access** (owner only), you can create permanent API tokens so external tools, scripts, and MCP-compatible AI clients can connect to Hortiplanner's REST API or its built-in Streamable HTTP MCP endpoint (`/mcp`) with an `Authorization: Bearer hp_live_...` header.

- **Read only** tokens can call GET, HEAD, and OPTIONS routes and read-only MCP tools (write tools stay hidden from `tools/list`).
- **Read and write** tokens can also enrich suppliers, supplier logos, plants, seed stock (including `confirm_seed_balance` to reconcile remaining balances cleanly), provenance links (`link_batch_source` with automatic sowing-share derivation or `leaveUnmeasured`), and upload original PDF/image purchase receipts (`upload_purchase_receipt`) through MCP and update nursery records under the owner account with full change audit history.
- API tokens can never access account credentials, staff management, nursery settings, external sign-in settings, Ask Hortiplanner keys or spend, sensor keys, map keys, bench stations, or other API tokens. Revoking a token ends access straight away.

## Email & alerts

Open **Settings** > **Email & alerts** *(owner only)* to configure outgoing SMTP mail so Hortiplanner can email pre-inspection checklists and automated alert digests:

- **SMTP configuration and security:** enter your SMTP server hostname, port, security mode (`StartTls`, `SslOnConnect`, or `None`), username, optional password (encrypted at rest using ASP.NET Core Data Protection keys and never sent back to browsers), sender address, and sender display name, or supply deployment defaults through `Email__*` environment variables.
- **Test emails and inspection checklists:** send a test email from **Settings** > **Email & alerts**, or send a formatted pre-inspection readiness checklist directly from **Plant passports** > **Plant health register** > **Inspection readiness** to one or more recipients.
- **Scheduled daily or weekly digests:** turn on scheduled digests, choose `Daily` or `Weekly`, enter recipient addresses, or trigger an immediate digest with **Send summary now**. An email delivery history log tracks every manual, checklist, and digest send.
- **Safety switch for test/restore environments:** setting `Email__Disabled=true` blocks all outgoing mail across test sends, checklists, and background digests.

## Printing and labels

Check the printer resolution and loaded roll before sending a test. Individual passports default to 50 × 25 mm (or 51 × 34 mm pot stickers) and package passports to 100 × 150 mm. Direct printing handles a single page and snaps QR modules and borders to the printer's resolution in dots an inch (203, 300 or 600 dpi). If a package passport needs several pages, Hortiplanner sends nothing to the printer. Open its PDF and print every page.

- **PDF labels and A4 sheets** work out of the box with no printer setup, using the bundled Typst engine. Choose label sizes, linked rolls, soil-tip margins and the order of the fields under **Settings** > **Labels**.
- **Network thermal printers (ZPL and TSPL):** Set up raw TCP thermal printers (typically port `9100`, or `9100` to `9102` through a Raspberry Pi `p910nd` bridge) under **Settings** > **Printers** using the three-step setup wizard, which detects a Zebra printer's model and dots an inch over its two-way connection. Tick which printer prints each kind of label in the table beneath. A kind with no ticks opens as a PDF.
- **Label rolls:** Save the rolls you buy under **Settings** > **Label rolls**, with presets for Bluepoint stick-in soil tags and waterproof pot stickers.
- **Adjust and test:** Open a printer's own page from **Printers** to check its status, choose its roll, calibrate its sensors, line up the print, set its darkness and speed, and print a sample. Only Zebra printers report their model and status.

## Maps and greenhouse sensors

- **Places map:** You can draw greenhouse and bed outlines on your own uploaded nursery photo with no external API key. If you prefer satellite imagery, add your map key under **Settings** > **Map**.
- **Climate sensors:** Create sensor tokens under **Settings** > **Sensors**, then push temperature and humidity readings to `/api/sensor-readings` from your greenhouse probes or Home Assistant automations.

## Optional AI assistant, packet reading, and invoice reading

Under **Settings** > **AI assistant**, owners can connect an OpenRouter API key and choose a model to turn on three optional tools (while **Ask Hortiplanner** is turned on under **Settings** > **Features**):

- **Ask Hortiplanner:** A read-only assistant available from the top bar and from trays, plants, places, photos, seed stock, plant lifecycles, batches, and (for owners) suppliers, purchases, Money, and Figures. It includes built-in documentation help lookup alongside live queries for plants, trays, seed store, lifecycles, mother plants, plant health holds/examinations, suppliers, climate, jobs, and non-financial growing figures. Each person signed in as themselves keeps their own saved conversations and can see their own spend, while the owner sees total spend across everyone.
- **Optional owner-only financial and buying access:** By default, Ask Hortiplanner never sees money, costs, purchases, invoices, or customer names. Under **Settings** > **AI assistant**, the owner can tick **Allow Ask Hortiplanner to read nursery finances and buying records (owner only)** to let their own non-bench sessions ask about the Money seasonal ledger, purchases, unpaid invoices, batch costing figures, issued plant passports, and consignments. Staff accounts and bench PIN sessions can never access financial or buying records, even when this setting is turned on, and customer contact details and staff names are still never sent.
- **Seed packet photo reading:** Prefills plant name, sow-by date, quantity, and packet price from a photograph of a seed packet when starting a new batch or adding seed stock (when the chosen model reads images). On an existing packet, **Read this photo** sends the image for suggestions and **Fill in missing details** saves only blanks. Saving a packet photo needs neither an assistant nor the batch photo feature. Packet photos are stored in the nursery database and included in database backups.
- **Opt-in invoice reading:** Adds **Read an invoice with AI**, **Read with AI**, **Read saved invoice with AI**, **Upload & read with AI** (inside **New plant lifecycle**), and **Try reading with AI instead** alongside standard local invoice reading. Only the invoice document is sent to OpenRouter with `data_collection: "deny"` (scanned PDFs also use OpenRouter's Mistral OCR parser), and nothing is saved until you check the draft. Spend is tracked per person and shares the hourly **Ask Hortiplanner** request limit.

None of these features are enabled unless an owner explicitly supplies an API key and model.

## Personal preferences

Every person can open **Settings** > **My account** to:

- Switch appearance between **Light**, **Dark**, and **Match device**.
- Choose one of 10 botanical app icons for their browser or home-screen web app.
- Upload a profile picture, manage their password, passkeys, and bench PIN, and mute optional sign-in tunes.

![My account screen showing Light, Dark, and Match device appearance controls alongside the 10 selectable botanical app icons](../images/settings-account-desktop-light.png)
