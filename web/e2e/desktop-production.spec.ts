import { expect, test } from "./fixtures";

test("choose trays by row or tick box and record germination without counting", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const row = (labelCode: string, commonName: string) => ({
    containerId: `tray-${labelCode}`,
    labelCode,
    batchId: `batch-${labelCode}`,
    traceabilityCode: `B-${labelCode}`,
    plantId: "plant",
    commonName,
    variety: null,
    botanicalName: null,
    quantity: 20,
    stage: "Sown",
    stageSince: "2026-11-01T09:00:00Z",
    locationName: "Greenhouse 1",
    potSizeName: null,
    supplierName: "Chiltern seeds",
    hasPhoto: false,
    locationId: "greenhouse",
    notCounted: false,
  });
  const production = [
    {
      ...row("C000002", "Forking Larkspur"),
      notCounted: true,
      quantity: 0,
      sown: { sownAs: "About", sownAmount: 100 },
    },
    row("C000003", "Cornflower"),
    { ...row("C000004", "Lavender"), stage: "Ready" },
  ];
  const recorded: string[] = [];
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "POST" && url.pathname.endsWith("/germinated")) {
      const tray = production.find(
        (item) =>
          url.pathname === `/api/containers/${item.containerId}/germinated`,
      );
      const body = request.postDataJSON();
      expect(body).toEqual({
        eventId: expect.any(String),
        occurredAt: expect.any(String),
        onlyIfSown: true,
      });
      expect(tray?.stage).toBe("Sown");
      tray!.stage = "Germinated";
      recorded.push(tray!.labelCode);
      await route.fulfill({ status: 201, json: { eventId: body.eventId } });
      return;
    }
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/production": production,
    };
    await route.fulfill({
      json: Object.hasOwn(data, url.pathname) ? data[url.pathname] : [],
    });
  });

  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Production" })
    .click();
  await page.getByRole("button", { name: "Trays & bulk work" }).click();
  await page.getByRole("button", { name: "Choose several" }).click();

  const table = page.locator(".data-table");
  await table.getByRole("row", { name: /C000002/ }).click();
  await expect(page.getByText("1 tray chosen")).toBeVisible();
  await expect(
    table.getByRole("checkbox", { name: "Choose C000002" }),
  ).toBeChecked();

  await table.getByRole("checkbox", { name: "Choose C000003" }).click();
  await expect(page.getByText("2 trays chosen")).toBeVisible();

  await table.getByRole("row", { name: /C000002/ }).click();
  await expect(page.getByText("1 tray chosen")).toBeVisible();
  await expect(
    table.getByRole("checkbox", { name: "Choose C000002" }),
  ).not.toBeChecked();

  const actions = page.getByRole("region", {
    name: "Work on the chosen trays",
  });
  const germinated = actions.getByRole("button", {
    name: "Germinated",
    exact: true,
  });
  const sown = page
    .getByRole("group", { name: "Stage" })
    .getByRole("button", { name: /^Sown/ });
  await table.getByRole("checkbox", { name: "Choose C000004" }).check();
  await sown.click();
  await expect(germinated).toHaveCount(0);
  await expect(
    actions.getByText(/Germinated is only for trays still at the Sown stage/),
  ).toBeVisible();

  await actions.getByRole("button", { name: "Clear" }).click();
  await page.getByRole("button", { name: "Choose all 2 shown" }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(germinated).toBeHidden();
  await actions.getByRole("button", { name: "Actions" }).click();
  await expect(germinated).toBeVisible();
  expect(
    await page
      .locator("html")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBe(0);

  await page.setViewportSize({ width: 1280, height: 800 });
  await germinated.click();
  await expect(
    actions.getByText(/Record 2 trays as germinated without a count/),
  ).toBeVisible();
  await actions.getByRole("button", { name: "Record germination" }).click();
  await expect(
    page.getByRole("status").filter({
      hasText: "2 trays were recorded as germinated without a count.",
    }),
  ).toBeVisible();
  expect(recorded.sort()).toEqual(["C000002", "C000003"]);

  await page
    .getByRole("group", { name: "Stage" })
    .getByRole("button", { name: /^Germinated/ })
    .click();
  await expect(table.getByRole("row", { name: /C000002/ })).toContainText(
    "About 100 seeds",
  );
  await expect(table.getByRole("row", { name: /C000003/ })).toContainText(
    "Germinated",
  );
  await expect(table.getByRole("row", { name: /C000004/ })).toHaveCount(0);
});

test("overview stat tiles jump straight to ready trays on a desk", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/money/summary": { owed: 0 },
      "/api/production": [
        {
          containerId: "tray-ready",
          labelCode: "C000010",
          batchId: "batch-ready",
          traceabilityCode: "B000010",
          plantId: "plant-1",
          commonName: "Lavender",
          variety: null,
          botanicalName: null,
          quantity: 12,
          stage: "Ready",
          stageSince: "2026-11-10T09:00:00Z",
          locationName: "Bench 1",
          potSizeName: "9cm",
          supplierName: null,
          hasPhoto: false,
          locationId: "bench-1",
          notCounted: false,
        },
        {
          containerId: "tray-sown",
          labelCode: "C000011",
          batchId: "batch-sown",
          traceabilityCode: "B000011",
          plantId: "plant-2",
          commonName: "Thyme",
          variety: null,
          botanicalName: null,
          quantity: 20,
          stage: "Sown",
          stageSince: "2026-11-12T09:00:00Z",
          locationName: "Greenhouse 1",
          potSizeName: null,
          supplierName: null,
          hasPhoto: false,
          locationId: "gh-1",
          notCounted: false,
        },
      ],
      "/api/lifecycles": [
        {
          kind: "batch",
          id: "batch-ready",
          title: "Lavender",
          variety: null,
          botanicalName: "Lavandula angustifolia",
          plantId: "plant-1",
          hasPhoto: false,
          stage: "Ready",
          source: "SeedLot",
          supplierId: null,
          supplierName: null,
          purchaseId: null,
          purchaseReference: null,
          purchasedOn: null,
          sourceReference: null,
          originCountry: "GB",
          sowBy: null,
          hasPurchaseLink: false,
          hasProvenanceGap: false,
          provenanceGapReason: null,
          passportReady: true,
          provenanceComplete: true,
          isFinished: false,
          seedInitialAmount: null,
          seedRemainingAmount: null,
          seedUnit: null,
          seedsPerPacket: null,
          batchCount: 1,
          containerCount: 1,
          growingNow: 30,
          germinatedTotal: 0,
          lostTotal: 0,
          soldTotal: 0,
          notCounted: false,
          totalCost: null,
          unitCost: null,
          traceabilityCodes: ["B000010"],
          containerLabels: ["C000010"],
          startedAt: "2026-11-10T09:00:00Z",
          latestActivityAt: "2026-11-10T09:00:00Z",
        },
        {
          kind: "batch",
          id: "batch-sown",
          title: "Thyme",
          variety: null,
          botanicalName: "Thymus vulgaris",
          plantId: "plant-2",
          hasPhoto: false,
          stage: "Sown",
          source: "SeedLot",
          supplierId: null,
          supplierName: null,
          purchaseId: null,
          purchaseReference: null,
          purchasedOn: null,
          sourceReference: null,
          originCountry: "GB",
          sowBy: null,
          hasPurchaseLink: false,
          hasProvenanceGap: false,
          provenanceGapReason: null,
          passportReady: false,
          provenanceComplete: true,
          isFinished: false,
          seedInitialAmount: null,
          seedRemainingAmount: null,
          seedUnit: null,
          seedsPerPacket: null,
          batchCount: 1,
          containerCount: 1,
          growingNow: 20,
          germinatedTotal: 0,
          lostTotal: 0,
          soldTotal: 0,
          notCounted: false,
          totalCost: null,
          unitCost: null,
          traceabilityCodes: ["B000011"],
          containerLabels: ["C000011"],
          startedAt: "2026-11-12T09:00:00Z",
          latestActivityAt: "2026-11-12T09:00:00Z",
        },
      ],
    };
    await route.fulfill({
      json: Object.hasOwn(data, url.pathname) ? data[url.pathname] : [],
    });
  });

  await page.goto("/");
  await page.locator(".stat-tile-button", { hasText: "ready" }).click();
  await expect(page.getByRole("heading", { name: "Production" })).toBeVisible();
  await expect(page.getByText("Lavender")).toBeVisible();
  await expect(page.getByText("Thyme")).toHaveCount(0);
});
