# Configuration and settings

Hortiplanner splits configuration into two layers:

- **Deployment settings** passed as container environment variables (database connection, hostname, timezone, optional OCR sidecar, optional OIDC defaults, Data Protection certificate, and evaluation mode).
- **Nursery settings** changed inside the app under **Settings** (nursery details, enabled features, sign-in level, staff accounts, printers, label sizes, sensors, maps, and AI assistant).

## Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `ConnectionStrings__Hortiplanner` | Yes | None | PostgreSQL connection string, for example `Host=db;Database=hortiplanner;Username=hortiplanner;Password=...`. |
| `Passkeys__ServerDomain` | Yes | None | Domain name used for WebAuthn passkeys and external sign-in callbacks, for example `nursery.example.com` or `localhost`. |
| `Passkeys__Origin` | No | `https://<Passkeys__ServerDomain>` | Full origin URL used for passkey verification and OIDC redirect URLs. Override this for local HTTP testing (for example `http://localhost:8080`). |
| `TZ` | Recommended | Container UTC | Timezone such as `Europe/London` so dates on daily work, invoices, and plant passports match local nursery time. |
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
| `Typst__Path` | No | `typst` | Path to the Typst binary used for PDF labels and bench cards. Already on `PATH` in the published container image. |

## Sign-in levels and staff access

Configure how staff sign in under **Settings** > **Signing in**, **Staff**, and **Bench stations**:

- **Sign-in levels:** Choose the level that fits how your nursery runs: no login (for a trusted single-user setup), name-tap (on a private network), per-person credentials (passkey, password, or name-tap), or strict sign-in.
- **Staff accounts:** Owners can invite staff, reset access, and choose roles. Staff see **Record work**, **Production** (including **Seed stock**), **Plants**, **My account**, and **About Hortiplanner**. Business figures, purchase costs, invoices, customers, and nursery settings stay hidden from staff and bench sessions.
- **Bench stations:** Pair a shared potting-bench tablet under **Settings** > **Bench stations**. Staff switch quickly with a personal bench PIN, and the tablet layout puts the active tray side by side with its next actions.
- **OpenID Connect (OIDC):** Connect an existing identity provider either through the `Oidc__*` environment variables or in **Settings** > **Signing in**. Register `<Passkeys__Origin>/signin-oidc` as the redirect URI in your identity provider.

## Turning features on or off

Open **Settings** > **Features** to hide sections your nursery does not need (such as **Purchases**, **Invoices**, **Passports**, **Costs**, **Climate**, **PlacesMap**, **MotherPlants**, **Jobs**, **BenchStations**, or **Assistant**).

- Turning a feature off hides its sidebar links, tabs, and related prompts.
- Existing records are preserved in PostgreSQL and reappear if you turn the feature back on later.

## Printing and labels

- **PDF labels and A4 sheets** work out of the box with no printer setup, using the bundled Typst engine. Configure label and bench card dimensions under **Settings** > **Labels**.
- **Network thermal printers (ZPL and TSPL):** Add raw TCP thermal printers (typically port `9100`) under **Settings** > **Printers** so container and plant labels print directly from the bench.

## Maps and greenhouse sensors

- **Places map:** You can draw greenhouse and bed outlines on your own uploaded nursery photo with no external API key. If you prefer satellite imagery, add your map key under **Settings** > **Map**.
- **Climate sensors:** Create sensor tokens under **Settings** > **Sensors**, then push temperature and humidity readings to `/api/sensor-readings` from your greenhouse probes or Home Assistant automations.

## Optional AI assistant, packet reading, and invoice reading

Under **Settings** > **AI assistant**, owners can connect an OpenRouter API key and choose a model to turn on three optional tools (while **Ask Hortiplanner** is turned on under **Settings** > **Features**):

- **Ask Hortiplanner:** A read-only assistant available from the top bar and from trays, plants, places, and photos. Each person keeps their own saved conversations and can see their own spend, while the owner sees total spend across everyone.
- **Seed packet photo reading:** Prefills plant name, sow-by date, quantity, and packet price from a photograph of a seed packet when starting a new batch (when the chosen model reads images).
- **Opt-in invoice reading:** Adds **Read an invoice with AI**, **Read with AI**, **Read saved invoice with AI**, and **Try reading with AI instead** alongside standard local invoice reading on **Purchases**. Only the invoice document is sent to OpenRouter with `data_collection: "deny"` (scanned PDFs also use OpenRouter's Mistral OCR parser), and nothing is saved until you check the draft. Spend is tracked per person and shares the hourly **Ask Hortiplanner** request limit.

None of these features are enabled unless an owner explicitly supplies an API key and model.

## Personal preferences

Every person can open **Settings** > **My account** to:

- Switch appearance between **Light**, **Dark**, and **Match device**.
- Choose one of 10 botanical app icons for their browser or home-screen web app.
- Upload a profile picture, manage their password, passkeys, and bench PIN, and mute optional sign-in tunes.

![My account screen showing Light, Dark, and Match device appearance controls alongside the 10 selectable botanical app icons](../images/settings-account-desktop-light.png)
