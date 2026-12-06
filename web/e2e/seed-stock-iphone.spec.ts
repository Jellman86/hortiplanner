import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

test("seed stock purchase check, passport recording and sowing drawdown work at iPhone size", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  const supplierId = "00000000-0000-0000-0000-000000000701";
  const plantId = "00000000-0000-0000-0000-000000000702";
  const placeId = "00000000-0000-0000-0000-000000000703";
  const stockId = "00000000-0000-0000-0000-000000000704";

  let remainingAmount = 2;
  let status: "Held" | "PartlySown" | "UsedUp" = "Held";
  let hasValidPassport = false;
  const passports: Record<string, unknown>[] = [];
  const batches: Record<string, unknown>[] = [];

  const currentStock = () => ({
    id: stockId,
    plantId,
    plantName: "Tomato 'Moneymaker'",
    botanicalName: "Solanum lycopersicum",
    description: "Tomato Moneymaker 250 seeds",
    purchaseId: null,
    purchaseLineId: null,
    supplierId,
    supplierName: "Moles Seeds",
    locationId: placeId,
    locationName: "Seed Fridge",
    unit: "Packets",
    initialAmount: 2,
    remainingAmount,
    usedAmount: 2 - remainingAmount,
    remainingUncertain: false,
    status,
    batchCount: batches.length,
    unitLocked: batches.length > 0,
    seedsPerPacket: 250,
    packetSays: "250 seeds",
    sourceReference: "LOT-26",
    sowBy: "2027-12-31",
    originCountry: "GB",
    supplierDocumentRef: null,
    notes: null,
    financialVoided: false,
    passportRequirement: "Required",
    hasValidPassport,
    netCost: 5.0,
    vat: 0,
    costAnswer: "Amount",
    acquiredOn: "2026-12-01",
    createdAt: "2026-12-01T09:00:00Z",
  });

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();

    if (path === "/api/account/me") {
      return route.fulfill({
        json: {
          id: "owner-1",
          name: "Sam",
          isOwner: true,
          isTeam: false,
          pictureAt: null,
        },
      });
    }
    if (path === "/api/bench/people") return route.fulfill({ json: null });
    if (path === "/api/settings/features") {
      return route.fulfill({
        json: [
          "Passports",
          "Invoices",
          "Purchases",
          "Jobs",
          "Costs",
          "MotherPlants",
          "BatchPhotos",
        ].map((feature) => ({ feature, on: true })),
      });
    }
    if (path === "/api/alerts") return route.fulfill({ json: [] });
    if (path === "/api/backups/status")
      return route.fulfill({ json: { known: true, healthy: true } });
    if (path === "/api/events/recent") return route.fulfill({ json: [] });
    if (path === "/api/containers/active") return route.fulfill({ json: [] });
    if (path === "/api/jobs/due") return route.fulfill({ json: [] });
    if (path === "/api/pot-sizes") return route.fulfill({ json: [] });
    if (path === "/api/mother-plants") return route.fulfill({ json: [] });
    if (path === "/api/plants") {
      return route.fulfill({
        json: [
          {
            id: plantId,
            commonName: "Tomato",
            variety: "Moneymaker",
            botanicalName: "Solanum lycopersicum",
            archived: false,
            hasPhoto: false,
            prices: [],
          },
        ],
      });
    }
    if (path === "/api/suppliers") {
      return route.fulfill({
        json: [
          {
            id: supplierId,
            name: "Moles Seeds",
            passportRegistrationNumber: "UK-12345",
            archived: false,
          },
        ],
      });
    }
    if (path === "/api/locations") {
      return route.fulfill({
        json: [
          {
            id: placeId,
            name: "Seed Fridge",
            kind: "Site",
            parentId: null,
            archived: false,
            path: "Seed Fridge",
            photoIds: [],
          },
          {
            id: "00000000-0000-0000-0000-000000000709",
            name: "Prop Bench",
            kind: "Bench",
            parentId: placeId,
            archived: false,
            path: "Seed Fridge / Prop Bench",
            photoIds: [],
          },
        ],
      });
    }
    if (path === "/api/seed-stock" && method === "GET") {
      return route.fulfill({ json: [currentStock()] });
    }
    if (path === `/api/seed-stock/${stockId}` && method === "GET") {
      return route.fulfill({
        json: {
          item: currentStock(),
          batches,
          adjustments: [],
          passports,
        },
      });
    }
    if (
      path === `/api/seed-stock/${stockId}/received-passport-draft` &&
      method === "GET"
    ) {
      return route.fulfill({
        json: {
          supplierId,
          receivedOn: "2026-12-01",
          partA: "Solanum lycopersicum",
          partB: "UK-12345",
          partC: "LOT-26",
          partD: "GB",
        },
      });
    }
    if (path === "/api/received-passports" && method === "POST") {
      const body = req.postDataJSON() as Record<string, unknown>;
      hasValidPassport = true;
      passports.push({
        id: "pp-1",
        status: "Held",
        receivedOn: body.receivedOn,
        partA: body.partA,
        partB: body.partB,
        partC: body.partC,
        partD: body.partD,
        partE: body.partE ?? null,
      });
      return route.fulfill({ status: 201, json: { id: "pp-1" } });
    }
    if (path === "/api/batches" && method === "POST") {
      const body = req.postDataJSON() as Record<string, unknown>;
      expect(body.seedStockId).toBe(stockId);
      expect(body.seedStockUsed).toBe(0.5);
      remainingAmount = 1.5;
      status = "PartlySown";
      batches.push({
        batchId: "batch-1",
        traceabilityCode: "B-100",
        plantName: "Tomato 'Moneymaker'",
        used: 0.5,
        sownAt: "2026-12-04T10:00:00Z",
      });
      return route.fulfill({
        status: 201,
        json: {
          eventId: body.eventId,
          batchId: "batch-1",
          traceabilityCode: "B-100",
          containerId: "cont-1",
          labelCode: "T-001",
        },
      });
    }
    return route.fulfill({ json: [] });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Production" }).click();
  await page.getByRole("button", { name: "Tools" }).click();
  await page.getByRole("button", { name: "Seed stock" }).click();

  await expect(page.getByRole("heading", { name: "Seed stock" })).toBeVisible();
  await expect(page.getByText("Tomato 'Moneymaker'")).toBeVisible();
  await expect(page.getByText("Needs a passport")).toBeVisible();
  await expectAccessible(page);

  await page.getByRole("button", { name: "Open details" }).click();
  await expect(page.getByText("2 packets", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Record received passport" }).click();
  await page.getByRole("button", { name: "Save passport" }).click();
  await expect(page.getByText("Passport held")).toBeVisible();

  await page.getByRole("button", { name: "Sow from this" }).click();
  await expect(page.getByRole("heading", { name: "How many?" })).toBeVisible();
  await page.getByRole("button", { name: "Half", exact: true }).click();
  await expect(
    page.getByText("Uses 0.5 packets — 1.5 packets left."),
  ).toBeVisible();

  await page.getByRole("button", { name: "Next" }).click();
  // Step 3 (Where from?) is skipped automatically because origin and supplier come from stock.
  await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
  await page.getByRole("button", { name: "Skip photos" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByRole("heading", { name: "Check and start" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start batch" }).click();

  await expect(page.getByText(/T-001/)).toBeVisible();
});
