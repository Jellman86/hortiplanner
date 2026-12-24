# Hortiplanner documentation

Hortiplanner is open-source record keeping for small plant nurseries in England and Wales. These guides explain how to deploy it, configure it for your team, and use it day to day.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/record-work-desktop-dark.png">
    <img src="images/record-work-desktop-light.png" alt="Hortiplanner Record work screen on desktop" width="100%">
  </picture>
</p>

## Setup and operations

- [Getting started](setup/getting-started.md): deploy with Docker Compose, finish first-run setup, try example data, and plan backups.
- [Configuration and settings](setup/configuration.md): environment variables, sign-in levels, OpenID Connect, feature toggles, SMTP email and alerts, printers, sensors, API access and MCP, and optional AI settings.
- [Data Protection keys](../src/Hortiplanner.Api/Accounts/README.md): encrypting ASP.NET Core Data Protection keys for production deployments.

## Day-to-day guides

- [Daily work and production](usage/daily-work.md): the Lifecycle Bench, starting batches from Seed store or a supplier invoice (including **For sale**, **Display or seed saving**, and **Personal use** purposes and **Garden bed** containers), recording work on phones and bench tablets, checking tray sizes before finishing **Prick out** or **Pot on**, the Bell's **Alerts** and **Missing details** queues (including single-tap and bulk packet balance checks, botanical name auto-fill, and Xylella checks), offline queues, tray tabs, the 4-step edit batch wizard (with Seed store usage edits), unified plant lifecycles, own-saved seed provenance, linking batches with automatic drawdown, places, repeating jobs, and changing or hiding wrong plant photos.
- [Purchases, invoices, and seed stock](usage/purchases-and-seed-stock.md): managing suppliers, recording purchases with VAT, local and optional AI invoice reading, the Seed store ledger with own-saved seed and parent batch traceability, honest **Check packet** indicators and cost allocation, seed packet photo reading, and linking stock to invoices.
- [UK Plant Passports and plant health](usage/plant-passports.md): received and issued passports, seed lot and APHA seed-marketing/packer registration tracing, country-of-origin growth rules, tray examinations, pest holds, consignments, tracing, the plant health register, and **Inspection readiness** checklists.
- [Printing, costing, selling, and backups](usage/printing-and-costs.md): PDF labels, bench cards, A4 sheets, ZPL and TSPL thermal printers, saved **Label rolls**, an **Adjust and test** page for each printer (status check, sensor calibration, alignment ruler, five-label darkness sweep, sample prints and more printer controls), interactive visual label layouts with soil-tip safe margins, complete PDFs for multi-page package passports, batch costing, trade invoices, the Money seasonal ledger, figures, optional AI finance access, and CSV import/export.

## Reference and project docs

- [Product specification](spec.md): the detailed domain rules, behaviour specification, and roadmap.
- [Changelog](../CHANGELOG.md): notable changes in each release.
- [Contributing guide](../CONTRIBUTING.md): local development, database migrations, Playwright checks, and UI/wording standards.
- [Licence](../LICENSE): GNU Affero General Public License v3.0 or later.

## Where things live in the app

On a desktop screen, top-level places sit in the left sidebar and open onto a row of tabs under the page heading. On a phone, the bottom bar holds **Record**, **+ New**, **Production**, **More** (or **Plants** for staff), and **Settings**. The top bar holds **Search**, **Ask Hortiplanner** (when set up), and the **Needs a look** bell. On a desktop you also open **+ New** from the top bar. The menu shows what you can start with your role and the nursery’s features. **Ask Hortiplanner** opens a panel that keeps your place in the app. See [Ask Hortiplanner](usage/daily-work.md#ask-hortiplanner) for the keyboard shortcut and how to ask about a record. The Ask Hortiplanner panel puts conversation actions beside Close and offers its full page for spend and privacy information.

| Place | Pages inside it | Who sees it |
| --- | --- | --- |
| **Record work** | Scanning, priority alerts, overdue jobs first, **Lifecycle Bench** totals, growing shortcuts and recent activity with seed and module tray layouts, **Do it again**, **Undo**, **Needs a look** (**Alerts** and **Missing details**), and **Jobs** (reached from jobs due or the top-bar bell) | Everyone (**Buying** on the bench and **Jobs** list: owner) |
| **Production** | **Production** (optional **Record supplies used** on a batch, unified plant lifecycles with provenance gaps and plant health holds, filtered by stage or by a place and everything inside it, plus a choice of a rich **List**, equally rich **Cards** and a **Table** in windows at least 1,100 pixels wide), **Trays & bulk work** (trays grouped by stage, filtered to a place and everything inside it, with bulk selection cleared when the place changes, and bulk actions), and **Trace a batch** | Everyone (**Trace a batch**: owner) |
| **Seed store** | **Seed stock** list or cards with packet photos, storage filters, nested boxes, **Put away**, **Sow from this** and **Add seed stock**, plus **Consumables** and **Pot sizes** with optional links to supplier invoices | Everyone can use seed stock. Owners manage supplies, pots and costs. |
| **Plants** | **Plants** catalogue and **Mother plants** | Everyone (**Mother plants**: owner) |
| **Places** | **Places** (fixed sites with greenhouses, benches and maps, with how much is growing in each; a place's page shows its crops, stages and trays, and opens them in **Production**) and **Climate** (greenhouse sensor charts) | Everyone can browse. Owners can move places. |
| **Selling** | **Invoices** and **Customers** | Owner |
| **Buying** | **Purchases** and **Suppliers** | Owner |
| **Plant passports** | **Plant health register** (including **Inspection readiness** and email checklists) and **Consignments** | Owner |
| **Money and figures** | **Money** (sales, purchases and current unpaid balances), **Figures**, and **Costs to fill in** (reached from the bell or **Figures**) | Owner |
| **Settings** | You: **My account**, **About Hortiplanner**. The nursery: **Nursery details**, **Email & alerts**, **Features**, **Map**, **AI assistant**, **Sensors**, **API access**, **Data and backups**. Printing: **Printers**, **Label rolls**, **Labels**. People: **Staff**, **Signing in**, **Bench stations** | Everyone (**My account** and **About Hortiplanner**); owner (all enabled settings) |

Parts of Hortiplanner that a nursery does not use can be hidden under **Settings** > **Features**. Turning a feature off hides its screens without deleting existing records.
