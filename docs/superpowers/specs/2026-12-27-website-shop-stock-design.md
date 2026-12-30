# Keeping stock, the website and the till in step

Status: revised on 27 December 2026 after the owner asked for changes to go both ways, an available stock screen, sales on the timeline and payments tied to stock, then corrected after a review by a second model (Gemini Neon). It is for the owner to approve before any building starts.

## Why

The nursery will sell the same plants in two places: the WooCommerce shop on its website and a card till at the nursery. Both must sell from what is really ready on the benches. Typing counts into each would go wrong within a week, and a plant could be sold online that has already gone, or that is still a seedling.

Hortiplanner already knows what is in every tray, which trays are ready and which are on a plant health hold. So there is one stock figure, in Hortiplanner. The website and the till both sell from it, and what happens in either comes back to it.

## Goals

- One screen in Hortiplanner shows what is available to sell, and where the rest has gone.
- The website never offers a plant that isn't ready for sale.
- A website order, a till sale, a cancellation or a refund reaches Hortiplanner without anyone typing it in.
- An administrator can make an everyday change in the place they happen to be, and the other side follows.
- Every plant handed over for a website order is traced to its tray and batch, and every sale shows on the crop's timeline.
- Hortiplanner stays private. The website never holds a key to it.
- If any side is down, the others carry on and the figures put themselves right afterwards.

## Not doing

- Delivery. The first version is for orders paid online and collected from the nursery.
- Pay on collection. The same plants would arrive once as a website order and again as a till sale.
- Writing descriptions, choosing photos or publishing product pages. That stays in WordPress.
- Taking payments, giving refunds or holding card details. The payment provider and the website do that, and Hortiplanner follows.
- Products with a choice of sizes on one page (WooCommerce's variable products). Each plant in each pot size has its own page.
- Copying customers into Hortiplanner.
- Shops other than WooCommerce. The till depends on the provider the owner chooses.

**It would be a failure if** staff had to do extra work for every sale, or if someone had to check the figures against each other by hand.

## What people see

### Available to sell (everyone who records work)

A new view in Production, with one row for each plant in each pot size:

    Available to sell                                     [Search]  [Place]

    Lavender 'Hidcote', 2L          £6.50
    31 available      36 ready · 3 reserved · 2 sold at the till, tray not said
    On the website: 31, updated 2 minutes ago             [Open]

    Rosemary, 1L                    £4.00
    0 available       12 ready · 12 on a plant health hold
    On the website: 0, sold out

**Open** shows the trays behind the figure and where they are, the orders holding plants, recent sales, and why any plants aren't on the website: not counted, only a rough count such as "about 30", on hold, not for sale, or no price.

The owner can also **Put on the website**, **Take off the website**, change the price and set **Keep some back**, which holds a number of plants off the website. It starts at 0.

**Put on the website** offers two choices:

- **Make a new page.** Hortiplanner creates a hidden draft in WooCommerce with the name, price, count and label details it knows. Someone then adds a description and photos in WordPress and publishes it.
- **Use a page that's already there.** Hortiplanner finds it by its product code (SKU) and shows both names to check before linking.

### Website orders (everyone who records work)

    Order 1042 · paid · waiting to be picked
      2 × Lavender 'Hidcote', 2L     [Choose a tray]
      1 × Rosemary, 1L               [Choose a tray]

**Choose a tray** suggests the tray that has been ready longest, and scanning a tray's label also works. One line can be filled from several trays. When every line is filled, **Handed over** records the sale and marks the order complete on the website.

An order can hold things Hortiplanner doesn't track, such as compost or a voucher. They are listed so staff can hand them over, and don't need a tray.

The customer's name is fetched from the website when the order is opened, so staff can check it. Only the name is fetched, and it is never saved. If the website can't be reached, the order can still be handed over by its number. This is an exception to the rule that only the owner sees anything about customers, and `docs/spec.md` must say so.

**Open on the website** takes the owner to the order in WooCommerce, to cancel or refund it.

### Till sales (everyone who records work)

A sale at the till lowers the available figure by itself. Hortiplanner then needs to know which tray the plants left:

- If every ready plant of that kind and pot size came from one batch and is in one tray, it records the sale from that tray. Nobody has to do anything.
- Otherwise the sale joins a short list: "Which trays did today's till sales come from?" Sales of the same plant are added together, the tray that has been ready longest is suggested, and one press accepts the whole list. It can wait until the end of the day.

Hortiplanner never picks between batches without a person agreeing, because the trace would then be a guess.

### The timeline

Every sale appears on its crop's timeline with the other work:

    27 Dec   Sold 2 on the website, order 1042 · £13.00 · Greenhouse 2
    27 Dec   Sold 5 at the till · £32.50 · Greenhouse 2
    29 Dec   1 returned, order 1042 · Returns tray, Greenhouse 1

Staff see the number sold. Only people who can see costs see the money, here and in a tray's history. Figures and Costs show nursery, website and till sales separately. A sale waiting for its tray shows on Available to sell, because Hortiplanner doesn't yet know which crop's timeline it belongs on.

### Settings, Selling (owner)

The owner enters the website's address and a WooCommerce key. The till is connected later by signing in to the provider. Each has **Test the connection**, **Pause** and **Disconnect**, and says when it last updated. Keys are never shown again.

Orders finished before the website was connected are ignored. If the website or till already has a product with the same SKU, it is linked, not added twice.

## What changes where

| Someone does this | in Hortiplanner | on the website | at the till |
| --- | --- | --- | --- |
| Sells a plant | Available falls. Website follows | Reserved in Hortiplanner until handed over | Available falls. Website follows |
| Marks a tray ready, counts it, loses plants or puts it on hold | Website follows | – | – |
| Changes a price | Website and till follow | Hortiplanner and the till follow | Hortiplanner and the website follow |
| Runs an offer | – | Offer prices belong to the website and are left alone | One-off prices are recorded as what was taken |
| Types a different stock number | Counts the tray, as now | See "A stock number typed on the website" | Not used. The till's own stock tracking stays off |
| Hands an order over | Website order is completed | Asks which tray the plants came from | – |
| Cancels or refunds a website order | Opens the order on the website | Plants are released, or Hortiplanner asks if they came back | – |
| Refunds a till sale | – | – | Takings are corrected, and Hortiplanner asks if the plants came back |
| Hides or deletes a product page | – | The plant shows as not on the website | – |
| Archives a plant or pot size, or removes its price | Website count goes to 0, with a note in Needs a look | – | – |

### Prices

Hortiplanner remembers the last price both sides agreed on, so it can tell who changed it.

- Only one side changed: the other follows, and the plant's page says where the change was made.
- Both changed to different prices: nothing is sent. Needs a look shows both and the owner chooses.
- A price from outside waits for the owner to agree if it is zero, or is more than a quarter away from the last price the owner set or agreed in Hortiplanner. Measuring from that price, not from the last change, stops many small steps adding up to a large one.
- If more than five prices change on the website in a day, the rest wait too.

A slip or a break-in on the website could otherwise reprice the till. Offer prices are never copied: only WooCommerce's regular price is read or written.

### A stock number typed on the website

A bare number doesn't say which tray changed, so it can't be written into the records as a count. But the person meant something by it.

- **A lower number is obeyed at once.** Hortiplanner keeps the difference back from sale, and asks: "Someone changed Lavender 'Hidcote' from 31 to 25 on the website." The answers are **Count the trays**, **Keep 6 back** and **Put the 6 back on sale**.
- **A higher number is not obeyed.** Hortiplanner can't sell plants it doesn't know are ready. It puts the number back and offers **Count the trays**.

WooCommerce records how many plants each order took from its stock, and how many went back. Hortiplanner adds those up, so it can tell a typed number from an order. "How the count is sent" has the rule.

## The figure

    ready  −  reserved  −  sold at the till, tray not said  −  kept back  =  available   (never below 0)

**Ready** adds up every tray that is all of these:

- its latest stage is Ready;
- its batch is for sale, not for display, seed saving or personal use;
- it isn't on a plant health hold, including one inherited from a parent batch;
- it has been counted exactly. A rough count is shown on the screen but not offered online, because people pay before they collect;
- it holds the right plant in the right pot size.

**Reserved** is every plant on a website order that is paid or on hold, less any refunded, and not yet handed over. WooCommerce holds stock for unpaid baskets itself, so those are not counted here. An order marked complete on the website without a hand-over stays reserved. Otherwise the plants would look free to sell again.

## Payments

### Website payments

WooCommerce deals with the payment provider, whichever is chosen. Hortiplanner follows the order's state, not the provider:

| The payment | The order becomes | The stock |
| --- | --- | --- |
| Not finished, or failed | Pending or failed | Nothing reserved in Hortiplanner |
| Being checked | On hold | Reserved |
| Paid | Processing | Reserved, waiting to be picked |
| Cancelled | Cancelled | Released |
| Refunded in full | Refunded | All its plants are released if not yet handed over |
| Refunded for some plants | A refund on the order | Those plants are released if not yet handed over |
| Some money back, no plants named | A refund on the order | Nothing changes |
| Failed, then paid on a second try | The same order, now processing | Reserved. An order is always read again, never skipped because its number is known |

So changing the online provider later changes nothing in Hortiplanner.

### The till

Till sales don't pass through WooCommerce, so Hortiplanner reads them from the provider. Square is described here because the infrastructure notes chose it. The owner is settling the provider, and another one must be checked for the same things before stage 8: a list of sales with the items sold, refunds, and a way to add items.

- Hortiplanner adds each plant and pot size to the till as an item, with its price and SKU. Staff tap or scan it.
- It reads finished sales every two minutes, with the items, number and price of each.
- An amount typed in with no item counts towards the day's takings, but can't change stock. Needs a look says how many there were that week.
- **Website payments also appear in Square.** One is left out only if its payment number, its order number and its amount all match an order on the website. Anything that matches only partly is shown in Needs a look and doesn't change stock. A break-in on the website must not be able to hide a real till sale.
- Once the till is connected, **Sell** on a tray is only for sales that don't go through the till, and says so. If both were used for one sale, the plants would be taken off twice.
- Daily till totals then come from the till and can't be typed in for those days. Days with more refunds than sales are allowed. Cash should be rung through the till app too, so it is counted in the same place.

### Refunds and disputes

Giving money back and getting plants back are two different things, so they are recorded separately.

- **Refunds are made on the website or at the till, not in Hortiplanner.** Moving money stays in one place, and a lost reply can't cause a second refund. Hortiplanner reads the refund and takes it off the takings, whether or not any plants came back.
- If the plants had already gone, Hortiplanner asks whether they came back: **Yes**, **Thrown away** or **The customer kept them**.
- **Yes** puts them in a returns tray for their batch, not marked ready. They go back on sale when someone has looked at them and marks them ready. They must not go straight into a tray that is on sale, and must not use the plant health hold, which would stop the whole batch and tell staff to contact APHA.
- WooCommerce doesn't refund an order that is only marked cancelled. If a paid order is cancelled with no refund, Needs a look says so.
- A disputed card payment appears in Needs a look with the date to answer by, and a link to the provider. Stock doesn't change.

### Checking the money

Each day Hortiplanner compares the website orders and till sales it knows about with the payments and refunds the provider lists, and shows any that are on only one side. It shows the provider's fees beside the takings. The provider's reports remain the record for the accounts.

**Money** and its download add up till totals and invoices today, so website sales and refunds must be added to both. Until the till is connected, typed daily till totals must leave out website payments, and the box says so.

Website takings are dated on the day of payment. For VAT, [payment before collection sets the date](https://www.gov.uk/guidance/vat-guide-notice-700). The plants are dated on the day of hand-over. The accountant should confirm this.

## Needs a look

- "Order 1042 needs 3 Lavender, but only 2 are ready."
- "Order 1042 was marked complete on the website, but nobody said which tray the plants came from."
- "The website's stock hasn't been updated since 9:40 this morning."
- "The price of Rosemary, 1L was changed in two places."
- "Order 1047 was paid for and then cancelled, but no refund was made."
- "Order 1051 is for delivery. Hortiplanner only handles collection, so please deal with it on the website."

## Decisions

- **Hortiplanner does all the talking.** Two-way means it reads as well as writes. It calls WooCommerce and the till provider every two minutes, and straight after a change that affects stock. Nothing calls Hortiplanner, so it needs no public address and no WordPress plugin.
- **The last plant can be sold twice within those two minutes,** once at the till and once online. WooCommerce stops two website customers buying the same plant, but can't see the till. The website order then shows as short and can be refunded. **Keep some back** makes this unlikely for plants that sell fast.
- **One product for each plant in each pot size**, matched by SKU. Hortiplanner gives new ones a code such as `HP-000123`.
- **Changes are sent as differences, not totals.** See "How the count is sent".
- **Handing over is the sale.** It writes one `Sold` event for each tray, using the same checks and locks as a sale from a tray, with where it was sold, the order number, the price of each and the VAT rate. Events hold no personal data, because they can't be erased. The event holds what was really paid for the line after any discount, shared to the penny between trays. Undoing a hand-over records the plants coming back now, as a credit note does. Reversing the old sale would let a later count swallow them. The plants go back in reserve, and someone is asked to reopen the order on the website.
- **Everything counts once.** Orders, sales and refunds are saved by the provider's own number and updated when they change, so reading one twice does no harm. Pressing **Handed over** twice, or losing the signal halfway, must not sell the plants twice.
- **Sales made on a phone without a signal are not refused** because of a reservation. Needs a look reports any shortage.
- **Access is as narrow as each side allows.** The WooCommerce key belongs to a WordPress user with a role made for this, limited to products and orders. That still lets it read customers' details and make refunds, so it is guarded like a password. Square's simple key can do anything in the account, so it is not used. The owner signs in to Square instead and grants only reading sales, payments, disputes and locations, and reading and changing items. That access is renewed automatically every 30 days.
- **Keys are encrypted at rest** like the email password and never returned by the API. Settings and website order actions are out of reach of Hortiplanner's own API tokens.
- **The website address must use HTTPS** and a public address, and redirects are not followed with the key. A test copy can be allowed by a setting.
- **Words from outside are not trusted.** Product names, notes and customer names from the website or till are cut to a sensible length, never logged and never given to Ask Hortiplanner.
- **Automatic changes have their own name.** Records need to say who made them, and nobody is signed in when the update runs. It uses a built-in "Website" or "Till" account that can't sign in and isn't listed as staff.
- **A restored copy must not touch the live shop or till.** `Selling__Disabled=true` stops every call, including those started by a button, like `Email__Disabled`. Use it in restore drills and test copies.

## How the count is sent

For each product, Hortiplanner reads the orders, then the website's count, then the orders again.

1. If an order holding that product changed in between, or in the last 15 seconds, the product is left and tried again about 20 seconds later. WooCommerce may be halfway through changing its stock.
2. **Typed numbers.** Add the website's count to everything its orders have taken. WooCommerce keeps that on each order line as `_reduced_stock`. The total only moves when Hortiplanner sends a change or someone types a number, so a drop Hortiplanner didn't send was typed.
3. Work out the available figure, note what is about to be sent, then send the difference as `inventory_delta`. If the reply is lost, the note stops Hortiplanner mistaking its own change for a typed number.

WooCommerce reads, adds and saves in separate steps, so an order landing in that instant can be overwritten ([issue 70016](https://github.com/woocommerce/woocommerce/issues/70016)). The next update puts it right, so this falls within the two-minute risk above.

This rule was tried in a simulation before being written down: 1,800 runs and about 54,000 orders, with cancellations, refunds, hand-overs, nursery work, typed numbers and lost replies at random moments. No order was mistaken for a typed number, 1,672 of 1,687 typed numbers were noticed, and every run ended with the right count. The first draft's rule raised 1,174 false alarms in the same test. A simulation is not proof against real WooCommerce, which is what stage 4 tests.

## Approaches considered

1. **Hortiplanner holds the figure and talks to both (chosen).** Nursery records stay private, and there is one place to look when something is wrong. The cost is a delay of up to two minutes.
2. **A WordPress plugin that talks to Hortiplanner.** Updates could be instant, but the public website would hold a key to nursery records and Hortiplanner would have to be reachable from it. It is also a second codebase to maintain.
3. **Let Square keep the count.** Its WooCommerce plugin can keep a till and a website in step. It knows nothing about trays, readiness, health holds or batches, so someone would still copy counts across, and traceability would be lost. Its product and stock sync must stay off, or two systems would fight over the count.

## What it adds to Hortiplanner

| Part | Holds |
| --- | --- |
| `SalesChannel` settings | website or till, address, encrypted key, paused or not, last successful update, last problem |
| `ChannelListing` | plant, pot size, the other side's product number, SKU, number kept back, last count sent, last price agreed |
| `ChannelOrder` and lines | order or sale number, payment number, status, listing, quantity, stock taken, amount paid with VAT, sale event. No names, addresses or emails |
| `ChannelRefund` | refund number, order line, quantity, amount, what happened to the plants |
| `SaleSource.Website`, `SaleSource.Till` | so Figures and Costs show each separately |
| `SalesChannelWorker` | the two-minute update, following the pattern of `EmailDigestWorker` |

Plants that come back are recorded as credit notes do it now: a `Sold` event with a positive number, linked to the sale. A new kind of event would be missed by the cost, trace and lifecycle totals.

Existing parts that must learn about this:

- `Sales`, `BatchCostings`, `MoneyEndpoints` and the money download: website and till sales, and refunds with no plants returned.
- `ck_till_takings_amount`: a day with more refunds than sales.
- `CatalogueAuditInterceptor`: the built-in accounts.
- `WorkEndpoints.Sales`: undoing a sale that didn't come from a tray.
- `ContainerHistoryEndpoints`: hiding sale prices from staff.
- `ApiTokenGuardMiddleware`, `ClearRecordsEndpoints`, `ExportEndpoints` and `NurseryFeature`: the new routes, tables and switch.

One update for the website, in order. Only one runs at a time.

1. Read orders and refunds changed since the last successful update, with ten minutes of overlap.
2. Settle prices.
3. Send the counts, as described above.
4. Send any "order complete" that is waiting.
5. Record the time, or the problem. After an hour without success, raise it in Needs a look.

The till's update runs just before it: new sales and refunds in, then new items and prices out.

Details that are easy to get wrong:

- Ask WooCommerce for changed orders with `dates_are_gmt=true`. Otherwise an hour is missed in summer.
- An order lists only the total of each refund. Read the refund itself to see which plants it covers.
- A refund typed as one amount for the whole order names no plants, but still releases them all.
- Ask Square for orders by `updated_at`, and for refunds separately, or refunds made on a later day are missed.

## Building it

Each stage is a pull request that works on its own.

| Stage | Delivers | Proof it works |
| --- | --- | --- |
| 1. Available to sell | The new screen and the figure. No connection yet | Tests for every readiness rule: held, inherited hold, uncounted, wrong purpose, wrong pot size, undone Ready, partly sold tray |
| 2. Connecting | Settings, encrypted key, connection test, `Selling__Disabled` | The key never appears in a response, export or log. API tokens and staff are refused |
| 3. Listing and prices | Put on, link and take off. Prices both ways. New pages show no stock yet | Price changed on one side, on both, to zero, in many small steps, and during an offer. A change made by the update is recorded under the built-in account |
| 4. Orders and counts | Reading orders, reserving, sending counts, typed numbers, alerts, the warning on tray sales | Against a real WooCommerce test copy, repeating the simulation's cases. Failed then paid, on hold, cancelled, refunded in every way above, completed elsewhere, read twice, summer time, items not tracked, orders from before connecting, website down for a day |
| 5. Handing over | Choosing trays, the sale, marking complete, undo, timeline, Money and Figures | Pressed twice, signal lost, website down, several trays, discounts, tray on hold, undone after a later count. Trace a batch finds the order number. Staff never receive a price |
| 6. Refunds and returns | Reading refunds, asking about the plants, the returns tray | Refund before and after hand-over, plants kept, thrown away and returned, paid order cancelled without a refund. Takings fall each time |
| 7. Trial | Runs against the live website while its shop is still closed | A week of nursery work with the counts compared daily, then one real order collected and refunded |
| 8. The till | Items and prices out, sales and refunds in, the tray list, the daily money check | With the provider's test account: website payment not counted twice, a false match shown, amount with no item, two batches ready, last plant sold in both places, refund on a later day, access renewed after 30 days |

The shop can open after stage 7. Until stage 8, sales at the nursery are recorded from the tray, as now.

Each stage also updates the usage docs, the help text and Ask Hortiplanner, as `AGENTS.md` requires.

### Before starting

- Merge the fixes from the full review (#237). Batches A to D change how sales, counts, Ready and plant passports work, so building first would mean doing it twice. COR-05 in #240 matters most, because a late sale can currently take more than a tray held.
- Record prices for each pot size and mark trays ready. Until then there is nothing to sell.

## Still to find out

- **Do plants paid for online and then collected need a plant passport?** The nursery is asking APHA. If they do, stage 5 must issue one before **Handed over** can be pressed. A trade buyer needs one either way, and the passport record must name them, which is the one case where a name is kept.
- **Which provider will run the till?** The owner is choosing. Nothing before stage 8 depends on it.
- **Will cash go through the till app?** The plan assumes so. If not, stage 8 needs a separate box for cash.

## Left to the builder

- Exact wording, following "Words on screen" in CONTRIBUTING.md.
- Where Website orders and the till list sit in the menu, and how they look on a phone.
- How label details such as hardiness map to the website's product attributes.
