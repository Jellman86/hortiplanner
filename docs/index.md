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
- [Configuration and settings](setup/configuration.md): environment variables, sign-in levels, OpenID Connect, feature toggles, printers, sensors, and optional AI settings.
- [Data Protection keys](../src/Hortiplanner.Api/Accounts/README.md): encrypting ASP.NET Core Data Protection keys for production deployments.

## Day-to-day guides

- [Daily work and production](usage/daily-work.md): starting batches, recording work on phones and bench tablets, offline queues, tray tabs, editing and linking batches, places, and repeating jobs.
- [Purchases, invoices, and seed stock](usage/purchases-and-seed-stock.md): managing suppliers, recording purchases with VAT, local and optional AI invoice reading, the seed stock ledger, and linking stock to invoices.
- [UK Plant Passports and plant health](usage/plant-passports.md): received and issued passports, country-of-origin growth rules, tray examinations, pest holds, consignments, tracing, and the plant health register.
- [Printing, costing, selling, and backups](usage/printing-and-costs.md): PDF labels, bench cards, A4 sheets, ZPL/TSPL thermal printers, batch costing, invoices, till totals, figures, and CSV import/export.

## Reference and project docs

- [Product specification](spec.md): the detailed domain rules, behaviour specification, and roadmap.
- [Changelog](../CHANGELOG.md): notable changes in each release.
- [Contributing guide](../CONTRIBUTING.md): local development, database migrations, Playwright checks, and UI/wording standards.
- [Licence](../LICENSE): GNU Affero General Public License v3.0 or later.

## Where things live in the app

On a desktop screen, top-level places sit in the left sidebar and open onto a row of tabs under the page heading. On a phone, the bottom bar holds **Record**, **New batch**, **Production**, **More** (or **Plants** for staff), and **Settings**.

| Place | Pages inside it | Who sees it |
| --- | --- | --- |
| **Record work** | Daily scanning and work shortcuts, recent activity, **Do it again**, **Undo**, and **Jobs** (reached from jobs due or the top-bar bell) | Everyone (**Jobs** list: owner) |
| **Production** | **Production** (trays grouped by stage), **Seed stock**, **Trace a batch**, **Plant health register** | Everyone (**Trace a batch** and **Plant health register**: owner) |
| **Plants** | **Plants** catalogue and **Mother plants** | Everyone (**Mother plants**: owner) |
| **Places** | **Places** (nested sites, greenhouses, benches, maps) and **Climate** (greenhouse sensor charts) | Owner |
| **Selling** | **Invoices**, **Customers**, and **Consignments** | Owner |
| **Buying** | **Purchases** and **Suppliers** | Owner |
| **Money and figures** | **Money**, **Figures**, and **Costs to fill in** (reached from the bell or **Figures**) | Owner |
| **Settings** | **My account**, **Nursery details**, **Features**, **Map**, **Pot sizes**, **AI assistant**, **Sensors**, **Printers**, **Labels**, **Staff**, **Signing in**, **Bench stations**, **Data and backups**, **About Hortiplanner** | Everyone (**My account** and **About Hortiplanner**); owner (all enabled settings) |

Parts of Hortiplanner that a nursery does not use can be hidden under **Settings** > **Features**. Turning a feature off hides its screens without deleting existing records.
