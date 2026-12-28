import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("desktop purchases table, popover, detail page and 4-step supplier wizard work end to end", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });

  const seedSupplierId = "00000000-0000-0000-0000-000000000101";
  const compostSupplierId = "00000000-0000-0000-0000-000000000102";
  const newSupplierId = "00000000-0000-0000-0000-000000000103";
  const seedPurchaseId = "00000000-0000-0000-0000-000000000201";
  const compostPurchaseId = "00000000-0000-0000-0000-000000000202";
  const receiptId = "00000000-0000-0000-0000-000000000301";

  const suppliers: Record<string, unknown>[] = [
    {
      id: seedSupplierId,
      name: "Chiltern Seeds",
      contactName: "Claire",
      phone: "01229 581137",
      email: "sales@chiltern.example",
      address: "Ulverston",
      accountReference: "CH-1",
      supplies: "Vegetable and flower seed",
      typicalLeadTimeDays: 3,
      passportRegistrationNumber: "GB 12345",
      otherRegistrations:
        "DEFRA Seed Merchant 40123 · Organic Certification UK-ORG-09",
      notes: "Reliable germination",
      archived: false,
      hasLogo: false,
      purchaseCount: 1,
      lastPurchaseOn: "2026-12-02",
      totalSpend: 30,
    },
    {
      id: compostSupplierId,
      name: "Abbey Compost",
      contactName: null,
      phone: null,
      email: null,
      address: null,
      accountReference: null,
      supplies: "Peat-free compost and trays",
      typicalLeadTimeDays: 5,
      passportRegistrationNumber: null,
      otherRegistrations: null,
      notes: null,
      archived: false,
      hasLogo: false,
      purchaseCount: 1,
      lastPurchaseOn: "2026-11-28",
      totalSpend: 120,
    },
  ];

  const purchases = [
    {
      id: seedPurchaseId,
      supplierId: seedSupplierId,
      supplierName: "Chiltern Seeds",
      purchasedOn: "2026-12-02",
      reference: "INV-500",
      notes: null,
      paidOn: null,
      voided: false,
      netTotal: 25,
      vatTotal: 5,
      supplierHasLogo: false,
      receiptIds: [receiptId],
      receipts: [{ id: receiptId, contentType: "image/png" }],
      lines: [
        {
          id: "00000000-0000-0000-0000-000000000401",
          description: "Tomato Sungold",
          quantity: 2,
          netCost: 15,
          vat: 3,
          batchCount: 0,
          isPlants: true,
          kind: "Seed",
        },
        {
          id: "00000000-0000-0000-0000-000000000402",
          description: "Pepper Jalapeno",
          quantity: 1,
          netCost: 10,
          vat: 2,
          batchCount: 0,
          isPlants: true,
          kind: "Seed",
        },
      ],
    },
    {
      id: compostPurchaseId,
      supplierId: compostSupplierId,
      supplierName: "Abbey Compost",
      purchasedOn: "2026-11-28",
      reference: "INV-412",
      notes: null,
      paidOn: "2026-11-29",
      voided: false,
      netTotal: 100,
      vatTotal: 20,
      supplierHasLogo: false,
      receiptIds: [],
      receipts: [],
      lines: [
        {
          id: "00000000-0000-0000-0000-000000000403",
          description: "Peat-free potting compost",
          quantity: 20,
          netCost: 100,
          vat: 20,
          batchCount: 0,
          isPlants: false,
          kind: "Sundries",
        },
      ],
    },
  ];

  let imported: unknown;
  let delivery: unknown;
  let uploadedLogo = false;
  const tinyPng = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00,
    0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
    0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49,
    0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
  ]);

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const method = request.method();

    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, json: body });

    if (path === "/api/pot-sizes")
      return json([
        {
          id: "pot9",
          name: "9 cm",
          quantityInStock: 12,
          archived: false,
          estimated: true,
        },
      ]);
    if (path === `/api/pot-sizes/from-purchase/${purchases[1].lines[0].id}`) {
      if (method === "POST") {
        delivery = request.postDataJSON();
        Object.assign(purchases[1].lines[0], {
          stockPotSizeId: "pot9",
          stockPotSizeName: "9 cm",
          potsReceived: 100,
        });
      } else if (method === "DELETE") {
        Object.assign(purchases[1].lines[0], {
          stockPotSizeId: null,
          stockPotSizeName: null,
          potsReceived: null,
        });
      }
      return route.fulfill({ status: 204 });
    }
    if (
      path === `/api/consumables/from-purchase/${purchases[1].lines[0].id}` &&
      method === "POST"
    ) {
      imported = request.postDataJSON();
      Object.assign(purchases[1].lines[0], { inConsumables: true });
      return route.fulfill({ status: 204 });
    }
    if (path === "/api/account/me") {
      return json({
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      });
    }
    if (path === "/api/bench/people") return json(null);
    if (path === "/api/backups/status")
      return json({ known: true, healthy: true });
    if (path === "/api/money/summary")
      return json({ months: [], owed: 30, owedToUs: 0 });
    if (path === "/api/settings/features") {
      return json(
        ["Passports", "Invoices", "Purchases", "Jobs", "TraySales"].map(
          (feature) => ({ feature, on: true }),
        ),
      );
    }
    if (path === "/api/settings/vat-rates") {
      return json({ standard: 20, reduced: 5, changes: [] });
    }
    if (path === "/api/purchases" && method === "GET") {
      const filterSupplier = url.searchParams.get("supplierId");
      return json(
        filterSupplier
          ? purchases.filter((item) => item.supplierId === filterSupplier)
          : purchases,
      );
    }
    if (path === `/api/purchases/receipts/${receiptId}`) {
      return route.fulfill({
        status: 200,
        contentType: "image/png",
        body: tinyPng,
      });
    }
    if (path === "/api/suppliers" && method === "GET") {
      return json(suppliers);
    }
    if (path === "/api/suppliers" && method === "POST") {
      const body = request.postDataJSON() as Record<string, unknown>;
      suppliers.push({
        id: newSupplierId,
        ...body,
        archived: false,
        hasLogo: false,
        purchaseCount: 0,
        lastPurchaseOn: null,
        totalSpend: 0,
      });
      return json({ id: newSupplierId }, 201);
    }
    if (path === `/api/suppliers/${newSupplierId}/logo` && method === "PUT") {
      uploadedLogo = true;
      const added = suppliers.find((s) => s.id === newSupplierId);
      if (added) added.hasLogo = true;
      return route.fulfill({ status: 204 });
    }
    if (path === `/api/suppliers/${newSupplierId}/logo` && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "image/png",
        body: tinyPng,
      });
    }

    return json([]);
  });

  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Buying" })
    .click();

  // Purchases list shows single Add a purchase button, summary counts, filters, sorting and hover popover.
  await expect(button(page, "Add a supplier invoice")).toBeVisible();
  const table = page.getByRole("table", { name: "Supplier invoices" });
  await expect(table.getByText("2 items · seed")).toBeVisible();
  await expect(table.getByText("1 item · sundries")).toBeVisible();
  await expectAccessible(page, "Purchases list desktop");

  await table.getByRole("button", { name: /Abbey Compost/ }).click();
  await button(page, "Add to Pot sizes").click();
  const potSize = page.getByRole("combobox", { name: "Pot size", exact: true });
  await expect(potSize).toBeVisible();
  await potSize.selectOption("pot9");
  await page.getByLabel("Number of pots to add").fill("100");
  await expect(page.getByText(/about 112 pots/)).toBeVisible();
  await expectAccessible(page, "Receive pots");
  await button(page, "Add pots to stock").click();
  await expect(page.getByText("9 cm · 100 received")).toBeVisible();
  expect(delivery).toEqual({
    potSizeId: "pot9",
    quantity: 100,
    fromEmpty: false,
  });
  await expect(button(page, "Add to Consumables")).toHaveCount(0);
  await button(page, "Remove pot link").click();
  await button(page, "Remove link").click();
  await button(page, "Add to Consumables").click();
  await expect(page.getByLabel("Item name")).toHaveValue(
    "Peat-free potting compost",
  );
  await page.getByLabel("Unit", { exact: true }).fill("litres");
  await page.getByLabel("Amount in stock").fill("100");
  await button(page, "Add to stock").click();
  await expect(page.getByText("In Consumables", { exact: true })).toBeVisible();
  expect(imported).toEqual({
    name: "Peat-free potting compost",
    unit: "litres",
    quantity: 100,
  });
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Supplier invoices", exact: true })
    .click();

  // Hovering a row shows its items and totals in a popover.
  await table.getByRole("button", { name: "2 items · seed" }).hover();
  const popover = page.getByRole("tooltip");
  await expect(popover).toContainText("Tomato Sungold");
  await expect(popover).toContainText("Pepper Jalapeno");

  // Filter pills narrow to unpaid + seed.
  await page.getByRole("button", { name: /Not paid/ }).click();
  await expect(table.getByText("Abbey Compost")).toHaveCount(0);
  await expect(table.getByText("Chiltern Seeds")).toBeVisible();

  // Clicking a purchase opens its tabbed details page, with the original invoice on the Invoice tab.
  await table.getByRole("button", { name: /Chiltern Seeds/ }).click();
  await expect(
    page.getByRole("heading", { name: "Chiltern Seeds", exact: true }),
  ).toBeVisible();
  await expect(button(page, "Overview")).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expectAccessible(page, "Purchase detail desktop");
  await button(page, "Invoice (1)").click();
  await expect(
    page.getByRole("link", { name: "Download the invoice" }),
  ).toBeVisible();
  await expect(page.getByAltText(/Saved invoice or receipt/)).toBeVisible();
  await expectAccessible(page, "Purchase detail invoice tab");

  // Jumping from Purchase details to Supplier details shows its purchases.
  await button(page, "Overview").click();
  await button(page, "Open supplier").click();
  await expect(
    page.getByRole("heading", { name: "Chiltern Seeds", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Vegetable and flower seed")).toBeVisible();
  await expect(page.getByText("£30.00").first()).toBeVisible();
  await expect(page.getByText("INV-500")).toBeVisible();
  await expectAccessible(page, "Supplier detail desktop");

  // 4-step Add a supplier wizard with logo upload.
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Suppliers", exact: true })
    .click();
  await button(page, "Add a supplier").click();
  await expect(page.getByText("Step 1 of 4", { exact: true })).toBeVisible();
  await page.getByLabel("Name").fill("Meadow Seed Co");
  await page.getByLabel("Upload a logo").setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: tinyPng,
  });
  await button(page, "Next").click();
  await expect(page.getByText("Step 2 of 4", { exact: true })).toBeVisible();
  await page.getByLabel("Contact name").fill("Pat");
  await button(page, "Next").click();
  await expect(page.getByText("Step 3 of 4", { exact: true })).toBeVisible();
  await page.getByLabel("Passport registration number").fill("GB 77777");
  await button(page, "Next").click();
  await expect(page.getByText("Step 4 of 4", { exact: true })).toBeVisible();
  await page.getByLabel("What they supply").fill("Organic herb seed");
  await expectAccessible(page, "Supplier wizard step 4");
  await button(page, "Add this supplier").click();

  await expect(
    page.getByRole("heading", { name: "Meadow Seed Co", exact: true }),
  ).toBeVisible();
  expect(uploadedLogo).toBe(true);
  await expect(page.getByText("Organic herb seed")).toBeVisible();
  await expect(page.getByText("GB 77777")).toBeVisible();

  // Back on the Suppliers grid: verify landscape logo badge, aligned card footers, clean stats and search bar.
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Suppliers", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Suppliers" })).toBeVisible();
  const searchInput = page.getByPlaceholder("Name or registration");
  await expect(searchInput).toBeVisible();

  const chilternCard = page.getByRole("button", { name: /Chiltern Seeds/ });
  await expect(chilternCard).toContainText("Passport GB 12345");
  await expect(chilternCard).toContainText("£30.00");
  await expect(chilternCard).toContainText("1 supplier invoice");
  await expect(chilternCard).not.toContainText("(1)");

  const meadowCard = page.getByRole("button", { name: /Meadow Seed Co/ });
  await expect(meadowCard).toContainText("No supplier invoices yet");
  await expect(meadowCard).not.toContainText("£0.00");
  const meadowBadge = meadowCard.locator(".supplier-badge.has-image");
  await expect(meadowBadge).toBeVisible();
  const badgeBox = await meadowBadge.boundingBox();
  expect(badgeBox).not.toBeNull();
  expect(badgeBox!.width).toBeGreaterThan(badgeBox!.height * 1.4);

  const footBoxes = await page
    .locator(".supplier-card-foot")
    .evaluateAll((els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom };
      }),
    );
  expect(footBoxes.length).toBe(3);
  const firstRowBottom = footBoxes[0].bottom;
  for (const box of footBoxes) {
    expect(Math.abs(box.bottom - firstRowBottom)).toBeLessThanOrEqual(2);
  }

  await expectAccessible(page, "Suppliers grid desktop");

  await searchInput.fill("Meadow");
  await expect(meadowCard).toBeVisible();
  await expect(chilternCard).toHaveCount(0);
});
