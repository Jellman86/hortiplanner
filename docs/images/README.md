# Documentation screenshots

All screenshots in this directory are captured from the running Hortiplanner web application against a throwaway PostgreSQL 18 container seeded only with Hortiplanner's built-in example data (`Demo__Enabled=true`) and three synthetic example seed stock entries. No real nursery, customer, or supplier records are used.

## Regenerating screenshots

Prerequisites: Docker (or Colima on macOS), `.NET 10 SDK`, Node 26, and Playwright Chromium.

From the repository root:

```sh
npm --prefix web ci
npm --prefix web run build
npx --prefix web playwright install chromium
npm --prefix web run docs:screenshots
```

The capture script ([web/scripts/capture-docs.mjs](../../web/scripts/capture-docs.mjs)):

1. Starts a throwaway `postgres:18.6-alpine` container on port `55439` (override with `DOCS_DB_PORT`).
2. Starts `Hortiplanner.Api` on `http://localhost:5209` (override with `DOCS_PORT`) with `Demo__Enabled=true` and `Species__Online=false`.
3. Completes initial owner setup as `Sam Fielding`, loads the built-in example data, and adds three example seed stock records.
4. Captures desktop (`1440 x 900`, 2x scale) and phone (`390 x 920` / `390 x 844`, 2x scale) screenshots with reduced motion enabled and cleans up both the API server and database container on exit.

## Captured screens

| File | Screen | Viewport |
| --- | --- | --- |
| `record-work-desktop-light.png` | **Record work** home screen (light theme) | 1440 x 900 |
| `record-work-desktop-dark.png` | **Record work** home screen (dark theme) | 1440 x 900 |
| `production-desktop-light.png` | **Production** stage filters and tray table | 1440 x 900 |
| `tray-desktop-light.png` | Tabbed tray view (**Overview** on desktop) | 1440 x 900 |
| `tray-phone-light.png` | Phone tray view with **Likely next step** and **More actions** | 390 x 920 |
| `edit-batch-phone-light.png` | 4-step **Edit batch** mobile wizard | 390 x 844 |
| `purchases-desktop-light.png` | **Purchases** list with supplier badges and filters | 1440 x 900 |
| `purchase-detail-desktop-light.png` | Tabbed **Purchase details** (**Overview** and **Invoice**) | 1440 x 900 |
| `seed-stock-desktop-light.png` | **Seed stock** ledger with remaining balances | 1440 x 900 |
| `trace-batch-desktop-light.png` | **Trace a batch** lineage and cost report | 1440 x 900 |
| `plant-health-register-desktop-light.png` | **Plant health register** with CSV exports | 1440 x 900 |
| `figures-desktop-light.png` | **Figures** summary and per-plant table | 1440 x 900 |
| `settings-account-desktop-light.png` | **Settings** > **My account** with appearance and 10 botanical app icons | 1440 x 900 |
