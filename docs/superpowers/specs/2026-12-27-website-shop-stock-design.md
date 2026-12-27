# Keeping the website's shop stock right

Status: the outline below was agreed with the owner on 27 December 2026. This document is for the owner to approve before any building starts.

## Why

The nursery's website runs on WooCommerce. When its shop opens, the number of plants it offers must match what is ready on the benches. Typing counts into two places would go wrong within a week. Worse, a plant could be sold online that has already gone, or that is still a seedling.

Hortiplanner already knows what is in every tray, which trays are ready for sale and which are on a plant health hold. So Hortiplanner keeps the count and tells the website.

## Goals

- The website never offers a plant that isn't ready for sale.
- A website order reserves plants straight away in Hortiplanner's figures.
- Every plant sold online is traced to the tray and batch it came from.
- Hortiplanner stays private. The website never holds a key to it.
- If either side is down, both carry on, and the counts put themselves right afterwards.

## Not doing

- Delivery. The first version is for orders collected from the nursery.
- Writing descriptions, choosing photos or publishing product pages. That stays in WordPress.
- Reading sales from a card till. Sales at the nursery are recorded from the tray, as now.
- Copying customers into Hortiplanner.
- Refunding or cancelling orders from Hortiplanner. Do that on the website.
- Shops other than WooCommerce.

**It would be a failure if** staff had to do extra work for every sale, or if someone had to check the two counts against each other by hand.

## What people see

### Settings, Website shop (owner)

The owner enters the website's address and a WooCommerce key, then presses **Test the connection**. The key is never shown again. The page says when the website was last updated, and has **Pause** and **Disconnect** buttons.

### A plant's page: Sell on the website (owner)

One row for each pot size the plant has a price in:

    Lavender 'Hidcote'

    2L pot    £6.50    34 ready · 3 reserved · 31 on the website    [Take off the website]
    9cm pot   £2.50    Not on the website                           [Put on the website]

**Put on the website** offers two choices:

- **Make a new page.** Hortiplanner creates a hidden draft in WooCommerce with the name, price, count and label details it knows. Someone then adds a description and photos in WordPress and publishes it.
- **Use a page that's already there.** Hortiplanner finds it by its product code (SKU) and shows both names to check before linking.

After that Hortiplanner only ever changes the price and the count. Anything written in WordPress is left alone.

**Keep some back** holds a number of plants off the website, in case a sale at the nursery is recorded late. It starts at 0.

### Website orders (everyone who records work)

    Order 1042 · paid · waiting to be picked
      2 × Lavender 'Hidcote', 2L     [Choose a tray]
      1 × Rosemary, 1L               [Choose a tray]

**Choose a tray** suggests the tray that has been ready longest, and scanning a tray's label also works. One line can be filled from several trays. When every line is filled, **Handed over** records the sale and marks the order complete on the website.

The customer's name is fetched from the website when the order is opened, so staff can check it. It is never saved in Hortiplanner.

### Needs a look

- "Order 1042 needs 3 Lavender, but only 2 are ready."
- "Order 1042 was marked complete on the website, but nobody said which tray the plants came from."
- "The website's stock hasn't been updated since 9:40 this morning."
- "Order 1051 is for delivery. Hortiplanner only handles collection, so please deal with it on the website."

### Selling from a tray at the nursery

This doesn't change. If the sale would use plants reserved for a website order, the screen says so and asks before going ahead. A sale sent later from a phone without a signal goes through the usual checks, but isn't refused because of a reservation. Needs a look then reports any shortage.

## The count

    ready for sale  −  reserved  −  kept back  =  on the website   (never below 0)

**Ready for sale** adds up every tray that is all of these:

- its latest stage is Ready;
- its batch is for sale, not for display, seed saving or personal use;
- it isn't on a plant health hold, including one inherited from a parent batch;
- it has been counted;
- it holds the right plant in the right pot size.

**Reserved** is every plant on a website order that is paid or on hold, less any refunded, and not yet handed over. WooCommerce holds stock for unpaid baskets itself, so those are not counted here.

An order that is marked complete on the website without a hand-over stays reserved. Otherwise the plants would look free to sell again.

## Decisions

- **Hortiplanner does all the talking.** It calls WooCommerce's standard API every two minutes, and straight after a change that affects stock. The website never calls Hortiplanner, so Hortiplanner needs no public address and no WordPress plugin is needed.
- **One product for each plant in each pot size**, matched by SKU. Hortiplanner gives new ones a code such as `HP-000123`.
- **Changes are sent as differences, not totals.** Each update reads the website's count, then the orders, then sends the difference. If an order arrives in the middle, sending a total would wipe out its reduction and oversell. With a difference, the worst case is one plant too few until the next update. WooCommerce supports this as `inventory_delta`.
- **Handing over is the sale.** It writes one `Sold` event with `sale: "website"`, the order number, the price of each and the VAT rate, using the same checks and locks as a sale from a tray. The event holds no personal data, because events can't be erased. Undoing a hand-over puts the plants back in reserve and asks someone to reopen the order on the website.
- **Takings are dated on the day of hand-over.** Payment may have been taken earlier. The website's own reports remain the record of payments.
- **A hand-over counts once.** Pressing twice, or losing the signal halfway, must not sell the plants twice. If the website can't be reached, the sale is stored and the order is marked complete on the next update.
- **Prices go one way,** from Hortiplanner to the website. A price changed in WooCommerce is put back at the next update, and the plant's page says so.
- **The key does as little as possible.** It belongs to a WordPress user made for this, who can only manage products and orders. It is encrypted at rest like the email password, never returned by the API, and out of reach of Hortiplanner's own API tokens.
- **A restored copy must not touch the live shop.** `WebsiteShop__Disabled=true` stops every call, like `Email__Disabled`. Use it in restore drills and test copies.

## Approaches considered

1. **Hortiplanner updates the website (chosen).** Nursery records stay private, there is one place to look when something is wrong, and other nurseries using WooCommerce can use it too. The cost is a delay of up to two minutes before Hortiplanner hears of an order. WooCommerce reduces its own count at once, so this can't oversell between two website customers.
2. **A WordPress plugin that reads Hortiplanner.** Updates could be instant, but the public website would hold a key to nursery records and Hortiplanner would have to be reachable from it. It is also a second codebase to maintain.
3. **Let Square keep the count.** Square can keep a till and a website in step. It knows nothing about trays, readiness, health holds or batches, so someone would still copy counts across, and traceability would be lost.

## What it adds to Hortiplanner

| Part | Holds |
| --- | --- |
| `WebsiteShop` settings | address, encrypted key, paused or not, last successful update, last problem |
| `WebsiteListing` | plant, pot size, WooCommerce product number, SKU, number kept back, last count and price sent |
| `WebsiteOrder` and lines | order number, status, listing, quantity, refunded quantity, unit price, hand-over event. No names, addresses or emails |
| `SaleSource.Website` | so Figures and Costs show website sales separately |
| `WebsiteShopWorker` | the two-minute update, following the pattern of `EmailDigestWorker` |

One update, in order. Only one runs at a time.

1. Read the website's count and price for each listing.
2. Read orders changed since the last successful update, with ten minutes of overlap. Save them by order number, so reading one twice changes nothing.
3. Work out each count, using the same readiness and hold rules as the rest of Hortiplanner.
4. Send only what differs, in batches.
5. Send any "order complete" that is waiting.
6. Record the time, or the problem. After an hour without success, raise it in Needs a look.

If a website count moves for a reason Hortiplanner doesn't know, such as someone typing over it, the next update puts it right.

## Building it

Each stage is a pull request that works on its own.

| Stage | Delivers | Proof it works |
| --- | --- | --- |
| 1. Counting | The count for each plant and pot size, shown on the plant's page. No connection yet | Tests for every readiness rule: held, inherited hold, uncounted, wrong purpose, wrong pot size, undone Ready, partly sold tray |
| 2. Connecting | Settings page, encrypted key, connection test, `WebsiteShop__Disabled` | The key never appears in a response, export or log. API tokens and staff are refused |
| 3. Listing | Put on, link and take off. Price and count sent | Against a real WooCommerce test copy: an order placed between reading and sending never oversells |
| 4. Orders | Reading orders, reserving, alerts, the warning on tray sales | Cancelled, refunded, part-refunded, on hold, completed elsewhere, read twice, website down for a day |
| 5. Handing over | Choosing trays, the sale, marking complete, undo, figures | Pressed twice, signal lost, website down, several trays, tray on hold. Trace a batch finds the order number |
| 6. Trial | Runs against the live website while its shop is still closed | A week of nursery work with the counts compared daily, then one real order collected and refunded |

Each stage also updates the usage docs, the help text and Ask Hortiplanner, as `AGENTS.md` requires.

### Before starting

- Merge the fixes from the full review (#237). Batches A to D change how sales, counts, Ready and plant passports work, so building first would mean doing it twice. COR-05 in #240 matters most, because a late sale can currently take more than a tray held.
- Record prices for each pot size and mark trays ready. Until then there is nothing to send.
- WooCommerce's Square plugin can also manage stock. Its product sync must stay off, or two systems would fight over the count.

## Still to find out

- **Do plants paid for online and then collected need a plant passport?** The nursery is asking APHA. If they do, stage 5 must issue one before **Handed over** can be pressed.

## Left to the builder

- Exact wording, following "Words on screen" in CONTRIBUTING.md.
- Where Website orders sits in the menu, and how it looks on a phone.
- How label details such as hardiness map to the website's product attributes.
