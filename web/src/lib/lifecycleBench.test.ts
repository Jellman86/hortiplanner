import { describe, expect, it } from "vitest";
import {
  cleanInvoiceDescriptionForPlantSearch,
  computeLifecycleBenchCounts,
  extractStartableInvoiceLines,
  filterActiveSeedStock,
  filterInvoiceLines,
} from "./lifecycleBench";
import type { ProductionRow } from "./production";
import type { SeedStockItem } from "./seedStock";
import type { Schemas } from "./types";

const makePurchase = (
  overrides: Partial<Schemas["PurchaseResponse"]> = {},
): Schemas["PurchaseResponse"] => ({
  id: "pur-1",
  supplierId: "sup-1",
  supplierName: "Greenfield Plugs",
  purchasedOn: "2026-10-05",
  reference: "INV-401",
  notes: null,
  paidOn: null,
  voided: false,
  netTotal: 50,
  vatTotal: 10,
  lines: [],
  receiptIds: [],
  supplierHasLogo: false,
  ...overrides,
});

const makeSeedStock = (
  overrides: Partial<SeedStockItem> = {},
): SeedStockItem => ({
  id: "stock-1",
  plantId: "plant-1",
  plantName: "Tomato 'Sungold'",
  botanicalName: "Solanum lycopersicum",
  description: "Tomato Sungold F1",
  purchaseId: "pur-1",
  purchaseLineId: "line-seed-1",
  supplierId: "sup-2",
  supplierName: "Meadowbrook Seeds",
  locationId: "loc-1",
  locationName: "Seed Fridge",
  unit: "Packets",
  initialAmount: 3,
  remainingAmount: 2,
  usedAmount: 1,
  remainingUncertain: false,
  status: "PartlySown",
  batchCount: 1,
  unitLocked: true,
  seedsPerPacket: 20,
  packetSays: "20 seeds",
  sourceReference: "LOT-26",
  sowBy: "2027-12-31",
  originCountry: "GB",
  supplierDocumentRef: null,
  notes: null,
  financialVoided: false,
  passportRequirement: "NotRequired",
  hasValidPassport: false,
  netCost: 6,
  vat: 0,
  costAnswer: "Amount",
  acquiredOn: "2026-10-05",
  createdAt: "2026-10-05T09:00:00Z",
  isClosed: false,
  balanceConfirmed: false,
  ownSavedSeed: false,
  setAside: false,
  ...overrides,
});

const makeProductionRow = (
  overrides: Partial<ProductionRow> = {},
): ProductionRow => ({
  containerId: "tray-1",
  labelCode: "C000010",
  batchId: "batch-1",
  traceabilityCode: "B000010",
  plantId: "plant-1",
  commonName: "Lavender",
  variety: "Hidcote",
  botanicalName: "Lavandula angustifolia",
  quantity: 24,
  stage: "Sown",
  stageSince: "2026-10-01T09:00:00Z",
  locationName: "Bench 1",
  potSizeName: "9cm",
  supplierName: "Greenfield Plugs",
  hasPhoto: false,
  locationId: "loc-2",
  notCounted: false,
  ...overrides,
});

describe("lifecycleBench helpers", () => {
  it("extracts active plant and seed lines while skipping voided purchases and sundries", () => {
    const activeStock = [
      makeSeedStock({ id: "stock-active", status: "Held" }),
      makeSeedStock({ id: "stock-finished", status: "UsedUp" }),
    ];

    const purchases: Schemas["PurchaseResponse"][] = [
      makePurchase({
        id: "pur-void",
        voided: true,
        lines: [
          {
            id: "line-void",
            description: "Voided plugs",
            quantity: 24,
            netCost: 10,
            vat: 2,
            batchCount: 0,
            isPlants: true,
            inConsumables: false,
            notForNursery: false,
            kind: "Plants",
            seedStockId: null,
          },
        ],
      }),
      makePurchase({
        id: "pur-older",
        purchasedOn: "2026-09-20",
        reference: "INV-399",
        lines: [
          {
            id: "line-started",
            description: "Rosemary 'Miss Jessopp' 9cm",
            quantity: 12,
            netCost: 15,
            vat: 3,
            batchCount: 1,
            isPlants: true,
            inConsumables: false,
            notForNursery: false,
            kind: "Plants",
            seedStockId: null,
          },
          {
            id: "line-sundries",
            description: "Peat-free compost",
            quantity: 5,
            netCost: 25,
            vat: 5,
            batchCount: 0,
            isPlants: false,
            inConsumables: false,
            notForNursery: false,
            kind: "Sundries",
            seedStockId: null,
          },
        ],
      }),
      makePurchase({
        id: "pur-newer",
        purchasedOn: "2026-10-08",
        reference: "INV-405",
        lines: [
          {
            id: "line-unstarted",
            description: "Lavender 'Hidcote' 9cm",
            quantity: "24",
            netCost: 20,
            vat: 4,
            batchCount: "0",
            isPlants: true,
            inConsumables: false,
            notForNursery: false,
            kind: "Plants",
            seedStockId: null,
          },
          {
            id: "line-seed-active",
            description: "Tomato Sungold seeds",
            quantity: 2,
            netCost: 6,
            vat: 0,
            batchCount: 0,
            isPlants: false,
            inConsumables: false,
            notForNursery: false,
            kind: "Seed",
            seedStockId: "stock-active",
          },
          {
            id: "line-seed-used",
            description: "Finished basil seeds",
            quantity: 1,
            netCost: 3,
            vat: 0,
            batchCount: 1,
            isPlants: false,
            inConsumables: false,
            notForNursery: false,
            kind: "Seed",
            seedStockId: "stock-finished",
          },
          {
            id: "line-seed-unlinked",
            description: "Legacy seed without stock",
            quantity: 1,
            netCost: 2,
            vat: 0,
            batchCount: 0,
            isPlants: false,
            inConsumables: false,
            notForNursery: false,
            kind: "Seed",
            seedStockId: null,
          },
        ],
      }),
    ];

    const extracted = extractStartableInvoiceLines(purchases, activeStock);
    expect(extracted.unstartedPlantLines).toHaveLength(1);
    expect(extracted.unstartedPlantLines[0]).toMatchObject({
      purchaseLineId: "line-unstarted",
      quantity: 24,
      kind: "Plants",
      reference: "INV-405",
    });

    expect(extracted.startedPlantLines).toHaveLength(1);
    expect(extracted.startedPlantLines[0].purchaseLineId).toBe("line-started");

    expect(extracted.seedLines).toHaveLength(1);
    expect(extracted.seedLines[0]).toMatchObject({
      purchaseLineId: "line-seed-active",
      seedStockId: "stock-active",
      kind: "Seed",
    });

    // Without activeSeedStock passed, any Seed line with a seedStockId is returned.
    const withoutStockFilter = extractStartableInvoiceLines(purchases);
    expect(withoutStockFilter.seedLines).toHaveLength(2);
  });

  it("filters invoice lines by supplier, invoice reference, description, and date", () => {
    const { unstartedPlantLines } = extractStartableInvoiceLines([
      makePurchase({
        id: "p1",
        supplierName: "Greenfield Plugs",
        purchasedOn: "2026-10-05",
        reference: "INV-401",
        lines: [
          {
            id: "l1",
            description: "Lavender 'Hidcote' plugs",
            quantity: 40,
            netCost: 18,
            vat: 3.6,
            batchCount: 0,
            isPlants: true,
            inConsumables: false,
            notForNursery: false,
            kind: "Plants",
            seedStockId: null,
          },
        ],
      }),
      makePurchase({
        id: "p2",
        supplierName: "Briar Hill Nursery",
        purchasedOn: "2026-09-14",
        reference: "BH-99",
        lines: [
          {
            id: "l2",
            description: "Salvia 'Caradonna' liners",
            quantity: 24,
            netCost: 22,
            vat: 4.4,
            batchCount: 0,
            isPlants: true,
            inConsumables: false,
            notForNursery: false,
            kind: "Plants",
            seedStockId: null,
          },
        ],
      }),
    ]);

    expect(
      filterInvoiceLines(unstartedPlantLines, "inv-401").map(
        (l) => l.purchaseLineId,
      ),
    ).toEqual(["l1"]);
    expect(
      filterInvoiceLines(unstartedPlantLines, "briar salvia").map(
        (l) => l.purchaseLineId,
      ),
    ).toEqual(["l2"]);
    expect(
      filterInvoiceLines(unstartedPlantLines, "2026-09-14").map(
        (l) => l.purchaseLineId,
      ),
    ).toEqual(["l2"]);
    expect(filterInvoiceLines(unstartedPlantLines, "missing")).toEqual([]);
  });

  it("filters active seed stock by plant, botanical name, supplier, or lot and excludes finished packets", () => {
    const stock = [
      makeSeedStock({
        id: "s-unmatched",
        plantId: null,
        plantName: null,
        botanicalName: null,
        description: "Cosmos Purity packet",
        supplierName: "Meadowbrook Seeds",
        sourceReference: "LOT-99",
        status: "Held",
      }),
      makeSeedStock({
        id: "s-matched",
        plantId: "p-1",
        plantName: "Tomato 'Sungold'",
        botanicalName: "Solanum lycopersicum",
        description: "Tomato Sungold F1",
        supplierName: "Meadowbrook Seeds",
        sourceReference: "LOT-26",
        status: "PartlySown",
      }),
      makeSeedStock({
        id: "s-used",
        plantName: "Basil 'Sweet'",
        status: "UsedUp",
      }),
      makeSeedStock({
        id: "s-discarded",
        plantName: "Foxglove",
        status: "Discarded",
      }),
    ];

    expect(filterActiveSeedStock(stock, "").map((s) => s.id)).toEqual([
      "s-matched",
      "s-unmatched",
    ]);
    expect(filterActiveSeedStock(stock, "solanum").map((s) => s.id)).toEqual([
      "s-matched",
    ]);
    expect(filterActiveSeedStock(stock, "lot-99").map((s) => s.id)).toEqual([
      "s-unmatched",
    ]);
    expect(
      filterActiveSeedStock(stock, "meadowbrook cosmos").map((s) => s.id),
    ).toEqual(["s-unmatched"]);
  });

  it("cleans supplier invoice descriptions into plant search queries", () => {
    expect(
      cleanInvoiceDescriptionForPlantSearch("Lavender 'Hidcote' 9cm"),
    ).toBe("Lavender");
    expect(
      cleanInvoiceDescriptionForPlantSearch(
        "Tomato 'Sungold' plug plants (50)",
      ),
    ).toBe("Tomato");
    expect(cleanInvoiceDescriptionForPlantSearch("Lavender plugs")).toBe(
      "Lavender",
    );
    expect(
      cleanInvoiceDescriptionForPlantSearch("Cosmos Sonata White, 100 seeds"),
    ).toBe("Cosmos Sonata White");
    expect(cleanInvoiceDescriptionForPlantSearch("Rosemary - 9cm")).toBe(
      "Rosemary",
    );
    expect(cleanInvoiceDescriptionForPlantSearch("'Hidcote' 9cm")).toBe(
      "Hidcote",
    );
    expect(cleanInvoiceDescriptionForPlantSearch("x 24 Rosemary 2L")).toBe(
      "Rosemary",
    );
    expect(
      cleanInvoiceDescriptionForPlantSearch(
        "GGTOM 107 TOMATO Sweet Aperitif (PPP A.Solanum lycopersicum B. GB40557 C.lot no below D. GB)",
      ),
    ).toBe("TOMATO Sweet Aperitif");
    expect(cleanInvoiceDescriptionForPlantSearch("CAP 09 Pepper Sweet")).toBe(
      "Pepper Sweet",
    );
    expect(cleanInvoiceDescriptionForPlantSearch("   ")).toBe("");
  });

  it("computes bench counts accurately and enforces staff privacy", () => {
    const purchases: Schemas["PurchaseResponse"][] = [
      makePurchase({
        id: "p1",
        lines: [
          {
            id: "l1",
            description: "Lavender plugs",
            quantity: 40,
            netCost: 20,
            vat: 4,
            batchCount: 0,
            isPlants: true,
            inConsumables: false,
            notForNursery: false,
            kind: "Plants",
            seedStockId: null,
          },
        ],
      }),
      makePurchase({ id: "p2", voided: true, lines: [] }),
    ];

    const seedStock = [
      makeSeedStock({ id: "s1", status: "Held" }),
      makeSeedStock({
        id: "s2",
        status: "PartlySown",
        remainingUncertain: true,
      }),
      makeSeedStock({ id: "s3", status: "UsedUp" }),
    ];

    const productionRows: ProductionRow[] = [
      makeProductionRow({
        containerId: "tray-1",
        batchId: "b1",
        stage: "Sown",
      }),
      // Two batches sharing the same tray count as one growing tray.
      makeProductionRow({
        containerId: "tray-1",
        batchId: "b2",
        stage: "Sown",
      }),
      makeProductionRow({
        containerId: "tray-2",
        batchId: "b3",
        stage: "PottedOn",
      }),
      makeProductionRow({
        containerId: "tray-3",
        batchId: "b4",
        stage: "Ready",
      }),
    ];

    expect(
      computeLifecycleBenchCounts({
        purchases,
        seedStock,
        productionRows,
        isOwner: true,
      }),
    ).toEqual({
      buyingWaitingCount: 1,
      loggedInvoiceCount: 1,
      seedStoreCount: 2,
      uncertainSeedCount: 1,
      growingTrayCount: 2,
      readyTrayCount: 1,
    });

    // Staff must never see buying or invoice counts even if data is passed.
    expect(
      computeLifecycleBenchCounts({
        purchases,
        seedStock,
        productionRows,
        isOwner: false,
      }),
    ).toEqual({
      buyingWaitingCount: 0,
      loggedInvoiceCount: 0,
      seedStoreCount: 2,
      uncertainSeedCount: 1,
      growingTrayCount: 2,
      readyTrayCount: 1,
    });

    // Gracefully handles empty/null mocked responses.
    expect(
      computeLifecycleBenchCounts({
        purchases: null,
        seedStock: [],
        productionRows: null,
        isOwner: true,
      }),
    ).toEqual({
      buyingWaitingCount: 0,
      loggedInvoiceCount: 0,
      seedStoreCount: 0,
      uncertainSeedCount: 0,
      growingTrayCount: 0,
      readyTrayCount: 0,
    });
  });
});
