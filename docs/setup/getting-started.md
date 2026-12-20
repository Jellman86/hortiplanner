# Getting started

This guide walks through deploying Hortiplanner with Docker Compose, completing first-run setup, optionally loading example nursery data, and preparing backups for real records.

## Prerequisites

- Docker Engine and Docker Compose on a Linux host, NAS, or local machine.
- A domain name and TLS reverse proxy (such as Caddy, Nginx, or Traefik) if you plan to use passkeys, phone camera scanning over HTTPS, or OpenID Connect (OIDC) sign-in.
- At least 1 GB of RAM for PostgreSQL and the Hortiplanner application container, plus roughly 2 GB of RAM if you also run the optional local OCR container.

> [!NOTE]
> Mobile browsers restrict camera access (for QR code scanning) and WebAuthn passkeys to HTTPS origins (or `localhost`). Plan to run behind HTTPS for everyday phone use.

## 1. Create a Docker Compose file

Create a directory for Hortiplanner and save the following `compose.yaml`. Replace every `change-me` password and set `Passkeys__ServerDomain` to your own hostname.

```yaml
services:
  db:
    image: postgres:18-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: hortiplanner
      POSTGRES_USER: hortiplanner
      POSTGRES_PASSWORD: change-me
    volumes:
      - pgdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U hortiplanner -d hortiplanner"]
      interval: 15s
      timeout: 5s
      retries: 10

  ocr:
    image: ghcr.io/jellman86/hortiplanner-ocr:v0.2.0
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "python", "-c", "from urllib.request import urlopen; urlopen('http://127.0.0.1:8081/health', timeout=2).close()"]
      interval: 30s
      timeout: 5s
      retries: 5

  app:
    image: ghcr.io/jellman86/hortiplanner:v0.2.0
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "127.0.0.1:8080:8080"
    environment:
      ConnectionStrings__Hortiplanner: Host=db;Database=hortiplanner;Username=hortiplanner;Password=change-me
      Passkeys__ServerDomain: nursery.example.com
      TZ: Europe/London
      InvoiceOcr__Url: http://ocr:8081
      Demo__Enabled: "false"

volumes:
  pgdata:
```

Notes on the stack:

- **PostgreSQL 18 volume path:** The official `postgres:18-alpine` image stores data under `/var/lib/postgresql/18/docker`, so mount your persistent volume at `/var/lib/postgresql` rather than `/var/lib/postgresql/data`.
- **Optional OCR sidecar:** The `ocr` container is only needed if you want to read scanned supplier PDFs or photographed invoices. Digital PDFs and manual purchase entry work without it; remove the `ocr` service and `InvoiceOcr__Url` if you do not need OCR.
- **Local HTTP testing:** If you are testing on `http://localhost:8080` without HTTPS, set `Passkeys__ServerDomain: localhost` and `Passkeys__Origin: http://localhost:8080`.
- **Rolling development builds:** Replace `:v0.2.0` with `:dev` if you specifically want the latest development branch build.

## 2. Start the stack and verify health

```sh
docker compose up -d
```

Hortiplanner runs database migrations automatically on startup. Check that the application is ready:

```sh
curl -fsS http://127.0.0.1:8080/api/health
```

You should see `{"status":"ok"}`. The `/api/health/live` endpoint checks liveness without querying PostgreSQL.

## 3. Complete first-run setup

Open Hortiplanner in your browser. On a fresh database, Hortiplanner opens the setup screen so you can create the first owner account (and optionally protect first-time setup with a `Setup__Token` environment variable on a shared network).

Once signed in, start with **Nursery details** and **Features** in **Settings**.

1. **Nursery details:** Add your nursery name, logo, VAT registration number, and UK Plant Passport registration number if you issue passports.
2. **Features:** Turn off any areas your nursery does not use (for example, climate sensors, AI assistant, or invoices).
3. Open **Seed store** and choose **Pot sizes** to add the pots you use and any potting allowances. Choose **Consumables** to add compost, labels or feed. You can leave quantities blank. If you already counted a pot delivery, leave the number blank when linking its invoice in **Buying**. With Plant passports on, check each growing area and use **Inspection readiness** to find any trays still due.
4. **Places:** Create your site, greenhouses, polytunnels, benches, or bays under **Places**.

Once running, the sidebar organises everyday work into **Record work**, **Production**, **Seed store**, **Plants**, **Places**, **Selling**, **Buying**, **Plant passports**, and **Money and figures**, with **Settings** (including **API access** and **AI assistant**) kept separate.

The **+ New** menu is in the top bar on a desk and the bottom bar on a phone. The menu lists all forms available to the signed-in person. **Start something new** on **Record work** shows growing shortcuts and, for owners with Purchases on, **Supplier invoice**. Bench stations show growing work. Turn on **Plant passports** to make the plant health check wizard available.

## 4. Optional: try Hortiplanner with example data

If you are evaluating Hortiplanner on a test instance, set `Demo__Enabled: "true"` in the `app` environment and restart the container.

- On an empty database, **Settings** > **Data and backups** lets you load a full set of realistic example nursery records (plants, trays, purchases, seed stock, passports, invoices, and jobs).
- While `Demo__Enabled` is `true`, **Settings** > **Data and backups** also offers **Clear records** so you can wipe the test data and start fresh.
- Always set `Demo__Enabled: "false"` (or remove it) before recording real nursery data.

## 5. Production checklist: HTTPS, keys, and backups

Before keeping real nursery records in Hortiplanner:

1. **Put a TLS reverse proxy in front of `127.0.0.1:8080`.** Pass `Passkeys__ServerDomain` matching your public or internal HTTPS hostname.
2. **Encrypt Data Protection keys.** Hortiplanner stores ASP.NET Core Data Protection keys in PostgreSQL. Follow [src/Hortiplanner.Api/Accounts/README.md](../../src/Hortiplanner.Api/Accounts/README.md) to mount a PKCS#12 certificate and set `DataProtection__CertificatePath` and `DataProtection__CertificatePassword`. Back up the certificate and its password separately from your database dumps.
3. **Schedule regular PostgreSQL backups.** Use `pg_dump --format=custom` against the `db` container and copy dumps off the host. Hortiplanner's append-only event log makes consistent database dumps straightforward to test and restore.
4. **Export CSV copies when needed.** You can also export nursery data as CSV files from **Settings** > **Data and backups** at any time.

## Optional: enable Ask Hortiplanner

In **Settings** > **AI assistant**, add an OpenRouter API key and choose a model. Check that **AI assistant** is on in **Settings** > **Features**. To verify the setup, choose **Ask Hortiplanner** in the top bar. It opens a panel on the page you are using. The panel’s **Open full page** button takes you to the conversation, spend and privacy information. [Read the daily work guide](../usage/daily-work.md#ask-hortiplanner). Finance sharing is off by default. When it is off, questions from the purchases list or a purchase use only “Buying” as their page context.

## Next steps

- Review [Configuration and settings](configuration.md) for sign-in options, OIDC, thermal printers, and sensors.
- Walk through everyday nursery workflows in [Daily work and production](../usage/daily-work.md).
