import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

/** Stands in for the server: the owner signed in, one supplier, the VAT rates (unless they fail), and what's saved. */
async function standIn(
  page: Page,
  saved: unknown[],
  {
    ratesFail = false,
    rateChanges = [] as unknown[],
    purchases = [] as unknown[],
    plants = [] as unknown[],
    assistantStatus = { canAsk: false, setUp: false, readsImages: false },
    onCorrect,
    onRead,
  }: {
    ratesFail?: boolean;
    rateChanges?: unknown[];
    purchases?: unknown[];
    plants?: unknown[];
    assistantStatus?: {
      canAsk: boolean;
      setUp: boolean;
      readsImages: boolean;
    };
    onRead?: (engine: string | null) => Promise<string>;
    onCorrect?: (
      id: string,
      body: Record<string, unknown>,
    ) => { status: number; json: unknown };
  } = {},
) {
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;

    if (path === "/api/purchases" && request.method() === "POST") {
      saved.push(request.postDataJSON());
      await route.fulfill({ status: 201, json: {} });
      return;
    }

    if (path === "/api/purchases/read-invoice" && onRead) {
      const body = await onRead(url.searchParams.get("engine"));
      // The reading may have been stopped while it waited.
      await route
        .fulfill({ contentType: "application/x-ndjson", body })
        .catch(() => undefined);
      return;
    }

    const correctMatch = /^\/api\/purchases\/([^/]+)\/correct$/.exec(path);
    if (correctMatch && request.method() === "POST" && onCorrect) {
      const reply = onCorrect(
        correctMatch[1],
        request.postDataJSON() as Record<string, unknown>,
      );
      await route.fulfill({ status: reply.status, json: reply.json });
      return;
    }

    if (path === "/api/purchases" && request.method() === "GET") {
      await route.fulfill({ json: purchases });
      return;
    }

    if (path === "/api/settings/vat-rates") {
      await (ratesFail
        ? route.fulfill({ status: 500, body: "" })
        : route.fulfill({
            json: { standard: 20, reduced: 5, changes: rateChanges },
          }));
      return;
    }

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/suppliers": [
        { id: "0193a6f0-0000-7000-8000-0000000000b1", name: "Hillside Plants" },
      ],
      "/api/plants": plants,
      "/api/assistant/status": assistantStatus,
      "/api/money/summary": { months: [], owed: 0, owedToUs: 0 },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

async function openPurchases(page: Page) {
  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Supplier invoices").click();
  await button(page, "Add a supplier invoice").click();
}

test("the VAT on each item is worked out, adding up to the VAT on the total", async ({
  page,
}) => {
  const saved: unknown[] = [];
  await standIn(page, saved);
  await openPurchases(page);

  await expect(page.getByText("Step 1 of 3", { exact: true })).toBeVisible();
  await page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select")
    .selectOption({ label: "Hillside Plants" });
  await button(page, "Next").click();
  await expect(page.getByText("Step 2 of 3", { exact: true })).toBeVisible();

  const items = page.locator(".card", { has: page.getByLabel("Item") });
  const costs = page.getByLabel("Cost of all of these, before VAT (£)");
  const vats = page.getByLabel("VAT (£)", { exact: true });
  const rates = page.getByLabel("VAT rate");

  // Three items at 33p: 6.6p of VAT apiece, and 20p on the total, as the invoice shows it.
  for (const [index, name] of ["Lavender", "Rosemary", "Thyme"].entries()) {
    if (index > 0) {
      await button(page, "Add another item").click();
    }

    await items.nth(index).getByLabel("Item").fill(name);
    await costs.nth(index).fill("0.33");
  }

  await expect(vats.nth(0)).toHaveValue("0.07");
  await expect(vats.nth(1)).toHaveValue("0.07");
  await expect(vats.nth(2)).toHaveValue("0.06");

  // Edible plants are zero rated, and a figure typed in is kept.
  await rates.nth(2).selectOption("0");
  await expect(vats.nth(2)).toHaveValue("0.00");
  await expect(vats.nth(0)).toHaveValue("0.07");
  await expect(vats.nth(1)).toHaveValue("0.06");
  await vats.nth(0).fill("0.10");
  await expect(vats.nth(1)).toHaveValue("0.07");
  await expectAccessible(page, "Purchases, adding one with VAT");

  await button(page, "Next").click();
  await expect(page.getByText("Step 3 of 3", { exact: true })).toBeVisible();
  await expect(page.getByText("Cost before VAT: £0.99")).toBeVisible();
  await expect(page.getByText("VAT at 20%: £0.17")).toBeVisible();
  await expect(page.getByText("Total with VAT: £1.16")).toBeVisible();
  await expectAccessible(page, "Purchases, totals and VAT");

  // Going back keeps the items, and an emptied box goes back to the VAT worked out for it.
  await button(page, "Back").click();
  await vats.nth(0).fill("");
  await costs.nth(0).click();
  await expect(vats.nth(0)).toHaveValue("0.07");

  // An item put in by mistake can be taken out before saving.
  await button(page, "Add another item").click();
  await items.nth(3).getByLabel("Item").fill("Typed by mistake");
  await costs.nth(3).fill("50");
  await items.nth(3).getByRole("button", { name: "Remove this item" }).click();
  await expect(items).toHaveCount(3);

  // An item with more than two decimal places is caught on Step 2 before totals.
  await costs.nth(0).fill("0.335");
  await button(page, "Next").click();
  await expect(page.getByRole("alert")).toContainText(
    "up to two decimal places",
  );
  await costs.nth(0).fill("0.33");

  await button(page, "Next").click();
  await expect(page.getByText("Cost before VAT: £0.99")).toBeVisible();
  await expect(page.getByText("VAT at 20%: £0.13")).toBeVisible();
  await button(page, "Save supplier invoice").click();
  await expect.poll(() => saved.length).toBe(1);
  const body = saved[0] as { lines: { netCost: number; vat: number }[] };
  expect(body.lines.map((line) => [line.netCost, line.vat])).toEqual([
    [0.33, 0.07],
    [0.33, 0.06],
    [0.33, 0],
  ]);
});

test("marking all the plants as seed can be undone, and an item's two numbers share a row", async ({
  page,
}) => {
  await standIn(page, []);
  await openPurchases(page);
  await page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select")
    .selectOption({ label: "Hillside Plants" });
  await button(page, "Next").click();

  const quantity = (await page.getByLabel("Quantity").boundingBox())!;
  const cost = (await page
    .getByLabel("Cost of all of these, before VAT (£)")
    .boundingBox())!;
  expect(Math.abs(quantity.y - cost.y)).toBeLessThanOrEqual(2);

  // One plant item has its own Seed button, so the shortcut waits for a second.
  await expect(button(page, "Mark all plants as seed")).toHaveCount(0);
  await button(page, "Add another item").click();
  const pressed = (name: string) =>
    page.locator(`button[aria-pressed="true"]`, { hasText: name });
  await expect(pressed("Plants")).toHaveCount(2);

  await button(page, "Mark all plants as seed").click();
  await expect(pressed("Seed")).toHaveCount(2);
  await expect(page.locator(".made-seed")).toContainText(
    "The plants are now marked as seed.",
  );

  await button(page, "Undo").click();
  await expect(pressed("Plants")).toHaveCount(2);
  await expect(button(page, "Undo")).toHaveCount(0);
  await expect(button(page, "Mark all plants as seed")).toBeVisible();
});

test("without the VAT rates, the VAT is typed in by hand", async ({ page }) => {
  await standIn(page, [], { ratesFail: true });
  await openPurchases(page);

  await page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select")
    .selectOption({ label: "Hillside Plants" });
  await button(page, "Next").click();

  await expect(
    page.getByText(
      "The VAT rates couldn't be fetched just now, so please type in the VAT for each item.",
    ),
  ).toBeVisible();
  await expect(page.getByLabel("VAT rate")).toHaveCount(0);
  await page.getByLabel("Item").fill("Compost");
  await page.getByLabel("Cost of all of these, before VAT (£)").fill("10");
  await expect(page.getByLabel("VAT (£)", { exact: true })).toHaveValue("");
  await page.getByLabel("VAT (£)", { exact: true }).fill("2");
  await button(page, "Next").click();
  await expect(page.getByText("Total with VAT: £12.00")).toBeVisible();
});

test("a saved purchase can be changed, keeping batch lines, supplier and date fixed", async ({
  page,
}) => {
  const purchaseId = "0193a6f0-0000-7000-8000-0000000000c1";
  const supplierId = "0193a6f0-0000-7000-8000-0000000000b1";
  const batchLineId = "0193a6f0-0000-7000-8000-0000000000e1";
  const compostLineId = "0193a6f0-0000-7000-8000-0000000000e2";

  const purchases: Record<string, unknown>[] = [
    {
      id: purchaseId,
      supplierId,
      supplierName: "Hillside Plants",
      purchasedOn: "2026-04-10",
      reference: "INV-42",
      notes: "Left by the gate",
      paidOn: "2026-04-12",
      voided: false,
      netTotal: 15,
      vatTotal: 2.75,
      lines: [
        {
          id: batchLineId,
          description: "Lavender plugs",
          quantity: 100,
          netCost: 10,
          vat: 2,
          batchCount: 1,
          isPlants: true,
          kind: "Plants",
        },
        {
          id: compostLineId,
          description: "Peat-free compost",
          quantity: 5,
          netCost: 5,
          vat: 0.75,
          batchCount: 0,
          isPlants: false,
          kind: "Sundries",
        },
      ],
      receiptIds: ["0193a6f0-0000-7000-8000-0000000000d1"],
    },
  ];

  const corrections: { id: string; body: Record<string, unknown> }[] = [];
  await standIn(page, [], {
    purchases,
    onCorrect: (id, body) => {
      corrections.push({ id, body });

      if (corrections.length === 1) {
        return { status: 409, json: { reason: "BatchLineRemoved" } };
      }

      purchases.splice(0, purchases.length, {
        ...purchases[0],
        id: body.id,
        reference: body.reference,
        netTotal: 16,
        vatTotal: 2.4,
        lines: [
          {
            id: "0193a6f0-0000-7000-8000-0000000000f1",
            description: "Lavender plugs",
            quantity: 100,
            netCost: 12,
            vat: 2.4,
            batchCount: 1,
            isPlants: true,
            kind: "Plants",
          },
          {
            id: "0193a6f0-0000-7000-8000-0000000000f2",
            description: "Pots",
            quantity: null,
            netCost: 4,
            vat: 0,
            batchCount: 0,
            isPlants: false,
            kind: "Sundries",
          },
        ],
      });
      return { status: 201, json: { id: body.id } };
    },
  });

  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Supplier invoices").click();

  await page.getByRole("button", { name: /Hillside Plants/ }).click();
  await button(page, "Change").click();

  // The form opens on a phone with the purchase filled in and the PDF filler hidden.
  await expect(
    page.getByRole("heading", { name: "Change this supplier invoice" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Whether it's been paid, and any receipts, stay with this supplier invoice when you save your changes.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Fill in from an invoice" }),
  ).toHaveCount(0);

  // Supplier and date are locked because a batch has been started from this purchase.
  const supplierSelect = page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select");
  await expect(supplierSelect).toHaveValue(supplierId);
  await expect(supplierSelect).toBeDisabled();
  const dateFieldset = page.locator("fieldset.day-picker");
  await expect(
    dateFieldset.getByRole("button", { name: "Today" }),
  ).toBeDisabled();
  await expect(
    dateFieldset.getByRole("button", { name: "Yesterday" }),
  ).toBeDisabled();
  await expect(
    dateFieldset.getByRole("button", { name: /10 Apr/ }),
  ).toBeDisabled();
  await expect(
    page.getByText(
      "A batch has already been started from this supplier invoice, so the supplier and date can't be changed.",
    ),
  ).toBeVisible();
  await expect(page.getByLabel("Invoice reference")).toHaveValue("INV-42");
  await page.getByLabel("Invoice reference").fill("INV-42A");
  await button(page, "Next").click();

  // Prefilled lines: matched 20% VAT on the batch line, kept-as-typed VAT on the compost line.
  const items = page.locator(".card", { has: page.getByLabel("Item") });
  await expect(items).toHaveCount(2);

  const batchCard = items.nth(0);
  await expect(batchCard.getByLabel("Item")).toHaveValue("Lavender plugs");
  await expect(batchCard.getByLabel("Quantity")).toHaveValue("100");
  await expect(
    batchCard.getByLabel("Cost of all of these, before VAT (£)"),
  ).toHaveValue("10.00");
  await expect(batchCard.getByLabel("VAT rate")).toHaveValue("20");
  await expect(batchCard.getByLabel("VAT (£)", { exact: true })).toHaveValue(
    "2.00",
  );
  await expect(
    batchCard.getByRole("button", { name: "Seed", exact: true }),
  ).toBeEnabled();
  await expect(
    batchCard.getByRole("button", { name: "Plants", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    batchCard.getByRole("button", { name: "Sundries", exact: true }),
  ).toBeDisabled();
  await expect(
    batchCard.getByRole("button", { name: "Remove this item" }),
  ).toHaveCount(0);
  await expect(
    batchCard.getByText(
      "A batch was started from this item, so it stays as seed or plants and can't be removed.",
    ),
  ).toBeVisible();

  const compostCard = items.nth(1);
  await expect(compostCard.getByLabel("Item")).toHaveValue("Peat-free compost");
  await expect(compostCard.getByLabel("Quantity")).toHaveValue("5");
  await expect(
    compostCard.getByLabel("Cost of all of these, before VAT (£)"),
  ).toHaveValue("5.00");
  await expect(compostCard.getByLabel("VAT (£)", { exact: true })).toHaveValue(
    "0.75",
  );
  await expect(
    compostCard.getByRole("button", { name: "Sundries", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    compostCard.getByText(
      "Compost, pots, trays, labels, delivery or other supplies that don't start plant batches.",
    ),
  ).toBeVisible();

  await expectAccessible(page, "Purchases, changing one with a batch");

  // Remove the compost line, update the batch line's cost, and add a new zero-rated line.
  await compostCard.getByRole("button", { name: "Remove this item" }).click();
  await expect(items).toHaveCount(1);

  await batchCard
    .getByLabel("Cost of all of these, before VAT (£)")
    .fill("12.00");
  await expect(batchCard.getByLabel("VAT (£)", { exact: true })).toHaveValue(
    "2.40",
  );

  await button(page, "Add another item").click();
  const addedCard = items.nth(1);
  await addedCard.getByLabel("Item").fill("Pots");
  await addedCard
    .getByRole("button", { name: "Sundries", exact: true })
    .click();
  await addedCard.getByLabel("Cost of all of these, before VAT (£)").fill("4");
  await addedCard.getByLabel("VAT rate").selectOption("0");
  await expect(addedCard.getByLabel("VAT (£)", { exact: true })).toHaveValue(
    "0.00",
  );
  await button(page, "Next").click();

  // First try returns 409 BatchLineRemoved and shows its plain-English message.
  await button(page, "Save changes").click();
  await expect(page.getByRole("alert")).toHaveText(
    "A batch has just been started from an item you removed, so your changes weren't saved. Please choose Cancel, then Change again to see which items have batches.",
  );

  // Retrying keeps the same client id, saves the correction, clears the form, and reloads the list.
  await button(page, "Save changes").click();
  await expect.poll(() => corrections.length).toBe(2);
  expect(corrections[0].id).toBe(purchaseId);
  expect(corrections[1].id).toBe(purchaseId);
  expect(corrections[1].body.id).toBe(corrections[0].body.id);
  expect(corrections[1].body).toEqual({
    id: corrections[0].body.id,
    supplierId,
    purchasedOn: "2026-04-10",
    reference: "INV-42A",
    notes: "Left by the gate",
    lines: [
      {
        description: "Lavender plugs",
        quantity: 100,
        netCost: 12,
        vat: 2.4,
        kind: "Plants",
        notForNursery: false,
        replacesLineId: batchLineId,
        plantId: null,
        seedStockDescription: null,
      },
      {
        description: "Pots",
        quantity: null,
        netCost: 4,
        vat: 0,
        kind: "Sundries",
        notForNursery: false,
        replacesLineId: null,
        plantId: null,
        seedStockDescription: null,
      },
    ],
  });

  await expect(
    page.getByRole("heading", { name: "Hillside Plants" }),
  ).toBeVisible();
  await expect(page.getByText(/10 Apr.*INV-42A/)).toBeVisible();
  await button(page, "Back to Supplier invoices").click();
  await expect(button(page, "Add a supplier invoice")).toBeVisible();
});

const hillside = "0193a6f0-0000-7000-8000-0000000000b1";
const pdf = {
  name: "invoice.pdf",
  mimeType: "application/pdf",
  buffer: Buffer.from("%PDF-1.7 made up for the test"),
};

/** The server's answer, a line at a time, for an invoice with a VAT column, a supplier it knows and a discount. */
const streamed = [
  { stage: "Reading" },
  { stage: "Checking" },
  {
    stage: "Done",
    draft: {
      reference: "INV-30418",
      date: "2026-10-05",
      supplierName: "Hillside Plants",
      supplierId: hillside,
      totals: { net: 136.11, vat: 23.17, total: 159.28 },
      vatRounding: "Total",
      source: "TextLayer",
      warnings: [{ code: "DiscountSpread", found: 13.79, printed: null }],
      lines: [
        {
          description: "Lavender 'Hidcote' 9cm",
          quantity: 24,
          netCost: 45.36,
          unitPrice: 2.1,
          vatBand: "Standard",
          vat: null,
          isPlants: true,
          kind: "Plants",
          unsure: false,
          unsureReason: null,
        },
        {
          description: "Tomato 'Sungold' plug plants",
          quantity: 50,
          netCost: 20.25,
          unitPrice: 0.45,
          vatBand: "Zero",
          vat: null,
          isPlants: true,
          kind: "Plants",
          unsure: true,
          unsureReason: "DoesntAddUp",
        },
        {
          description: "Carriage",
          quantity: 1,
          netCost: 12,
          unitPrice: 12,
          vatBand: "Standard",
          vat: null,
          isPlants: false,
          kind: "Sundries",
          unsure: false,
          unsureReason: null,
        },
      ],
    },
  },
]
  .map((line) => JSON.stringify(line))
  .join("\n");

const fileInput = (page: Page) =>
  page.locator(".invoice-reader input[type=file]");

test("a read invoice fills in each item's VAT rate, the supplier and what to check, and can be cleared", async ({
  page,
}) => {
  await standIn(page, [], { onRead: () => Promise.resolve(streamed) });
  await openPurchases(page);

  await expect(button(page, "Fill in from an invoice")).toBeVisible();
  await expect(
    page.getByText(
      "This works with a digital PDF, a scan or a photo of the invoice.",
    ),
  ).toBeVisible();
  await fileInput(page).setInputFiles(pdf);

  const supplier = page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select");
  const items = page.locator(".card.purchase-item");
  const notice = page.locator(".read-notice");

  await expect(notice).toBeFocused();
  await expect(notice).toHaveClass(/\bcaution\b/);
  await expect(supplier).toHaveValue(hillside);
  await expect(page.getByLabel("Invoice reference")).toHaveValue("INV-30418");
  await expect(
    notice.getByText(
      "3 items have been filled in from the invoice. Please check them against the invoice before you save. You can change, add or remove anything.",
    ),
  ).toBeVisible();
  await expect(notice.getByText("1 item needs checking.")).toBeVisible();

  // Routine details sit folded inside "What was filled in".
  await notice.getByText("What was filled in").click();
  await expect(
    notice.getByText(
      "The supplier is set to Hillside Plants, from the name on the invoice.",
    ),
  ).toBeVisible();
  await expect(
    notice.getByText(
      "1 item is marked as sundries rather than seed or plants, so it won't start a batch.",
    ),
  ).toBeVisible();
  await expect(
    notice.getByText(
      "A discount of £13.79 on the invoice has been taken off the items in proportion.",
    ),
  ).toBeVisible();

  // Jumping to the item to check moves straight to Step 2 and focuses its Cost before VAT box.
  await button(page, "Go to the item to check").click();
  await expect(items).toHaveCount(3);
  await expect(
    items.nth(1).getByLabel("Cost of all of these, before VAT (£)"),
  ).toBeFocused();
  await expect(
    items.nth(1).getByLabel("Cost of all of these, before VAT (£)"),
  ).toHaveClass(/\bfield-unsure\b/);
  await expect(page.getByLabel("VAT rate").nth(0)).toHaveValue("20");
  await expect(page.getByLabel("VAT rate").nth(1)).toHaveValue("0");
  await expect(
    items.nth(0).getByRole("heading", { name: "Item 1 of 3" }),
  ).toBeVisible();
  await expect(
    items.nth(1).getByRole("heading", { name: "Item 2 of 3" }),
  ).toBeVisible();
  await expect(
    items.nth(2).getByRole("heading", { name: "Item 3 of 3" }),
  ).toBeVisible();

  await expect(
    items
      .nth(1)
      .getByText(
        "The quantity and price on the invoice don't come to this cost, so please check it.",
      ),
  ).toBeVisible();
  await expect(
    items.nth(2).getByRole("button", { name: "Plants", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await expect(
    items.nth(2).getByRole("button", { name: "Sundries", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expectAccessible(page, "Purchases, invoice read with item to check");

  // Dismissing the flag turns the amber notice blue and removes the jump button.
  await items
    .nth(1)
    .getByRole("button", { name: "This item is right" })
    .click();
  await expect(notice).toHaveClass(/\bdone\b/);
  await expect(notice.getByText("1 item needs checking.")).toHaveCount(0);
  await expect(button(page, "Go to the item to check")).toHaveCount(0);
  await expectAccessible(page, "Purchases, invoice read all checked");

  // Step 3 checks VAT and the invoice's printed total.
  await button(page, "Next").click();
  await expect(page.getByText("VAT at 20%: £11.47")).toBeVisible();
  await expect(
    page.getByText("The invoice's total is £159.28, with £23.17 of VAT."),
  ).toBeVisible();

  // Matching the invoice's printed total updates the totals card sentence.
  await button(page, "Back").click();
  await items
    .nth(0)
    .getByLabel("Cost of all of these, before VAT (£)")
    .fill("103.86");
  await button(page, "Next").click();
  await expect(
    page.getByText("This matches the invoice's total."),
  ).toBeVisible();

  // Clearing the form from inside the notice card returns to Step 1 and focuses Supplier.
  await button(page, "Back").click();
  await items.nth(0).getByLabel("Item").fill("Lavender 'Munstead' 9cm");
  await notice.getByRole("button", { name: "Clear the form" }).click();
  await expect(supplier).toHaveValue("");
  await expect(supplier).toBeFocused();
  await expect(page.getByLabel("Invoice reference")).toHaveValue("");
  await expect(button(page, "Clear the form")).toHaveCount(0);
  await supplier.selectOption({ label: "Hillside Plants" });
  await button(page, "Next").click();
  await expect(items).toHaveCount(1);
  await expect(items.nth(0).getByLabel("Item")).toHaveValue("");
});

test("jumping through several unsure items selects 0.00 on missing costs and clears flags on edit", async ({
  page,
}) => {
  const twoUnsure = [
    { stage: "Reading" },
    { stage: "Checking" },
    {
      stage: "Done",
      draft: {
        reference: "INV-55",
        date: "2026-10-05",
        supplierName: "Hillside Plants",
        supplierId: hillside,
        totals: { net: null, vat: null, total: null },
        vatRounding: "Total",
        source: "TextLayer",
        warnings: [],
        lines: [
          {
            description: "Rosemary 9cm",
            quantity: 10,
            netCost: 0,
            unitPrice: null,
            vatBand: "Standard",
            vat: null,
            isPlants: true,
            kind: "Plants",
            unsure: true,
            unsureReason: "NoAmount",
          },
          {
            description: "Thyme 9cm",
            quantity: 10,
            netCost: 15,
            unitPrice: 1.5,
            vatBand: "Standard",
            vat: null,
            isPlants: true,
            kind: "Plants",
            unsure: true,
            unsureReason: "VatUnclear",
          },
        ],
      },
    },
  ]
    .map((line) => JSON.stringify(line))
    .join("\n");

  await standIn(page, [], { onRead: () => Promise.resolve(twoUnsure) });
  await openPurchases(page);
  await fileInput(page).setInputFiles(pdf);

  const items = page.locator(".card.purchase-item");
  const notice = page.locator(".read-notice");
  await expect(notice.getByText("2 items need checking.")).toBeVisible();
  await expect(button(page, "Go to the next item to check")).toBeVisible();

  await button(page, "Go to the next item to check").click();
  const firstCost = items
    .nth(0)
    .getByLabel("Cost of all of these, before VAT (£)");
  await expect(firstCost).toBeFocused();
  const selected = await firstCost.evaluate((el) => {
    const input = el as HTMLInputElement;
    return input.value.slice(
      input.selectionStart ?? 0,
      input.selectionEnd ?? 0,
    );
  });
  expect(selected).toBe("0.00");

  await button(page, "Go to the next item to check").click();
  await expect(items.nth(1).getByLabel("VAT rate")).toBeFocused();

  // Editing the box in doubt clears its flag and updates the live count.
  await firstCost.fill("12.50");
  await expect(notice.getByText("1 item needs checking.")).toBeVisible();
  await expect(button(page, "Go to the item to check")).toBeVisible();

  await items.nth(1).getByLabel("VAT rate").selectOption("0");
  await expect(notice).toHaveClass(/\bdone\b/);
  await expect(notice.getByText(/needs? checking/)).toHaveCount(0);
});

test("reading an invoice locks the form, shows progress and returns focus on stop", async ({
  page,
}) => {
  let answer: (body: string) => void = () => undefined;
  await standIn(page, [], {
    onRead: () => new Promise<string>((resolve) => (answer = resolve)),
  });
  await openPurchases(page);
  await page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select")
    .selectOption({ label: "Hillside Plants" });
  await button(page, "Next").click();
  await page.getByLabel("Item").fill("Compost 50L");
  await button(page, "Back").click();

  await fileInput(page).setInputFiles(pdf);
  const progressBar = page.getByRole("progressbar", {
    name: "Reading the invoice",
  });
  await expect(progressBar).toBeVisible();
  await expect(progressBar).toHaveAttribute(
    "aria-valuetext",
    /^(Sending the invoice…( \d+%)?|Reading the invoice…)$/,
  );
  await expect(page.locator(".reading-spinner")).toBeVisible();

  // The form's fields and step controls are disabled while reading; only Stop stays active.
  await expect(
    page.locator("label", { hasText: /^\s*Supplier/ }).locator("select"),
  ).toBeDisabled();
  await expect(page.getByLabel("Invoice reference")).toBeDisabled();
  await expect(button(page, "Next")).toBeDisabled();
  await expect(button(page, "Cancel")).toBeDisabled();
  await expect(button(page, "Stop reading the invoice")).toBeEnabled();
  await expectAccessible(page, "Purchases, reading an invoice");

  await button(page, "Stop reading the invoice").click();
  const notice = page.locator(".read-notice");
  await expect(notice).toHaveClass(/\bnotice\b/);
  await expect(
    notice.getByText(
      "You stopped reading the invoice, so nothing was filled in.",
    ),
  ).toBeVisible();
  await expect(button(page, "Fill in from an invoice")).toBeFocused();
  await expect(page.locator(".reading-progress")).toHaveCount(0);
  await expect(button(page, "Next")).toBeEnabled();
  await expect(button(page, "Clear the form")).toHaveCount(0);
  await expectAccessible(page, "Purchases, stopped reading an invoice");
  await button(page, "Next").click();
  await expect(page.getByLabel("Item")).toHaveValue("Compost 50L");
  answer(streamed);
});

test("a photographed invoice failure shows a focused red alert card when OCR is unavailable", async ({
  page,
}) => {
  const unavailable = [
    { stage: "Reading" },
    { stage: "Failed", reason: "OcrUnavailable" },
  ]
    .map((line) => JSON.stringify(line))
    .join("\n");
  await standIn(page, [], { onRead: () => Promise.resolve(unavailable) });
  await openPurchases(page);

  await expect(fileInput(page)).toHaveAttribute(
    "accept",
    "application/pdf,image/*",
  );
  await fileInput(page).setInputFiles({
    name: "invoice-photo.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  });

  const alert = page.locator(".read-notice[role=alert]");
  await expect(alert).toBeVisible();
  await expect(alert).toHaveClass(/\bproblem\b/);
  await expect(alert).toBeFocused();
  await expect(
    alert.getByText(
      "Photos and scans can't be read just now. You can still use a digital PDF invoice, or type the invoice in.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Read an invoice with AI" }),
  ).toHaveCount(0);
  await expectAccessible(page, "Purchases, invoice read failed");

  // Going on to type it in leaves the failed reading behind, so it can't be taken for a problem with the next step.
  await page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select")
    .selectOption(hillside);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByRole("heading", { name: "Items and costs" }),
  ).toBeVisible();
  await expect(alert).toHaveCount(0);
});

test("AI invoice reading is offered only when configured and sends engine=ai", async ({
  page,
}) => {
  const engines: (string | null)[] = [];
  const reply = [
    { stage: "Reading" },
    {
      stage: "Done",
      draft: {
        reference: "AI-42",
        date: "2026-04-12",
        supplierName: "Hillside Plants",
        supplierId: hillside,
        lines: [
          {
            description: "Tomato Moneymaker seeds",
            quantity: 1,
            netCost: 4.0,
            vat: 0.0,
            vatBand: "Zero",
            isPlants: true,
            kind: "Seed",
          },
        ],
        totals: { net: 4.0, vat: 0.0, total: 4.0 },
        vatRounding: "Total",
        warnings: [],
        source: "Ai",
      },
    },
  ]
    .map((line) => JSON.stringify(line))
    .join("\n");

  await standIn(page, [], {
    assistantStatus: { canAsk: true, setUp: true, readsImages: true },
    onRead: (engine) => {
      engines.push(engine);
      return Promise.resolve(reply);
    },
  });
  await openPurchases(page);

  const aiBtn = page.getByRole("button", { name: "Read an invoice with AI" });
  await expect(aiBtn).toBeVisible();
  const chooserPromise = page.waitForEvent("filechooser");
  await aiBtn.click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: "invoice.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4\n%%EOF\n"),
  });

  await expect.poll(() => engines).toEqual(["ai"]);
  await expect(page.getByLabel("Invoice reference")).toHaveValue("AI-42");
});

test("pressing Change while an invoice is reading cancels the read and keeps the saved purchase", async ({
  page,
}) => {
  const purchaseId = "0193a6f0-0000-7000-8000-0000000000c2";
  const lineId = "0193a6f0-0000-7000-8000-0000000000e9";
  let answer: (body: string) => void = () => undefined;
  const corrections: { id: string; body: Record<string, unknown> }[] = [];

  await standIn(page, [], {
    purchases: [
      {
        id: purchaseId,
        supplierId: hillside,
        supplierName: "Hillside Plants",
        purchasedOn: "2026-04-10",
        reference: "INV-SAVED",
        notes: null,
        paidOn: null,
        voided: false,
        netTotal: 25,
        vatTotal: 5,
        lines: [
          {
            id: lineId,
            description: "Saved compost",
            quantity: 5,
            netCost: 25,
            vat: 5,
            batchCount: 0,
            isPlants: false,
            kind: "Sundries",
          },
        ],
        receiptIds: [],
      },
    ],
    onRead: () => new Promise<string>((resolve) => (answer = resolve)),
    onCorrect: (id, body) => {
      corrections.push({ id, body });
      return { status: 201, json: { id: body.id } };
    },
  });

  await openPurchases(page);
  await fileInput(page).setInputFiles(pdf);
  await expect(
    page.getByRole("progressbar", { name: "Reading the invoice" }),
  ).toBeVisible();

  await button(page, "Back to Supplier invoices").click();
  await page.getByRole("button", { name: /Hillside Plants/ }).click();
  await button(page, "Change").click();
  await expect(
    page.getByRole("heading", { name: "Change this supplier invoice" }),
  ).toBeVisible();

  // Let the delayed read finish after switching to the saved purchase's edit form.
  answer(streamed);
  await page.waitForTimeout(150);

  await expect(page.getByLabel("Invoice reference")).toHaveValue("INV-SAVED");
  await expect(page.locator(".read-notice")).toHaveCount(0);
  await button(page, "Next").click();
  const items = page.locator(".card.purchase-item");
  await expect(items).toHaveCount(1);
  await expect(items.nth(0).getByLabel("Item")).toHaveValue("Saved compost");
  await expect(
    items.nth(0).getByLabel("Cost of all of these, before VAT (£)"),
  ).toHaveValue("25.00");
  await expect(items.nth(0).getByLabel("VAT (£)", { exact: true })).toHaveValue(
    "5.00",
  );

  await button(page, "Next").click();
  await button(page, "Save changes").click();
  await expect.poll(() => corrections.length).toBe(1);
  expect(corrections[0].id).toBe(purchaseId);
  expect(corrections[0].body).toMatchObject({
    supplierId: hillside,
    purchasedOn: "2026-04-10",
    reference: "INV-SAVED",
    lines: [
      {
        description: "Saved compost",
        quantity: 5,
        netCost: 25,
        vat: 5,
        kind: "Sundries",
        replacesLineId: lineId,
      },
    ],
  });
});

test("a backdated invoice at 17.5% opens with £17.50 VAT on £100 and no false totals warning", async ({
  page,
}) => {
  const backdated = [
    { stage: "Reading" },
    { stage: "Checking" },
    {
      stage: "Done",
      draft: {
        reference: "INV-2010",
        date: "2010-06-01",
        supplierName: "Hillside Plants",
        supplierId: hillside,
        totals: { net: 100, vat: 17.5, total: 117.5 },
        vatRounding: "Total",
        source: "TextLayer",
        warnings: [],
        vatRates: { standard: 17.5, reduced: 5 },
        lines: [
          {
            description: "Heather 9cm",
            quantity: 50,
            netCost: 100,
            unitPrice: 2,
            vatBand: "Standard",
            vat: null,
            isPlants: true,
            kind: "Plants",
            unsure: false,
            unsureReason: null,
          },
        ],
      },
    },
  ]
    .map((line) => JSON.stringify(line))
    .join("\n");

  await standIn(page, [], {
    rateChanges: [
      {
        band: "Standard",
        percent: 17.5,
        from: "2000-01-01",
        setBy: null,
        setAt: "2000-01-01T00:00:00Z",
      },
      {
        band: "Reduced",
        percent: 5,
        from: "2000-01-01",
        setBy: null,
        setAt: "2000-01-01T00:00:00Z",
      },
      {
        band: "Standard",
        percent: 20,
        from: "2011-01-04",
        setBy: "Sam Fielding",
        setAt: "2011-01-04T09:00:00Z",
      },
    ],
    onRead: () => Promise.resolve(backdated),
  });

  await openPurchases(page);
  await fileInput(page).setInputFiles(pdf);

  const notice = page.locator(".read-notice");
  await expect(notice).toHaveClass(/\bdone\b/);
  await button(page, "Next").click();
  await expect(page.getByLabel("VAT rate")).toHaveValue("17.5");
  await expect(page.getByLabel("VAT (£)", { exact: true })).toHaveValue(
    "17.50",
  );
  await button(page, "Next").click();
  await expect(page.getByText("VAT at 17.5%: £17.50")).toBeVisible();
  await expect(page.getByText("Total with VAT: £117.50")).toBeVisible();
  await expect(
    page.getByText("This matches the invoice's total."),
  ).toBeVisible();

  // Moving the date across the rate change updates untyped lines to today's standard rate.
  await button(page, "Back").click();
  await button(page, "Back").click();
  await page
    .locator("fieldset.day-picker")
    .getByRole("button", { name: "Today" })
    .click();
  await button(page, "Next").click();
  await expect(page.getByLabel("VAT rate")).toHaveValue("20");
  await expect(page.getByLabel("VAT (£)", { exact: true })).toHaveValue(
    "20.00",
  );
});

test("unread scanned pages stay amber and a read with no items never turns blue", async ({
  page,
}) => {
  const replies = [
    [
      { stage: "Reading" },
      {
        stage: "Done",
        draft: {
          reference: "INV-MIXED",
          date: "2026-10-05",
          supplierName: "Hillside Plants",
          supplierId: hillside,
          totals: { net: 50, vat: 10, total: 60 },
          vatRounding: "Total",
          source: "TextLayer",
          warnings: [{ code: "ScannedPagesNotRead", found: 2, printed: null }],
          lines: [
            {
              description: "Sage 9cm",
              quantity: 25,
              netCost: 50,
              unitPrice: 2,
              vatBand: "Standard",
              vat: null,
              isPlants: true,
              kind: "Plants",
              unsure: false,
              unsureReason: null,
            },
          ],
        },
      },
    ]
      .map((line) => JSON.stringify(line))
      .join("\n"),
    [
      { stage: "Reading" },
      {
        stage: "Done",
        draft: {
          reference: "INV-EMPTY",
          date: "2026-10-05",
          supplierName: "Hillside Plants",
          supplierId: hillside,
          totals: { net: null, vat: null, total: null },
          vatRounding: null,
          source: "TextLayer",
          warnings: [],
          lines: [],
        },
      },
    ]
      .map((line) => JSON.stringify(line))
      .join("\n"),
  ];
  let call = 0;

  await standIn(page, [], {
    onRead: () => Promise.resolve(replies[call++]),
  });

  await openPurchases(page);
  await fileInput(page).setInputFiles(pdf);

  const notice = page.locator(".read-notice");
  await expect(notice).toHaveClass(/\bcaution\b/);
  await expect(
    notice.getByText(
      "2 scanned pages of this invoice couldn't be read just now, so their items aren't here. Please add them from the invoice.",
    ),
  ).toBeVisible();

  await notice.getByRole("button", { name: "Clear the form" }).click();
  await fileInput(page).setInputFiles(pdf);

  await expect(notice).toHaveClass(/\bcaution\b/);
  await expect(notice).not.toHaveClass(/\bdone\b/);
  await expect(
    notice.getByText(
      "No items could be found in that invoice, so please type them in yourself.",
    ),
  ).toBeVisible();
  await expect(
    notice.getByRole("button", { name: "Clear the form" }),
  ).toBeVisible();
});

test("seed, plants and sundries fit on one row, save kind, and start a seed lot from a seed line", async ({
  page,
}) => {
  const now = new Date();
  const isoLocal = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const twoDaysAgoDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 2,
  );
  const threeDaysAgoDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 3,
  );
  const purchasedOn = isoLocal(twoDaysAgoDate);
  const beforePurchaseLabel = threeDaysAgoDate.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const saved: unknown[] = [];
  await standIn(page, saved, {
    plants: [
      {
        id: "0193a6f0-0000-7000-8000-0000000000a1",
        commonName: "Lavender",
        variety: "Hidcote",
        botanicalName: "Lavandula angustifolia",
        hasPhoto: false,
      },
    ],
    purchases: [
      {
        id: "0193a6f0-0000-7000-8000-0000000000c3",
        supplierId: hillside,
        supplierName: "Hillside Plants",
        purchasedOn,
        reference: "INV-SEED",
        notes: null,
        paidOn: null,
        voided: false,
        netTotal: 32,
        vatTotal: 4.4,
        lines: [
          {
            id: "0193a6f0-0000-7000-8000-0000000000e3",
            description: "Lavender 'Hidcote' seed",
            quantity: 5,
            netCost: 10,
            vat: 0,
            batchCount: 0,
            isPlants: true,
            kind: "Seed",
          },
          {
            id: "0193a6f0-0000-7000-8000-0000000000e4",
            description: "Rosemary plugs",
            quantity: 24,
            netCost: 12,
            vat: 2.4,
            batchCount: 0,
            isPlants: true,
            kind: "Plants",
          },
          {
            id: "0193a6f0-0000-7000-8000-0000000000e5",
            description: "Carriage",
            quantity: 1,
            netCost: 10,
            vat: 2,
            batchCount: 0,
            isPlants: false,
            kind: "Sundries",
          },
        ],
        receiptIds: [],
      },
    ],
  });

  await openPurchases(page);
  await page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select")
    .selectOption({ label: "Hillside Plants" });
  await button(page, "Next").click();

  const kindGroup = page.getByRole("group", { name: "What it is" });
  const seedButton = kindGroup.getByRole("button", {
    name: "Seed",
    exact: true,
  });
  const plantsButton = kindGroup.getByRole("button", {
    name: "Plants",
    exact: true,
  });
  const sundriesButton = kindGroup.getByRole("button", {
    name: "Sundries",
    exact: true,
  });

  // New lines start as Plants, and all three buttons fit on one row with equal width and no clipping.
  await expect(plantsButton).toHaveAttribute("aria-pressed", "true");
  const boxes = await Promise.all([
    seedButton.boundingBox(),
    plantsButton.boundingBox(),
    sundriesButton.boundingBox(),
  ]);
  expect(boxes.every((box) => box !== null)).toBe(true);
  const [seedBox, plantsBox, sundriesBox] = boxes as NonNullable<
    (typeof boxes)[number]
  >[];
  expect(Math.abs(seedBox.y - plantsBox.y)).toBeLessThan(2);
  expect(Math.abs(plantsBox.y - sundriesBox.y)).toBeLessThan(2);
  expect(Math.abs(seedBox.width - plantsBox.width)).toBeLessThan(2);
  expect(Math.abs(plantsBox.width - sundriesBox.width)).toBeLessThan(2);
  for (const choice of [seedButton, plantsButton, sundriesButton]) {
    const fits = await choice.evaluate(
      (el) => el.scrollWidth <= el.clientWidth + 1,
    );
    expect(fits).toBe(true);
  }

  // The sundries explanation shows only while Sundries is selected.
  const sundriesHelp = page.getByText(
    "Compost, pots, trays, labels, delivery or other supplies that don't start plant batches.",
  );
  await expect(sundriesHelp).toHaveCount(0);
  await sundriesButton.click();
  await expect(sundriesHelp).toBeVisible();
  await seedButton.click();
  await expect(sundriesHelp).toHaveCount(0);
  await expect(seedButton).toHaveAttribute("aria-pressed", "true");

  // Saving a Seed line sends kind: "Seed".
  await page.getByLabel("Item").fill("Sweet pea seed");
  await page.getByLabel("Quantity").fill("3");
  await page.getByLabel("Cost of all of these, before VAT (£)").fill("6.00");
  await page.getByLabel("VAT rate").selectOption("0");
  await expectAccessible(page, "Purchases, adding a seed item");

  await button(page, "Next").click();
  await button(page, "Save supplier invoice").click();
  await expect.poll(() => saved.length).toBe(1);
  const posted = saved[0] as { lines: { description: string; kind: string }[] };
  expect(posted.lines).toEqual([
    expect.objectContaining({ description: "Sweet pea seed", kind: "Seed" }),
  ]);

  // Open the existing purchase details: Start a batch shows on Seed and Plants lines, and never on Sundries.
  await page.getByRole("button", { name: /Hillside Plants.*3 items/ }).click();
  const detailLines = page.locator(".detail-line");
  await expect(detailLines).toHaveCount(3);
  await expect(
    detailLines.nth(0).getByRole("button", { name: "Start a batch" }),
  ).toBeVisible();
  await expect(
    detailLines.nth(1).getByRole("button", { name: "Start a batch" }),
  ).toBeVisible();
  await expect(
    detailLines.nth(2).getByRole("button", { name: "Start a batch" }),
  ).toHaveCount(0);

  // Starting a batch from the Seed line opens New batch as a seed lot.
  await detailLines
    .nth(0)
    .getByRole("button", { name: "Start a batch" })
    .click();
  await expect(
    page.getByText("From supplier invoice: Lavender 'Hidcote' seed"),
  ).toBeVisible();
  await page.getByRole("button", { name: /Lavender 'Hidcote'/ }).click();

  // Step 2: shows the seed measure choices and does not prefill the 5 packets as 5 seeds.
  await expect(page.getByText("How much seed went in?")).toBeVisible();
  await expect(page.getByTestId("quantity")).toHaveText("1");
  await button(page, "Next").click();

  // Step 3: Seed is selected, sowing day starts on today with purchase date as earliest allowed,
  // supplier is prefilled, Sow by is shown, and origin stays GB.
  await expect(button(page, "Seed")).toHaveAttribute("aria-pressed", "true");
  const dateFieldset = page.getByRole("group", {
    name: "When were they sown?",
  });
  await expect(dateFieldset).toBeVisible();
  await expect(
    dateFieldset.getByRole("button", { name: "Today", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    dateFieldset.getByRole("button", { name: "Yesterday", exact: true }),
  ).toBeEnabled();
  await dateFieldset.getByRole("button", { name: "Another day" }).click();
  if (threeDaysAgoDate.getMonth() !== now.getMonth()) {
    const previousMonth = dateFieldset.getByRole("button", {
      name: "Previous month",
    });

    if (twoDaysAgoDate.getMonth() === now.getMonth()) {
      await expect(previousMonth).toBeDisabled();
    } else {
      await previousMonth.click();
      await expect(
        dateFieldset.getByRole("button", {
          name: beforePurchaseLabel,
          exact: true,
        }),
      ).toBeDisabled();
    }
  } else {
    await expect(
      dateFieldset.getByRole("button", {
        name: beforePurchaseLabel,
        exact: true,
      }),
    ).toBeDisabled();
  }

  await expect(
    page.locator("label", { hasText: /^\s*Supplier/ }).locator("select"),
  ).toHaveValue(hillside);
  await expect(page.getByText("Sow by")).toBeVisible();
  await expect(
    page
      .locator("label", { hasText: /^\s*Country of origin/ })
      .locator("select"),
  ).toHaveValue("GB");
  await expectAccessible(page, "Start batch from seed purchase, where from");
});
