# Hortiplanner

Simple, open-source record keeping for small plant nurseries. Formerly called GrowLog.

Hortiplanner is for the people doing the work. Scan a label, press what happened, and get on with the day. Stock counts, survival figures, plant labels and plant health records come from that, with no separate paperwork.

**Status: early development.** Stage one, for recording work at the nursery, is being finished and is not yet ready for general use. The [product specification](docs/spec.md) describes what is being built.

## What it will do

- Record seeds and plants by greenhouse and bench, from sowing to sale.
- Track how many survive, and why some don't.
- Repeat earlier work with one press, using lists instead of typing.
- Print plant labels and bench cards.
- Keep the records needed for UK plant passports and plant health inspections.
- Keep supplier details and simple records of buying and selling.
- Show greenhouse temperature and humidity from sensors, and places on a map or the nursery's own picture.
- Optionally, answer questions about plants and the nursery's records with an AI model the nursery chooses (Ask Hortiplanner), showing each person what their questions cost.

The first release targets nurseries in England and Wales.

## Try reading a supplier invoice

1. In **Manage**, open **Purchases** and choose **Add a purchase**.
2. Choose **Fill in from an invoice PDF or photo**. You can use a digital PDF, a scanned PDF, or a JPEG, PNG or WebP photo up to 10 MB.
3. Check the supplier, date and reference against the invoice. Check each item, quantity and amount, including any discounts, delivery charges and VAT. Correct any differences in the form before saving.
4. To try the reader without saving a purchase, choose **Clear the form** after checking the draft. You can also stop reading while it is in progress.

Hortiplanner reads the file within its own deployment. If a scan or photo is hard to read, try the supplier’s digital PDF or enter the purchase by hand.

## Technology

ASP.NET Core on .NET 10, PostgreSQL, Svelte 5 and Docker, followed by a native iPhone app.

## Licence

[GNU Affero General Public License v3.0 or later](LICENSE).
