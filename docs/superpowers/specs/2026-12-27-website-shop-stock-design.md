# Keeping stock, the website and the till in step

Status: revised on 27 December 2026 after the owner asked for changes to go both ways, an available stock screen, sales on the timeline and payments tied to stock. It is for the owner to approve before any building starts.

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
- Taking payments, or holding card details. The payment provider does that.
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

**Open** shows the trays behind the figure and where they are, the orders holding plants, recent sales, and why any plants aren't counted: not counted yet, on hold, not for sale, or no price.

The owner can also **Put on the website**, **Take off the website**, change the price and set **Keep some back**, which holds a number of plants off the website. It starts at 0.

**Put on the website** offers two choices:

- **Make a new page.** Hortiplanner creates a hidden draft in WooCommerce with the name, price, count and label details it knows. Someone then adds a description and photos in WordPress and publishes it.
- **Use a page that's already there.** Hortiplanner finds it by its product code (SKU) and shows both names to check before linking.

### Website orders (everyone who records work)

    Order 1042 · paid · waiting to be picked
      2 × Lavender 'Hidcote', 2L     [Choose a tray]
      1 × Rosemary, 1L               [Choose a tray]

**Choose a tray** suggests the tray that has been ready longest, and scanning a tray's label also works. One line can be filled from several trays. When every line is filled, **Handed over** records the sale and marks the order complete on the website.

The customer's name is fetched from the website when the order is opened, so staff can check it. It is never saved in Hortiplanner.

The owner can also **Cancel** or **Refund** all or part of an order here. See "Refunds and disputes".

### Till sales (everyone who records work)

A sale at the till lowers the available figure by itself. Hortiplanner then needs to know which tray the plants left:

- If every ready plant of that kind and pot size came from one batch and is in one tray, it records the sale from that tray. Nobody has to do anything.
- Otherwise the sale joins a short list: "Which trays did today's till sales come from?" Sales of the same plant are added together, the tray that has been ready longest is suggested, and one press accepts the whole list. It can wait until the end of the day.

Hortiplanner never picks between batches without a person agreeing, because the trace would then be a guess.

### The timeline

Every sale appears on its crop's timeline with the other work:

    27 Dec   Sold 2 on the website, order 1042 · £13.00 · Greenhouse 2
    27 Dec   Sold 5 at the till · £32.50 · Greenhouse 2
    29 Dec   1 returned, order 1042 · back in the tray

Staff see the number sold. Whether they see money follows the rules the timeline already uses. Figures and Costs show nursery, website and till sales separately. A sale waiting for its tray shows on Available to sell, because Hortiplanner doesn't yet know which crop's timeline it belongs on.

### Settings, Selling (owner)

The owner enters the website's address and a WooCommerce key, and later connects the till. Each has **Test the connection**, **Pause** and **Disconnect**, and says when it last updated. Keys are never shown again.

## What changes where

| Someone does this | in Hortiplanner | on the website | at the till |
| --- | --- | --- | --- |
| Sells a plant | Available falls. Website follows | Reserved in Hortiplanner until handed over | Available falls. Website follows |
| Marks a tray ready, counts it, loses plants or puts it on hold | Website follows | – | – |
| Changes a price | Website and till follow | Hortiplanner and the till follow | Hortiplanner and the website follow |
| Runs an offer | – | Offer prices belong to the website and are left alone | One-off prices are recorded as what was taken |
| Types a different stock number | Counts the tray, as now | See "A stock number typed on the website" | Not used. The till's own stock tracking stays off |
| Hands an order over | Website order is completed | Asks which tray the plants came from | – |
| Cancels or refunds a website order | Website and provider follow | Plants are released | – |
| Refunds a till sale | – | – | Takings are corrected, and Hortiplanner asks if the plants came back |
| Hides or deletes a product page | – | The plant shows as not on the website | – |

### Prices

Hortiplanner remembers the last price both sides agreed on, so it can tell who changed it.

- Only one side changed: the other follows, and the plant's page says where the change was made.
- Both changed to different prices: nothing is sent. Needs a look shows both and the owner chooses.
- A price arriving from outside that is zero, or more than half as much again or less than half the old one, waits for the owner to agree. A slip or a break-in on the website must not reach the till.

### A stock number typed on the website

A bare number doesn't say which tray changed, so it can't be written into the records as a count. But the person meant something by it.

- **A lower number is obeyed at once.** Hortiplanner keeps the difference back from sale, and asks: "Someone changed Lavender 'Hidcote' from 31 to 25 on the website." The answers are **Count the trays**, **Keep 6 back** and **Put the 6 back on sale**.
- **A higher number is not obeyed.** Hortiplanner can't sell plants it doesn't know are ready. It puts the number back and offers **Count the trays**.

An order can arrive while the figures are being read, which looks the same for a moment. A difference counts as typed only if it is still unexplained at the next update.

## The figure

    ready  −  reserved  −  sold at the till, tray not said  −  kept back  =  available   (never below 0)

**Ready** adds up every tray that is all of these:

- its latest stage is Ready;
- its batch is for sale, not for display, seed saving or personal use;
- it isn't on a plant health hold, including one inherited from a parent batch;
- it has been counted;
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
| Refunded, part or all | Refunded, or a refund on the order | Those plants are released if not yet handed over |

So changing the online provider later changes nothing in Hortiplanner.

### The till

Till sales don't pass through WooCommerce, so Hortiplanner reads them from the provider. Square is described here because the infrastructure notes chose it. The owner is settling the provider, and another one must be checked for the same things before stage 8: a list of sales with the items sold, refunds, and a way to add items.

- Hortiplanner adds each plant and pot size to the till as an item, with its price and SKU. Staff tap or scan it.
- It reads finished sales every two minutes, with the items, number and price of each.
- An amount typed in with no item counts towards the day's takings, but can't change stock. Needs a look says how many there were that week.
- **Website payments also appear in Square.** They are left out by matching Square's payment number with the one saved on the WooCommerce order. The Square plugin also writes the order number on them, which is a second check. One that matches neither is shown in Needs a look and doesn't change stock.
- Once the till is connected, daily till totals come from it and can't be typed in for those days. **Sell** on a tray asks "Was this paid at the till?", and if so the plants are matched with the till sale instead of being counted twice.

### Refunds and disputes

Giving money back and getting plants back are two different things, so they are recorded separately.

- **Refund** in Hortiplanner asks WooCommerce to make the refund, and WooCommerce asks the provider. It is for the owner only. Hortiplanner always tells WooCommerce not to put plants back into stock itself, because Hortiplanner sends the count.
- WooCommerce has no protection against the same refund being sent twice. If the reply is lost, Hortiplanner reads the order's refunds before doing anything else, and never sends a refund again by itself.
- If the plants had been handed over, or a till sale is refunded, Hortiplanner asks whether they came back: **Back in the tray**, **Thrown away** or **The customer kept them**. Returned plants go on hold for a look before they can be sold again.
- A disputed card payment appears in Needs a look with the date to answer by, and a link to the provider. Stock doesn't change.

### Checking the money

Each day Hortiplanner compares the website orders and till sales it knows about with the payments and refunds the provider lists, and shows any that are on only one side. It shows the provider's fees beside the takings. The provider's reports remain the record for the accounts.

## Needs a look

- "Order 1042 needs 3 Lavender, but only 2 are ready."
- "Order 1042 was marked complete on the website, but nobody said which tray the plants came from."
- "The website's stock hasn't been updated since 9:40 this morning."
- "The price of Rosemary, 1L was changed in two places."
- "Order 1051 is for delivery. Hortiplanner only handles collection, so please deal with it on the website."

## Decisions

- **Hortiplanner does all the talking.** Two-way means it reads as well as writes. It calls WooCommerce and the till provider every two minutes, and straight after a change that affects stock. Nothing calls Hortiplanner, so it needs no public address and no WordPress plugin.
- **The last plant can be sold twice within those two minutes,** once at the till and once online. WooCommerce stops two website customers buying the same plant, but can't see the till. The website order then shows as short and can be refunded. **Keep some back** makes this unlikely for plants that sell fast.
- **One product for each plant in each pot size**, matched by SKU. Hortiplanner gives new ones a code such as `HP-000123`.
- **Changes are sent as differences, not totals.** Each update reads the website's count, then the orders, then sends the difference. If an order arrives in the middle, sending a total would wipe out its reduction and oversell. With a difference, the worst case is one order's plants too few until the next update. WooCommerce supports this as `inventory_delta`.
- **Handing over is the sale.** It writes one `Sold` event for each tray, using the same checks and locks as a sale from a tray, with where it was sold, the order number, the price of each and the VAT rate. Events hold no personal data, because they can't be erased. Undoing a hand-over puts the plants back in reserve and asks someone to reopen the order on the website.
- **Website takings are dated on the day of hand-over.** Payment may have been taken earlier, so the daily check compares payments by the day they were taken.
- **Everything counts once.** Orders, sales and refunds are saved by the provider's own number, so reading one twice changes nothing. Pressing **Handed over** twice, or losing the signal halfway, must not sell the plants twice.
- **Sales made on a phone without a signal are not refused** because of a reservation. Needs a look reports any shortage.
- **Keys do as little as possible.** The WooCommerce key belongs to a WordPress user made for this, who can only manage products and orders. The till connection asks for permission to read sales, payments and disputes and to change items, not to take or refund payments. Keys are encrypted at rest like the email password, never returned by the API, and out of reach of Hortiplanner's own API tokens.
- **A restored copy must not touch the live shop or till.** `Selling__Disabled=true` stops every call, like `Email__Disabled`. Use it in restore drills and test copies.

## Approaches considered

1. **Hortiplanner holds the figure and talks to both (chosen).** Nursery records stay private, and there is one place to look when something is wrong. The cost is a delay of up to two minutes.
2. **A WordPress plugin that talks to Hortiplanner.** Updates could be instant, but the public website would hold a key to nursery records and Hortiplanner would have to be reachable from it. It is also a second codebase to maintain.
3. **Let Square keep the count.** Its WooCommerce plugin can keep a till and a website in step. It knows nothing about trays, readiness, health holds or batches, so someone would still copy counts across, and traceability would be lost. Its product and stock sync must stay off, or two systems would fight over the count.

## What it adds to Hortiplanner

| Part | Holds |
| --- | --- |
| `SalesChannel` settings | website or till, address, encrypted key, paused or not, last successful update, last problem |
| `ChannelListing` | plant, pot size, the other side's product number, SKU, number kept back, last count sent, last price agreed |
| `ChannelOrder` and lines | order or sale number, payment number, status, listing, quantity, unit price, sale event. No names, addresses or emails |
| `ChannelRefund` | refund number, order line, quantity, amount, what happened to the plants |
| `SaleSource.Website`, `SaleSource.Till` | so Figures and Costs show each separately |
| `EventType.Returned` | plants that came back, linked to the sale |
| `SalesChannelWorker` | the two-minute update, following the pattern of `EmailDigestWorker` |

One update for the website, in order. Only one runs at a time.

1. Read the website's count and price for each listing.
2. Read orders and refunds changed since the last successful update, with ten minutes of overlap.
3. Settle prices, and look for a stock number typed by hand.
4. Work out each count, using the same readiness and hold rules as the rest of Hortiplanner.
5. Send only what differs, in batches.
6. Send any "order complete" that is waiting.
7. Record the time, or the problem. After an hour without success, raise it in Needs a look.

The till's update runs just before it: new sales and refunds in, then new items and prices out.

## Building it

Each stage is a pull request that works on its own.

| Stage | Delivers | Proof it works |
| --- | --- | --- |
| 1. Available to sell | The new screen and the figure. No connection yet | Tests for every readiness rule: held, inherited hold, uncounted, wrong purpose, wrong pot size, undone Ready, partly sold tray |
| 2. Connecting | Settings, encrypted key, connection test, `Selling__Disabled` | The key never appears in a response, export or log. API tokens and staff are refused |
| 3. Listing | Put on, link and take off. Prices both ways, counts out, typed numbers noticed | Against a real WooCommerce test copy: an order placed between reading and sending never oversells and is never mistaken for a typed number. Price changed on one side, on both, and to zero |
| 4. Orders | Reading orders, reserving, alerts, the warning on tray sales | Failed payment, on hold, cancelled, refunded, part-refunded, completed elsewhere, read twice, website down for a day |
| 5. Handing over | Choosing trays, the sale, marking complete, undo, timeline, figures | Pressed twice, signal lost, website down, several trays, tray on hold. Trace a batch finds the order number |
| 6. Refunds and returns | Cancel and refund from Hortiplanner, plants coming back | With the provider's test account: reply lost after the refund was made, refunded on both sides at once, refund after hand-over |
| 7. Trial | Runs against the live website while its shop is still closed | A week of nursery work with the counts compared daily, then one real order collected and refunded |
| 8. The till | Items and prices out, sales and refunds in, the tray list, the daily money check | With the provider's test account: website payment not counted twice, tray sale also paid at the till, amount with no item, two batches ready, last plant sold in both places |

The shop can open after stage 7. Until stage 8, sales at the nursery are recorded from the tray, as now.

Each stage also updates the usage docs, the help text and Ask Hortiplanner, as `AGENTS.md` requires.

### Before starting

- Merge the fixes from the full review (#237). Batches A to D change how sales, counts, Ready and plant passports work, so building first would mean doing it twice. COR-05 in #240 matters most, because a late sale can currently take more than a tray held.
- Record prices for each pot size and mark trays ready. Until then there is nothing to sell.

## Still to find out

- **Do plants paid for online and then collected need a plant passport?** The nursery is asking APHA. If they do, stage 5 must issue one before **Handed over** can be pressed.
- **Which provider will run the till?** The owner is choosing. Nothing before stage 8 depends on it.

## Left to the builder

- Exact wording, following "Words on screen" in CONTRIBUTING.md.
- Where Website orders and the till list sit in the menu, and how they look on a phone.
- How label details such as hardiness map to the website's product attributes.
