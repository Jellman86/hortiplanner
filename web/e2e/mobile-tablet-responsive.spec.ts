import type { Locator, Page } from "@playwright/test";
import { helpCopy } from "../src/lib/helpCopy";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const tinyPng = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49,
  0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06,
  0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44,
  0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00, 0x05, 0x00, 0x01, 0x0d,
  0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42,
  0x60, 0x82,
]);

function shiftMonth(date: Date, deltaMonths: number): string {
  const shifted = new Date(
    date.getFullYear(),
    date.getMonth() + deltaMonths,
    1,
  );
  return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, "0")}`;
}

async function standInResponsive(page: Page) {
  const now = new Date();
  const supplierSeedsId = "01940000-0000-7000-8000-000000000101";
  const supplierCompostId = "01940000-0000-7000-8000-000000000102";
  const supplierPlugId = "01940000-0000-7000-8000-000000000103";
  const tomatoPlantId = "01940000-0000-7000-8000-000000000201";
  const lavenderPlantId = "01940000-0000-7000-8000-000000000202";
  const placeFridgeId = "01940000-0000-7000-8000-000000000301";
  const placeBenchId = "01940000-0000-7000-8000-000000000302";
  const tomatoStockId = "01940000-0000-7000-8000-000000000401";
  const sweetPeaStockId = "01940000-0000-7000-8000-000000000402";
  const lavenderStockId = "01940000-0000-7000-8000-000000000403";
  const foxgloveStockId = "01940000-0000-7000-8000-000000000404";
  const sweetPeaBatchId = "01940000-0000-7000-8000-000000000501";
  const lavenderBatchId = "01940000-0000-7000-8000-000000000502";

  const months = [
    { delta: 0, income: 240, seed: 0, plants: 0, sundries: 0 },
    { delta: -1, income: 360, seed: 0, plants: 0, sundries: 40 },
    { delta: -2, income: 420, seed: 40, plants: 0, sundries: 0 },
    { delta: -3, income: 540, seed: 0, plants: 60, sundries: 0 },
    { delta: -4, income: 480, seed: 0, plants: 0, sundries: 80 },
    { delta: -5, income: 600, seed: 50, plants: 0, sundries: 50 },
    { delta: -6, income: 90, seed: 0, plants: 140, sundries: 160 },
    { delta: -7, income: 60, seed: 120, plants: 240, sundries: 220 },
    { delta: -8, income: 120, seed: 80, plants: 100, sundries: 120 },
    { delta: -9, income: 150, seed: 60, plants: 0, sundries: 90 },
    { delta: -10, income: 180, seed: 0, plants: 80, sundries: 40 },
    { delta: -11, income: 210, seed: 40, plants: 0, sundries: 60 },
  ].map((entry) => {
    const spendingNet = entry.seed + entry.plants + entry.sundries;
    const spending = Math.round(spendingNet * 1.2 * 100) / 100;
    const incomeNet = Math.round((entry.income / 1.2) * 100) / 100;
    return {
      month: shiftMonth(now, entry.delta),
      income: entry.income,
      spending,
      incomeNet,
      spendingNet,
      spendingByKind: {
        seed: Math.round(entry.seed * 1.2 * 100) / 100,
        plants: Math.round(entry.plants * 1.2 * 100) / 100,
        sundries: Math.round(entry.sundries * 1.2 * 100) / 100,
      },
      spendingByKindNet: {
        seed: entry.seed,
        plants: entry.plants,
        sundries: entry.sundries,
      },
    };
  });

  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1,
  );
  const yesterdayIso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  const tomatoStock = {
    id: tomatoStockId,
    plantId: tomatoPlantId,
    plantName: "Tomato 'Moneymaker'",
    botanicalName: "Solanum lycopersicum",
    description: "Tomato Moneymaker 250 seeds",
    purchaseId: "01940000-0000-7000-8000-000000000601",
    purchaseLineId: "01940000-0000-7000-8000-000000000701",
    supplierId: supplierSeedsId,
    supplierName: "Meadowbank Seeds",
    locationId: placeFridgeId,
    locationName: "Seed Fridge",
    unit: "Packets",
    initialAmount: 2,
    remainingAmount: 2,
    usedAmount: 0,
    remainingUncertain: false,
    status: "Held",
    batchCount: 0,
    unitLocked: false,
    seedsPerPacket: 250,
    packetSays: "approx. 250 seeds",
    sourceReference: "MB-204",
    sowBy: "2027-12-31",
    originCountry: "GB",
    supplierDocumentRef: "INV-101",
    notes: "Keep dry in sealed tin.",
    financialVoided: false,
    passportRequirement: "Required",
    hasValidPassport: true,
    netCost: 4.5,
    vat: 0,
    costAnswer: "Amount",
    acquiredOn: "2026-10-12",
    createdAt: "2026-10-12T09:00:00Z",
  };

  const sweetPeaStock = {
    id: sweetPeaStockId,
    plantId: null,
    plantName: null,
    botanicalName: null,
    description: "Sweet Pea 'Matucana' 50 seeds",
    purchaseId: null,
    purchaseLineId: null,
    supplierId: supplierSeedsId,
    supplierName: "Meadowbank Seeds",
    locationId: placeFridgeId,
    locationName: "Seed Fridge",
    unit: "Packets",
    initialAmount: 1,
    remainingAmount: 1,
    usedAmount: 0,
    remainingUncertain: false,
    status: "Held",
    batchCount: 0,
    unitLocked: false,
    seedsPerPacket: 50,
    packetSays: "50 seeds",
    sourceReference: "MB-311",
    sowBy: null,
    originCountry: "GB",
    supplierDocumentRef: null,
    notes: null,
    financialVoided: false,
    passportRequirement: "None",
    hasValidPassport: false,
    netCost: 3.1,
    vat: 0,
    costAnswer: "Amount",
    acquiredOn: "2026-10-18",
    createdAt: "2026-10-18T09:00:00Z",
  };

  const lavenderStock = {
    id: lavenderStockId,
    plantId: lavenderPlantId,
    plantName: "Lavender 'Hidcote'",
    botanicalName: "Lavandula angustifolia",
    description: "Lavender Hidcote 100 seeds",
    purchaseId: "01940000-0000-7000-8000-000000000601",
    purchaseLineId: "01940000-0000-7000-8000-000000000702",
    supplierId: supplierSeedsId,
    supplierName: "Meadowbank Seeds",
    locationId: placeFridgeId,
    locationName: "Seed Fridge",
    unit: "Packets",
    initialAmount: 2,
    remainingAmount: 0.5,
    usedAmount: 1.5,
    remainingUncertain: false,
    status: "PartlySown",
    batchCount: 1,
    unitLocked: true,
    seedsPerPacket: 100,
    packetSays: "100 seeds",
    sourceReference: "MB-410",
    sowBy: "2027-06-30",
    originCountry: "GB",
    supplierDocumentRef: "INV-101",
    notes: null,
    financialVoided: false,
    passportRequirement: "Required",
    hasValidPassport: false,
    netCost: 5.2,
    vat: 0,
    costAnswer: "Amount",
    acquiredOn: "2026-10-12",
    createdAt: "2026-10-12T09:00:00Z",
  };

  const foxgloveSummary = {
    kind: "seed-stock",
    id: foxgloveStockId,
    title: "Foxglove Excelsior",
    variety: null,
    botanicalName: null,
    plantId: null,
    hasPhoto: false,
    stage: "SeedStore",
    source: "SeedLot",
    supplierId: supplierSeedsId,
    supplierName: "Meadowbank Seeds",
    purchaseId: "01940000-0000-7000-8000-000000000601",
    purchaseReference: "INV-101",
    purchasedOn: "2026-10-12",
    sourceReference: "MB-509",
    originCountry: "GB",
    sowBy: "2027-09-30",
    hasPurchaseLink: true,
    hasProvenanceGap: true,
    provenanceGapReason: "MissingPlant",
    passportReady: false,
    provenanceComplete: false,
    isFinished: false,
    seedInitialAmount: 1,
    seedRemainingAmount: 1,
    seedUnit: "Packets",
    seedsPerPacket: 200,
    batchCount: 0,
    containerCount: 0,
    growingNow: 0,
    germinatedTotal: 0,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: false,
    totalCost: 2.95,
    unitCost: null,
    traceabilityCodes: [],
    containerLabels: [],
    startedAt: "2026-10-12T09:00:00Z",
    latestActivityAt: "2026-10-12T09:00:00Z",
  };

  const sweetPeaGrowingSummary = {
    kind: "batch",
    id: sweetPeaBatchId,
    title: "Sweet Pea",
    variety: "Matucana",
    botanicalName: "Lathyrus odoratus",
    plantId: lavenderPlantId,
    hasPhoto: false,
    stage: "Sown",
    source: "SeedLot",
    supplierId: supplierSeedsId,
    supplierName: "Meadowbank Seeds",
    purchaseId: "01940000-0000-7000-8000-000000000601",
    purchaseReference: "INV-101",
    purchasedOn: "2026-10-12",
    sourceReference: "MB-311",
    originCountry: "GB",
    sowBy: null,
    hasPurchaseLink: true,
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
    growingNow: 24,
    germinatedTotal: 0,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: false,
    totalCost: 3.4,
    unitCost: null,
    traceabilityCodes: ["B000201"],
    containerLabels: ["C000120"],
    startedAt: "2026-11-20T00:00:00Z",
    latestActivityAt: "2026-11-20T09:00:00Z",
  };

  const plants = [
    {
      id: tomatoPlantId,
      commonName: "Tomato",
      variety: "Moneymaker",
      botanicalName: "Solanum lycopersicum",
      category: "Vegetable",
      position: "Full sun",
      watering: "Regular",
      hardiness: "Tender",
      xylellaHost: false,
      protectedVariety: false,
      vatBand: "Zero",
      archived: false,
      hasPhoto: true,
      prices: [],
    },
    {
      id: lavenderPlantId,
      commonName: "Lavender",
      variety: "Hidcote",
      botanicalName: "Lavandula angustifolia",
      category: "Herb",
      position: "Full sun",
      watering: "Light",
      hardiness: "Hardy",
      xylellaHost: false,
      protectedVariety: false,
      vatBand: "Standard",
      archived: false,
      hasPhoto: false,
      prices: [],
    },
  ];

  const suppliers = [
    {
      id: supplierSeedsId,
      name: "Meadowbank Seeds",
      supplies: "Vegetable, herb and perennial seed",
      passportRegistrationNumber: "UK-PLANT-PASSPORT-54321",
      otherRegistrations: "DEFRA Seed Merchant 40123 · Organic UK-ORG-09",
      contactName: "Pat",
      phone: "01539 555100",
      email: "orders@meadowbank.example",
      address: "Lancaster Road, Kendal",
      accountReference: "MB-44",
      notes: "Dispatches next working day.",
      typicalLeadTimeDays: 2,
      hasLogo: true,
      totalSpend: 145.6,
      purchaseCount: 2,
      lastPurchaseOn: "2026-10-12",
      archived: false,
    },
    {
      id: supplierCompostId,
      name: "Bramble Hill Compost",
      supplies: "Peat-free potting compost and modular trays",
      passportRegistrationNumber: null,
      otherRegistrations: null,
      contactName: null,
      phone: null,
      email: null,
      address: null,
      accountReference: null,
      notes: null,
      typicalLeadTimeDays: 4,
      hasLogo: false,
      totalSpend: 240.0,
      purchaseCount: 1,
      lastPurchaseOn: "2026-09-15",
      archived: false,
    },
    {
      id: supplierPlugId,
      name: "Northgate Nurseries",
      supplies: "Bought-in young plants and liners",
      passportRegistrationNumber: "GB 77889",
      otherRegistrations: null,
      contactName: "Claire",
      phone: null,
      email: null,
      address: null,
      accountReference: null,
      notes: null,
      typicalLeadTimeDays: 3,
      hasLogo: false,
      totalSpend: 0,
      purchaseCount: 0,
      lastPurchaseOn: null,
      archived: false,
    },
  ];

  const purchases = [
    {
      id: "01940000-0000-7000-8000-000000000601",
      supplierId: supplierSeedsId,
      supplierName: "Meadowbank Seeds",
      supplierHasLogo: true,
      purchasedOn: "2026-10-12",
      reference: "INV-101",
      paidOn: null,
      voided: false,
      netTotal: 12.65,
      vatTotal: 0,
      receiptIds: [],
      receipts: [],
      lines: [
        {
          id: "01940000-0000-7000-8000-000000000701",
          description: "Tomato Moneymaker 250 seeds",
          quantity: 2,
          netCost: 4.5,
          vat: 0,
          kind: "Seed",
          batchCount: 0,
          seedStockId: tomatoStockId,
        },
        {
          id: "01940000-0000-7000-8000-000000000702",
          description: "Lavender Hidcote 100 seeds",
          quantity: 2,
          netCost: 5.2,
          vat: 0,
          kind: "Seed",
          batchCount: 1,
          seedStockId: lavenderStockId,
        },
      ],
    },
  ];

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;

    if (
      path === `/api/plants/${tomatoPlantId}/photo` ||
      path === `/api/suppliers/${supplierSeedsId}/logo`
    ) {
      return route.fulfill({
        status: 200,
        contentType: "image/png",
        body: tinyPng,
      });
    }

    if (path === `/api/seed-stock/${tomatoStockId}`) {
      return route.fulfill({
        json: {
          item: tomatoStock,
          batches: [],
          adjustments: [],
          passports: [
            {
              id: "pp-1",
              status: "Held",
              receivedOn: "2026-10-12",
              partA: "Solanum lycopersicum",
              partB: "UK-PLANT-PASSPORT-54321",
              partC: "MB-204",
              partD: "GB",
              partE: null,
            },
          ],
        },
      });
    }

    if (path === `/api/lifecycles/seed-stock/${foxgloveStockId}`) {
      return route.fulfill({
        json: {
          summary: foxgloveSummary,
          focusedBatchId: null,
          seedStock: {
            id: foxgloveStockId,
            plantId: null,
            plantName: null,
            botanicalName: null,
            description: "Foxglove Excelsior",
            purchaseId: "01940000-0000-7000-8000-000000000601",
            purchaseLineId: "01940000-0000-7000-8000-000000000703",
            supplierId: supplierSeedsId,
            supplierName: "Meadowbank Seeds",
            locationId: placeFridgeId,
            locationName: "Seed Fridge",
            unit: "Packets",
            initialAmount: 1,
            remainingAmount: 1,
            usedAmount: 0,
            remainingUncertain: false,
            status: "Held",
            batchCount: 0,
            unitLocked: false,
            seedsPerPacket: 200,
            packetSays: "200 seeds",
            sourceReference: "MB-509",
            sowBy: "2027-09-30",
            originCountry: "GB",
            supplierDocumentRef: "INV-101",
            notes: null,
            financialVoided: false,
            passportRequirement: "None",
            hasValidPassport: false,
            netCost: 2.95,
            vat: 0,
            costAnswer: "Amount",
            acquiredOn: "2026-10-12",
            createdAt: "2026-10-12T09:00:00Z",
          },
          batches: [],
          containers: [],
          timeline: [
            {
              id: "purchase-foxglove",
              kind: "Purchase",
              segment: "Office",
              occurredAt: "2026-10-12T08:00:00Z",
              stageLabel: "Bought",
              headline: "Bought from Meadowbank Seeds",
              delta: "1 packet",
              detail: "Invoice INV-101",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: 2.95,
              editKind: null,
              actionNeeded: null,
              branches: [],
            },
            {
              id: `seed-stock-${foxgloveStockId}`,
              kind: "SeedStock",
              segment: "Office",
              occurredAt: "2026-10-12T09:00:00Z",
              stageLabel: "Seed store",
              headline: "Logged 1 packet into seed stock",
              delta: "1 packet left",
              detail: "Stored in Seed Fridge · Lot MB-509",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: 2.95,
              editKind: "edit-seed-stock",
              actionNeeded: "MissingPlant",
              branches: [],
            },
          ],
        },
      });
    }

    if (path === "/api/purchases") {
      const filterSupplier = url.searchParams.get("supplierId");
      return route.fulfill({
        json: filterSupplier
          ? purchases.filter((item) => item.supplierId === filterSupplier)
          : purchases,
      });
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
      "/api/settings/features": [
        "Climate",
        "PlacesMap",
        "Passports",
        "MotherPlants",
        "Jobs",
        "Invoices",
        "Purchases",
        "BatchPhotos",
        "Assistant",
        "Costs",
        "TraySales",
        "BenchStations",
      ].map((feature) => ({ feature, on: true })),
      "/api/settings/vat-rates": { standard: 20, reduced: 5, changes: [] },
      "/api/settings/nursery": { vatRegistered: true },
      "/api/assistant/status": {
        canAsk: true,
        readsImages: false,
        savesConversations: true,
      },
      "/api/alerts": [
        {
          id: "alert-1",
          kind: "SeedSowBy",
          level: "Soon",
          title: "Check seed sow-by date",
          summary: "Lavender 'Hidcote' is coming up to sow-by.",
          target: { kind: "seed-stock", id: lavenderStockId },
        },
      ],
      "/api/events/recent": [],
      "/api/jobs/due": [],
      "/api/production": [],
      "/api/containers/active": [
        {
          id: "01940000-0000-7000-8000-000000000801",
          labelCode: "C000120",
          plantId: lavenderPlantId,
          plantName: "Lavender 'Hidcote'",
          locationId: placeBenchId,
          locationName: "Glasshouse 1 / Bench A",
          quantity: 24,
          stage: "Sown",
          potSizeName: null,
        },
      ],
      "/api/money/summary": {
        months,
        owed: 360,
        owedToUs: 144,
        owedNet: 300,
        owedToUsNet: 120,
        unpaidPurchases: 2,
        unpaidInvoices: 1,
        vatRegistered: true,
      },
      "/api/money/takings": [
        {
          id: "01940000-0000-7000-8000-000000000901",
          takenOn: yesterdayIso,
          amount: 140,
          notes: "Gate till",
        },
      ],
      "/api/plants": plants,
      "/api/suppliers": suppliers,
      "/api/locations": [
        {
          id: placeFridgeId,
          name: "Seed Fridge",
          kind: "Store",
          parentId: null,
          archived: false,
          path: "Seed Fridge",
          photoIds: [],
        },
        {
          id: placeBenchId,
          name: "Bench A",
          kind: "Bench",
          parentId: null,
          archived: false,
          path: "Glasshouse 1 / Bench A",
          photoIds: [],
        },
      ],
      "/api/seed-stock": [tomatoStock, sweetPeaStock, lavenderStock],
      "/api/lifecycles": [foxgloveSummary, sweetPeaGrowingSummary],
      "/api/passport-register": {
        operator: {
          nurseryName: "Croft View Nursery",
          registrationNumber: "123456",
          authorisationRenewsOn: "2027-04-01",
        },
        from: "2023-12-06",
        to: "2026-12-06",
        issued: [
          {
            id: "01940000-0000-7000-8000-000000001001",
            issuedOn: "2026-11-20",
            issuedTo: "Hilltop Garden Centre",
            quantity: 12,
            partA: "Lavandula angustifolia",
            partB: "123456",
            partC: "B000201",
            partD: "GB",
            originRule: "Grown here from seed.",
            activeGrowthConfirmed: null,
            batchId: lavenderBatchId,
            batchCode: "B000201",
            plantName: "Lavender 'Hidcote'",
            trayCode: "C000120",
            consignmentNumber: 3,
            packageNumber: 1,
            examinedAt: "2026-11-20T09:15:00Z",
            examinedBy: "Sam Fielding",
            findings: "No pests or diseases seen",
            issuedBy: "Sam Fielding",
            boughtFrom: "Meadowbank Seeds",
            supplierPassportCodes: "MB-410",
          },
        ],
        received: [
          {
            id: "01940000-0000-7000-8000-000000001002",
            receivedOn: "2026-10-12",
            supplier: "Meadowbank Seeds",
            supplierRegistration: "UK-PLANT-PASSPORT-54321",
            batchId: null,
            batchCode: null,
            plantName: "Tomato 'Moneymaker'",
            partA: "Solanum lycopersicum",
            partB: "UK-PLANT-PASSPORT-54321",
            partC: "MB-204",
            partD: "GB",
            partE: null,
            status: "Held",
            recordedBy: "Sam Fielding",
          },
        ],
        examinations: [
          {
            id: "01940000-0000-7000-8000-000000001003",
            examinedAt: "2026-11-20T09:15:00Z",
            trayCode: "C000120",
            batchCodes: ["B000201"],
            examinedBy: "Sam Fielding",
            findings: "No pests or diseases seen",
            forPassport: true,
          },
        ],
      },
    };

    return route.fulfill({
      json: Object.hasOwn(data, path) ? data[path] : [],
    });
  });
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    metrics.scrollWidth,
    `${label}: horizontal overflow (${metrics.scrollWidth} > ${metrics.innerWidth})`,
  ).toBeLessThanOrEqual(metrics.innerWidth + 1);
}

async function expectInsideWidth(
  locator: Locator,
  viewportWidth: number,
  label: string,
) {
  await expect(locator, `${label} visible`).toBeVisible();
  const box = await locator.boundingBox();
  expect(box, `${label} boundingBox`).not.toBeNull();
  expect(box!.x, `${label} left edge`).toBeGreaterThanOrEqual(-1);
  expect(
    box!.x + box!.width,
    `${label} right edge (${box!.x + box!.width} > ${viewportWidth})`,
  ).toBeLessThanOrEqual(viewportWidth + 1);
  return box!;
}

async function expectInsideViewport(
  locator: Locator,
  width: number,
  height: number,
  label: string,
) {
  await expect(locator, `${label} visible`).toBeVisible();
  const box = await locator.boundingBox();
  expect(box, `${label} boundingBox`).not.toBeNull();
  expect(box!.x, `${label} x`).toBeGreaterThanOrEqual(0);
  expect(box!.y, `${label} y`).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width, `${label} right`).toBeLessThanOrEqual(width + 1);
  expect(box!.y + box!.height, `${label} bottom`).toBeLessThanOrEqual(
    height + 1,
  );
  return box!;
}

async function expectTouchHeight(
  locator: Locator,
  label: string,
  minHeight = 38,
) {
  await expect(locator, `${label} visible`).toBeVisible();
  const box = await locator.boundingBox();
  expect(box, `${label} boundingBox`).not.toBeNull();
  expect(
    box!.height,
    `${label} touch height (${box!.height} < ${minHeight})`,
  ).toBeGreaterThanOrEqual(minHeight);
  return box!;
}

async function expectSvgAxisAndPillsClean(page: Page, viewportWidth: number) {
  const svg = page.locator(".cash-chart-svg");
  const svgBox = await expectInsideWidth(svg, viewportWidth, "Cash chart SVG");

  const tickBoxes = await svg
    .locator(".x-axis .month-tick")
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: el.textContent?.trim() ?? "",
          left: r.left,
          right: r.right,
        };
      }),
    );
  expect(tickBoxes.length).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < tickBoxes.length; i += 1) {
    expect(tickBoxes[i].left).toBeGreaterThanOrEqual(svgBox.x - 1);
    expect(tickBoxes[i].right).toBeLessThanOrEqual(svgBox.x + svgBox.width + 1);
    if (i > 0) {
      expect(
        tickBoxes[i - 1].right,
        `X-axis tick "${tickBoxes[i - 1].text}" collides with "${tickBoxes[i].text}"`,
      ).toBeLessThanOrEqual(tickBoxes[i].left + 1);
    }
  }

  const pillBoxes = await svg
    .locator(".milestone-pill rect")
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      }),
    );
  expect(pillBoxes.length).toBe(2);
  for (const pill of pillBoxes) {
    expect(pill.left).toBeGreaterThanOrEqual(svgBox.x - 1);
    expect(pill.right).toBeLessThanOrEqual(svgBox.x + svgBox.width + 1);
    expect(pill.top).toBeGreaterThanOrEqual(svgBox.y - 1);
    expect(pill.bottom).toBeLessThanOrEqual(svgBox.y + svgBox.height + 1);
  }
}

async function verifyHelpTipClamp(
  page: Page,
  topic: string,
  expectedText: string,
  width: number,
  height: number,
) {
  const trigger = page.getByRole("button", {
    name: `Explain ${topic}`,
    exact: true,
  });
  await expect(trigger).toBeVisible();
  await trigger.click();
  const tip = page.getByRole("tooltip");
  await expect(tip).toHaveText(expectedText);
  await expectInsideViewport(tip, width, height, `HelpTip(${topic})`);
  await trigger.click();
  await expect(tip).toBeHidden();
}

async function openSection(
  page: Page,
  width: number,
  target: "money" | "seed-stock" | "lifecycles" | "suppliers" | "register",
) {
  if (width < 900) {
    if (target === "lifecycles") {
      await page
        .getByRole("navigation", { name: "Phone" })
        .getByRole("button", { name: "Production", exact: true })
        .click();
      return;
    }
    await page
      .getByRole("navigation", { name: "Phone" })
      .getByRole("button", { name: "More", exact: true })
      .click();
    const labelByTarget: Record<typeof target, string> = {
      money: "Money",
      "seed-stock": "Seed store",
      lifecycles: "Production",
      suppliers: "Suppliers",
      register: "Plant health register",
    };
    await page
      .getByRole("button", { name: labelByTarget[target], exact: true })
      .click();
    return;
  }

  const sidebar = page.getByRole("navigation", { name: "Main" });
  if (target === "money") {
    await sidebar
      .getByRole("button", { name: "Money and figures", exact: true })
      .click();
  } else if (target === "seed-stock") {
    await sidebar
      .getByRole("button", { name: "Seed store", exact: true })
      .click();
  } else if (target === "lifecycles") {
    await sidebar
      .getByRole("button", { name: "Production", exact: true })
      .click();
  } else if (target === "suppliers") {
    await sidebar.getByRole("button", { name: "Buying", exact: true }).click();
    await page
      .getByRole("navigation", { name: "Buying" })
      .getByRole("button", { name: "Suppliers", exact: true })
      .click();
  } else if (target === "register") {
    await sidebar
      .getByRole("button", { name: "Plant passports", exact: true })
      .click();
  }
}

async function runUpgradedScreenAudit(
  page: Page,
  width: number,
  height: number,
  withA11y: boolean,
) {
  const tag = `${width}x${height}`;
  const isPhone = width < 640;

  // 1. App shell check (Search + BottomNav or Topbar)
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, `Home (${tag})`);

  if (width < 900) {
    const bottomNav = page.locator(".bottom-nav");
    await expect(bottomNav).toBeVisible();
    const navOverflow = await bottomNav.evaluate(
      (el) => el.scrollWidth - el.clientWidth,
    );
    expect(navOverflow, `BottomNav overflow (${tag})`).toBeLessThanOrEqual(1);

    const searchBtn = page
      .locator(".topbar")
      .getByRole("button", { name: "Search", exact: true });
    await searchBtn.click();
    const searchPanel = page.locator("#search-panel");
    await expectInsideViewport(
      searchPanel,
      width,
      height,
      `Search sheet (${tag})`,
    );
    await expectNoHorizontalOverflow(page, `Search open (${tag})`);
    await page
      .getByRole("button", { name: "Close search", exact: true })
      .click();
  } else {
    const topbar = page.locator(".topbar");
    await expectInsideViewport(topbar, width, height, `Topbar (${tag})`);
    const tools = [
      topbar.getByRole("button", { name: "Search", exact: true }),
      topbar.getByRole("button", { name: "New batch", exact: true }),
      topbar.getByRole("button", { name: "Ask Hortiplanner", exact: true }),
      topbar.getByRole("button", { name: /^Needs a look/ }),
      topbar.getByRole("button", { name: /^Your account/ }),
    ];
    const boxes = [];
    for (const control of tools) {
      const box = await expectTouchHeight(
        control,
        `Topbar control (${tag})`,
        38,
      );
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      boxes.push(box);
    }
    for (let i = 1; i < boxes.length; i += 1) {
      expect(boxes[i - 1].x + boxes[i - 1].width).toBeLessThanOrEqual(
        boxes[i].x + 1,
      );
    }

    await tools[4].click();
    await expectInsideViewport(
      page.locator(".account-panel"),
      width,
      height,
      `AccountMenu (${tag})`,
    );
    await page.keyboard.press("Escape");
  }

  // Verify More hub on phone / tablet portrait before opening Money
  if (width < 900) {
    await page
      .getByRole("navigation", { name: "Phone" })
      .getByRole("button", { name: "More", exact: true })
      .click();
    await expect(page.getByRole("heading", { name: "More" })).toBeVisible();
    await expectNoHorizontalOverflow(page, `More hub (${tag})`);
    if (width >= 640) {
      const plantsGridBtns = page
        .locator(".menu-grid")
        .nth(1)
        .locator("button");
      const [b0, b1] = await Promise.all([
        plantsGridBtns.nth(0).boundingBox(),
        plantsGridBtns.nth(1).boundingBox(),
      ]);
      expect(b0).not.toBeNull();
      expect(b1).not.toBeNull();
      expect(Math.abs(b0!.y - b1!.y)).toBeLessThanOrEqual(2);
    }
  }

  // 2. Money Seasonal Ledger
  await openSection(page, width, "money");
  await expect(
    page.getByRole("heading", { name: "Money", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, `Money (${tag})`);
  await expectTouchHeight(
    page.getByRole("button", { name: "Add a day's takings", exact: true }),
    `Money Add takings (${tag})`,
  );
  await expectTouchHeight(
    page.getByRole("button", { name: "Last 12 months", exact: true }),
    `Money Last 12 months (${tag})`,
  );
  await expectTouchHeight(
    page.getByRole("button", { name: "Excluding VAT", exact: true }),
    `Money Excluding VAT (${tag})`,
  );
  await expectTouchHeight(
    page.getByRole("button", { name: "Previous month", exact: true }),
    `Money Previous month (${tag})`,
  );
  await expectTouchHeight(
    page.getByRole("button", { name: "Next month", exact: true }),
    `Money Next month (${tag})`,
  );
  await expectSvgAxisAndPillsClean(page, width);

  // Analytics stack to 1 column across phone, 768px portrait, and 1024px tablet landscape
  const mixBox = await expectInsideWidth(
    page.locator(".spending-mix"),
    width,
    `Money spending mix (${tag})`,
  );
  const ledgerBox = await expectInsideWidth(
    page.locator(".ledger-monthly-card"),
    width,
    `Money monthly ledger (${tag})`,
  );
  expect(
    ledgerBox.y,
    `Money analytics should stack at ${tag}`,
  ).toBeGreaterThanOrEqual(mixBox.y + mixBox.height - 2);

  await verifyHelpTipClamp(
    page,
    "VAT on figures",
    helpCopy.money.vatToggle,
    width,
    height,
  );
  await verifyHelpTipClamp(
    page,
    "seasonal cash flow",
    helpCopy.money.cashCurve,
    width,
    height,
  );
  if (withA11y) {
    await expectAccessible(page, `Money (${tag})`);
  }

  // 3. Enriched Seed Stock + LifecyclePathway + SeedStockDetail
  await openSection(page, width, "seed-stock");
  await expect(
    page.getByRole("heading", { name: "Seed stock", exact: true }),
  ).toBeVisible();
  const stockCards = page.locator(".stock-card");
  await expect(stockCards).toHaveCount(3);
  await expectNoHorizontalOverflow(page, `Seed stock (${tag})`);
  await expectTouchHeight(
    page.getByRole("button", { name: "Add seed stock", exact: true }),
    `Add seed stock (${tag})`,
  );
  await expectTouchHeight(
    page.getByRole("button", { name: /^In stock/ }),
    `Seed In stock pill (${tag})`,
  );

  // LifecyclePathway walkthrough toggle and grid check
  const pathway = page.getByRole("region", {
    name: "How stock moves through the nursery",
  });
  await expectInsideWidth(pathway, width, `Pathway (${tag})`);
  const guideBtn = page.getByRole("button", {
    name: helpCopy.pathway.toggleLabel,
    exact: true,
  });
  await expectTouchHeight(guideBtn, `Pathway toggle (${tag})`);
  await guideBtn.click();
  const guideSteps = pathway.locator(".pathway-guide-step");
  await expect(guideSteps).toHaveCount(4);
  const [step0, step1, step2] = await Promise.all([
    guideSteps.nth(0).boundingBox(),
    guideSteps.nth(1).boundingBox(),
    guideSteps.nth(2).boundingBox(),
  ]);
  expect(step0 && step1 && step2).not.toBeNull();
  if (isPhone) {
    expect(step1!.y).toBeGreaterThan(step0!.y + step0!.height - 2);
  } else {
    expect(Math.abs(step0!.y - step1!.y)).toBeLessThanOrEqual(2);
    expect(step2!.y).toBeGreaterThan(step0!.y + step0!.height - 2);
  }
  await guideBtn.click();

  // Seed stock uses cards below container 56rem (375, 390, 768, 1024 with sidebar)
  const card0 = await expectInsideWidth(
    stockCards.nth(0),
    width,
    `Seed card 0 (${tag})`,
  );
  const card1 = await expectInsideWidth(
    stockCards.nth(1),
    width,
    `Seed card 1 (${tag})`,
  );
  if (isPhone) {
    expect(card1.y).toBeGreaterThan(card0.y + card0.height - 2);
  } else {
    expect(Math.abs(card0.y - card1.y)).toBeLessThanOrEqual(2);
  }
  await expectTouchHeight(
    stockCards.nth(0).getByRole("button", { name: "Sow from this" }),
    `Seed card Sow from this (${tag})`,
  );
  await expectTouchHeight(
    stockCards.nth(0).getByRole("button", { name: "Open details" }),
    `Seed card Open details (${tag})`,
  );
  if (withA11y) {
    await expectAccessible(page, `Seed stock (${tag})`);
  }

  await stockCards.nth(0).getByRole("button", { name: "Open details" }).click();
  await expect(
    page.getByRole("heading", { name: "Tomato 'Moneymaker'", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, `Seed stock detail (${tag})`);
  await expectTouchHeight(
    page.getByRole("button", { name: "Sow from this", exact: true }),
    `Seed detail Sow (${tag})`,
  );

  // 4. Production & Unsown Lifecycle Timeline + inline SeedPlantPicker
  await openSection(page, width, "lifecycles");
  await expect(
    page.getByRole("heading", { name: "Production", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, `Production (${tag})`);
  await expectTouchHeight(
    page.getByRole("button", { name: "New plant lifecycle", exact: true }),
    `New plant lifecycle (${tag})`,
  );
  await expectTouchHeight(
    page.getByRole("button", { name: "Provenance gaps (1)", exact: true }),
    `Provenance gaps (${tag})`,
  );
  await verifyHelpTipClamp(
    page,
    "Provenance gaps",
    helpCopy.terms.provenanceGaps,
    width,
    height,
  );
  if (withA11y) {
    await expectAccessible(page, `Production (${tag})`);
  }

  const foxgloveCard = page
    .locator(".lifecycle-row-card")
    .filter({ hasText: "Foxglove Excelsior" });
  await foxgloveCard
    .getByRole("button", { name: "Open timeline", exact: true })
    .click();
  await expect(page.getByText("Currently in seed store")).toBeVisible();
  await expectNoHorizontalOverflow(page, `Unsown timeline (${tag})`);

  const nextCard = page.locator(".next-card");
  await expectInsideWidth(nextCard, width, `Next card (${tag})`);
  await expectTouchHeight(
    nextCard.getByRole("button", { name: "Sow from this seed", exact: true }),
    `Sow from this seed (${tag})`,
  );
  const matchBtn = nextCard.getByRole("button", {
    name: "Match plant",
    exact: true,
  });
  await expectTouchHeight(matchBtn, `Match plant (${tag})`);
  await verifyHelpTipClamp(
    page,
    "matching a plant",
    helpCopy.terms.matchPlant,
    width,
    height,
  );

  await matchBtn.click();
  await expectInsideWidth(
    nextCard.locator(".seed-plant-picker"),
    width,
    `Inline SeedPlantPicker (${tag})`,
  );
  await expectNoHorizontalOverflow(
    page,
    `Unsown timeline with SeedPlantPicker (${tag})`,
  );
  if (withA11y) {
    await expectAccessible(page, `Unsown lifecycle timeline (${tag})`);
  }

  // 5. Suppliers & SupplierDetail
  await openSection(page, width, "suppliers");
  await expect(
    page.getByRole("heading", { name: "Suppliers", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, `Suppliers (${tag})`);
  await expectTouchHeight(
    page.getByRole("button", { name: "Add a supplier", exact: true }),
    `Add a supplier (${tag})`,
  );
  const supplierCards = page.locator(".supplier-card");
  await expect(supplierCards).toHaveCount(3);
  const sup0 = await expectInsideWidth(
    supplierCards.nth(0),
    width,
    `Supplier card 0 (${tag})`,
  );
  const sup1 = await expectInsideWidth(
    supplierCards.nth(1),
    width,
    `Supplier card 1 (${tag})`,
  );
  if (!isPhone) {
    expect(Math.abs(sup0.y - sup1.y)).toBeLessThanOrEqual(2);
  }
  await verifyHelpTipClamp(
    page,
    "supplier passport registration numbers",
    helpCopy.terms.passportRegistration,
    width,
    height,
  );
  if (withA11y) {
    await expectAccessible(page, `Suppliers (${tag})`);
  }

  await supplierCards.nth(0).click();
  await expect(
    page.getByRole("heading", { name: "Meadowbank Seeds", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, `Supplier detail (${tag})`);

  // 6. Plant health register
  await openSection(page, width, "register");
  await expect(
    page.getByRole("heading", { name: "Plant health register", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, `Plant health register (${tag})`);

  const regKpis = page.locator(".register-kpi");
  await expect(regKpis).toHaveCount(3);
  const [rk0, rk1] = await Promise.all([
    expectInsideWidth(regKpis.nth(0), width, `Register KPI 0 (${tag})`),
    expectInsideWidth(regKpis.nth(1), width, `Register KPI 1 (${tag})`),
  ]);
  if (isPhone) {
    expect(rk1.y).toBeGreaterThan(rk0.y + rk0.height - 2);
  } else {
    expect(Math.abs(rk0.y - rk1.y)).toBeLessThanOrEqual(2);
  }

  const presetBtn = page.locator(".register-presets button").first();
  await expectTouchHeight(presetBtn, `Register date preset (${tag})`);
  await expectTouchHeight(
    page.getByRole("button", { name: "Show these dates", exact: true }),
    `Register Show these dates (${tag})`,
  );
  await verifyHelpTipClamp(
    page,
    "APHA operator registration",
    helpCopy.terms.operatorRegistration,
    width,
    height,
  );
  if (withA11y) {
    await expectAccessible(page, `Plant health register (${tag})`);
  }
}

test("phone portrait (390x844) renders all upgraded screens without overflow, clipping or accessibility issues", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await standInResponsive(page);
  await page.goto("/");
  await runUpgradedScreenAudit(page, 390, 844, true);
});

test("tablet portrait (768x1024) stacks Money analytics, grids Seed Stock and Suppliers 2-up and passes WCAG AA", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await standInResponsive(page);
  await page.goto("/");
  await runUpgradedScreenAudit(page, 768, 1024, true);
});

test("tablet landscape (1024x768) keeps sidebar topbar, HubNav and upgraded screens balanced with ergonomic touch targets", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await standInResponsive(page);
  await page.goto("/");
  await runUpgradedScreenAudit(page, 1024, 768, true);
});

test("tablet portrait iPad Air (834x1194) stacks Money analytics and renders 2-column Seed Stock and Suppliers cleanly", async ({
  page,
}) => {
  await page.setViewportSize({ width: 834, height: 1194 });
  await standInResponsive(page);
  await page.goto("/");
  await runUpgradedScreenAudit(page, 834, 1194, false);
});

test("compact phone (375x812) keeps SVG chart labels, pills, pathway and HelpTips clean inside 100vw", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await standInResponsive(page);
  await page.goto("/");
  await runUpgradedScreenAudit(page, 375, 812, false);
});
