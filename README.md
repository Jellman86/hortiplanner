<p align="center">
  <img src="web/public/icon-192.png" alt="Hortiplanner app icon: a cream letter H on dark green, with a seedling growing from its crossbar" width="128" height="128">
</p>
<h1 align="center">Hortiplanner</h1>
<p align="center"><strong>Simple, open-source record keeping for small plant nurseries.</strong></p>
<p align="center">
  <a href="docs/index.md">Guides</a> &bull;
  <a href="#quick-start">Quick start</a> &bull;
  <a href="docs/spec.md">Product specification</a> &bull;
  <a href="CHANGELOG.md">Change log</a>
</p>
<p align="center">
  <a href="https://github.com/Jellman86/hortiplanner" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Hortiplanner-Star%20on%20GitHub-2D4F40?style=for-the-badge&labelColor=233D32&color=2D4F40&logo=github&logoColor=F7F3EA" alt="Star Hortiplanner on GitHub">
  </a>
</p>

Hortiplanner is for the people doing the work at the potting bench. Scan a label, press what happened, and get on with the day. Your stock counts, labels and plant passport records come from that work, so there's no separate paperwork.

It's made for small nurseries in England and Wales. Scotland and Northern Ireland have different plant health rules, and it doesn't cover them. If your nursery is somewhere else, you can switch off **UK plant passports** and use the rest. Money is always in pounds.

> [!NOTE]
> This is an early version. The latest release is `v0.2.0`. The guides describe the next one, so some names in them are newer than the release. Make backups, and test them, before you rely on it.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/record-work-desktop-dark.png">
    <img src="docs/images/record-work-desktop-light.png" alt="The first screen in Hortiplanner, with a box for scanning a tray label and buttons for starting new work" width="100%">
  </picture>
</p>
<p align="center"><sub>The pictures show made-up example records.</sub></p>

## What it does

- **Everyday work:** record sowing, pricking out, moving, losses and sales by scanning a tray's label. It keeps working when the greenhouse has no signal.
- **Growing:** follow every batch from seed packet or cutting to sale, and see what's on each bench.
- **Seed store:** know what seed you have, where it is, and when to sow it by.
- **Buying:** put in a supplier's invoice once, from a PDF or a photo. Seed, plants and costs all come from it.
- **Plant passports and plant health:** see what the law asks for today, make plant passports, and be ready when an inspector visits.
- **Labels:** print tray, bench and plant labels on ordinary sticker sheets or on a label printer.
- **Selling and money:** write invoices, put in the day's takings, and see which plants pay their way.
- **Ask Hortiplanner:** if you choose to set it up, ask questions about your records in your own words.

## Guides

Start with [the guides](docs/index.md). If you're setting Hortiplanner up, go straight to [Getting started](docs/setup/getting-started.md).

## Quick start

You need [Docker](https://docs.docker.com/get-docker/) with Docker Compose.

1. Follow steps 1 and 2 of [Getting started](docs/setup/getting-started.md#1-make-the-settings-file). They give you a settings file to copy, and the command that starts Hortiplanner.
2. Open `http://localhost:8080` and make your owner account.
3. Follow the **Get your nursery ready** card on the first screen.

Before you use it for real, do [step 6](docs/setup/getting-started.md#6-get-ready-for-real-use): a web address for phones, and backups.

These images are published for each release, and as `:dev` for the version being worked on:

- `ghcr.io/jellman86/hortiplanner` is Hortiplanner itself. It needs PostgreSQL 18.
- `ghcr.io/jellman86/hortiplanner-ocr` reads scanned invoices and photos on your own server. You don't have to use it.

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
