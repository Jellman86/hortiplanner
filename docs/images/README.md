# Pictures for the guides

The guides use every picture in this folder. They're taken from the real app, running on a throwaway database with made-up example records. Never put a real nursery's records in a picture.

The `mobile-review/` folder is different. It holds seven early design drawings for an [old plan](../superpowers/plans/2026-12-22-nursery-workflows.md), not pictures of the app.

## Take the pictures again

Do this whenever a screen in one of the pictures changes. You need Docker, the .NET 10 SDK, Node 26 and Typst.

From the main folder of the repository:

```sh
npm --prefix web ci
npm --prefix web run build
npm --prefix web exec playwright install chromium
npm --prefix web run docs:screenshots
```

[capture-docs.mjs](../../web/scripts/capture-docs.mjs) starts its own database and its own copy of Hortiplanner, sets up an invented nursery, takes the pictures, then removes everything it started. It stops with an error if the dark picture isn't dark. It uses ports 55439 and 5209. Set `DOCS_DB_PORT` or `DOCS_PORT` to use others.

Look at each picture before you commit it.

## The pictures

Computer pictures are 1440 by 900, and phone pictures are 390 by 844. All are saved at twice that size.

| Picture | What it shows | Used in |
| --- | --- | --- |
| `record-work-desktop-light.png`, `record-work-desktop-dark.png` | The first screen on a computer | README and the list of guides |
| `get-ready-desktop-light.png` | The **Get your nursery ready** card | Getting started |
| `record-work-phone-light.png` | The first screen on a phone | Everyday work |
| `tray-phone-light.png` | A tray's page on a phone | Everyday work |
| `production-desktop-light.png` | **Production** as a table | Everyday work |
| `needs-a-look-desktop-light.png` | The list behind the bell | Running the nursery |
| `supplier-invoice-desktop-light.png` | One supplier's invoice | Buying and the Seed store |
| `seed-store-desktop-light.png` | The **Seed store** | Buying and the Seed store |
| `where-we-stand-desktop-light.png` | **Where we stand** | Plant passports and plant health |
| `print-labels-desktop-light.png` | **Print labels on A4** | Printing labels, and what plants cost |
| `money-desktop-light.png` | **Money** | Selling and money |
| `social-preview.png` | 1280 by 640 picture shown when someone shares a link to the repository | Uploaded by hand in the repository's GitHub settings (GitHub has no other way). Make it again from [social-preview.html](../../web/scripts/social-preview.html) with `npm --prefix web run make:social-preview`. |
