import { describe, expect, it } from "vitest";
import { batchChanges, type BatchForm } from "./batchEdit";
import {
  batchPurposeBadge,
  batchPurposeLabel,
  containerKindLabel,
  containerKindPlural,
  isBatchForSale,
  parentBatchOptionLabel,
  sortParentBatchOptions,
  type ParentBatchOption,
} from "./batchPurpose";
import { computeLifecycleBenchCounts } from "./lifecycleBench";
import { filterRows, type ProductionRow } from "./production";
import { search } from "./search";
import {
  needsCheckingReasons,
  seedStockUpdateProblem,
  type SeedStockItem,
} from "./seedStock";
import {
  canMarkReady,
  canSellFromContainer,
  likelyNext,
  otherActions,
} from "./tray";
import type { Schemas } from "./types";

const sampleContainer = (
  purpose: Schemas["BatchPurpose"],
  stage: Schemas["ProductionStage"] = "PottedOn",
): Schemas["ContainerResponse"] => ({
  id: "c1",
  labelCode: "C000010",
  kind: "GardenBed",
  locationId: "loc1",
  locationName: "Display Bed",
  potSizeId: null,
  potSizeName: null,
  stage,
  stageSince: "2026-04-01T00:00:00Z",
  startedAt: "2026-03-01T00:00:00Z",
  contents: [
    {
      batchId: "b1",
      traceabilityCode: "B000010",
      plantId: "p1",
      commonName: "Tomato",
      variety: "Sungold",
      source: "SeedLot",
      quantity: 12,
      notCounted: false,
      rough: false,
      costMissing: false,
      missingReceivedPassport: false,
      purpose,
    },
  ],
});

const sampleProductionRow = (
  overrides: Partial<ProductionRow> = {},
): ProductionRow => ({
  containerId: "c1",
  labelCode: "C000010",
  batchId: "b1",
  traceabilityCode: "B000010",
  plantId: "p1",
  commonName: "Tomato",
  variety: "Sungold",
  botanicalName: "Solanum lycopersicum",
  hasPhoto: false,
  quantity: 12,
  stage: "PottedOn",
  stageSince: "2026-04-01T00:00:00Z",
  locationId: "loc1",
  locationName: "Display Bed",
  potSizeName: null,
  supplierName: null,
  notCounted: false,
  purpose: "ForSale",
  containerKind: "Tray",
  ...overrides,
});

describe("batch purpose, garden bed and own-saved seed helpers", () => {
  it("formats batch purpose labels and keeps ForSale uncluttered", () => {
    expect(batchPurposeLabel("ForSale")).toBe("For sale");
    expect(batchPurposeLabel("DisplayOrSeedSaving")).toBe(
      "Display or seed saving",
    );
    expect(batchPurposeLabel("PersonalUse")).toBe("Personal use");

    expect(batchPurposeBadge("ForSale")).toBeNull();
    expect(batchPurposeBadge("DisplayOrSeedSaving")).toBe(
      "Display or seed saving",
    );
    expect(batchPurposeBadge("PersonalUse")).toBe("Personal use");

    expect(isBatchForSale("ForSale")).toBe(true);
    expect(isBatchForSale(undefined)).toBe(true);
    expect(isBatchForSale("DisplayOrSeedSaving")).toBe(false);
    expect(isBatchForSale("PersonalUse")).toBe(false);
  });

  it("formats GardenBed container kind labels cleanly", () => {
    expect(containerKindLabel("GardenBed")).toBe("Garden bed");
    expect(containerKindPlural("GardenBed")).toBe("garden beds");
    expect(containerKindLabel("PotGroup")).toBe("Group of pots");
    expect(containerKindPlural("BenchLot")).toBe("loose groups on a bench");
  });

  it("hides ready and sold actions on non-sale containers", () => {
    const sale = sampleContainer("ForSale", "PottedOn");
    expect(canMarkReady(sale)).toBe(true);
    expect(canSellFromContainer(sale)).toBe(true);
    expect(likelyNext(sale)).toContain("ready");

    for (const purpose of ["DisplayOrSeedSaving", "PersonalUse"] as const) {
      const nonSale = sampleContainer(purpose, "PottedOn");
      expect(canMarkReady(nonSale)).toBe(false);
      expect(canSellFromContainer(nonSale)).toBe(false);
      expect(likelyNext(nonSale)).not.toContain("ready");
      expect(otherActions(nonSale)).not.toContain("ready");
      expect(otherActions(nonSale)).not.toContain("sold");
    }
  });

  it("filters production rows by purpose and tracks purpose changes in batchEdit", () => {
    const rows = [
      sampleProductionRow({ batchId: "b1", purpose: "ForSale" }),
      sampleProductionRow({
        batchId: "b2",
        containerId: "c2",
        labelCode: "C000011",
        purpose: "DisplayOrSeedSaving",
      }),
      sampleProductionRow({
        batchId: "b3",
        containerId: "c3",
        labelCode: "C000012",
        purpose: "PersonalUse",
      }),
    ];

    expect(
      filterRows(rows, {
        text: "",
        within: null,
        supplier: "",
        purpose: "DisplayOrSeedSaving",
      }).map((r) => r.batchId),
    ).toEqual(["b2"]);

    const baseForm: BatchForm = {
      plantId: "p1",
      source: "SeedLot",
      sourceReference: "",
      supplierId: "",
      motherPlant: "",
      originCountry: "GB",
      startedOn: "2026-03-01",
      quantity: 10,
      sowBy: "",
      sownAs: "Counted",
      sownAmount: "",
      packetShare: null,
      packetSays: "",
      purpose: "ForSale",
    };

    const diffs = batchChanges(
      baseForm,
      { ...baseForm, purpose: "DisplayOrSeedSaving" },
      [{ id: "p1", commonName: "Tomato", variety: "Sungold" }],
      [],
    );
    expect(diffs).toEqual([
      {
        name: "Purpose",
        before: "For sale",
        after: "Display or seed saving",
      },
    ]);
  });

  it("prioritises matching-plant display or seed-saving parent batches", () => {
    const options: ParentBatchOption[] = [
      {
        id: "b-other-sale",
        traceabilityCode: "B000001",
        plantId: "p-other",
        plantName: "Basil",
        purpose: "ForSale",
        createdAt: "2026-06-01T00:00:00Z",
      },
      {
        id: "b-other-display",
        traceabilityCode: "B000002",
        plantId: "p-other",
        plantName: "Basil",
        purpose: "DisplayOrSeedSaving",
        createdAt: "2026-06-02T00:00:00Z",
      },
      {
        id: "b-same-sale",
        traceabilityCode: "B000003",
        plantId: "p-tomato",
        plantName: "Tomato 'Sungold'",
        purpose: "ForSale",
        createdAt: "2026-06-03T00:00:00Z",
      },
      {
        id: "b-same-display",
        traceabilityCode: "B000004",
        plantId: "p-tomato",
        plantName: "Tomato 'Sungold'",
        purpose: "DisplayOrSeedSaving",
        createdAt: "2026-05-01T00:00:00Z",
      },
    ];

    const sorted = sortParentBatchOptions(options, "p-tomato");
    expect(sorted.map((o) => o.id)).toEqual([
      "b-same-display",
      "b-same-sale",
      "b-other-display",
      "b-other-sale",
    ]);
    expect(parentBatchOptionLabel(sorted[0])).toBe(
      "B000004, Tomato 'Sungold' (Display or seed saving)",
    );
  });

  it("suppresses passport checks and formats conflicts for own-saved seed", () => {
    const ownSeed: SeedStockItem = {
      id: "s1",
      plantId: "p1",
      plantName: "Tomato 'Sungold'",
      botanicalName: "Solanum lycopersicum",
      description: "Saved Sungold seed",
      purchaseId: null,
      purchaseLineId: null,
      supplierId: null,
      supplierName: null,
      locationId: null,
      locationName: null,
      unit: "Packets",
      initialAmount: 1,
      remainingAmount: 1,
      usedAmount: 0,
      remainingUncertain: false,
      status: "Held",
      batchCount: 0,
      unitLocked: false,
      seedsPerPacket: null,
      packetSays: null,
      sourceReference: null,
      sowBy: null,
      originCountry: "GB",
      supplierDocumentRef: null,
      notes: null,
      financialVoided: false,
      passportRequirement: "Required",
      hasValidPassport: false,
      netCost: null,
      vat: null,
      costAnswer: null,
      acquiredOn: null,
      createdAt: "2026-06-01T00:00:00Z",
      isClosed: false,
      balanceConfirmed: false,
      ownSavedSeed: true,
      setAside: false,
    };

    expect(needsCheckingReasons(ownSeed, "2026-06-10")).toEqual([]);
    expect(
      seedStockUpdateProblem(409, { problem: "LinkedToPurchase" }, ownSeed),
    ).toContain("own-saved seed");
    expect(
      seedStockUpdateProblem(409, { problem: "OwnSavedSeed" }, ownSeed),
    ).toContain("supplier invoice");
  });

  it("excludes non-sale ready rows from ready counts and labels empty garden beds in search", () => {
    const counts = computeLifecycleBenchCounts({
      isOwner: true,
      productionRows: [
        sampleProductionRow({
          containerId: "c1",
          stage: "Ready",
          purpose: "ForSale",
        }),
        sampleProductionRow({
          containerId: "c2",
          labelCode: "C000011",
          stage: "Ready",
          purpose: "DisplayOrSeedSaving",
        }),
      ],
    });
    expect(counts.readyTrayCount).toBe(1);
    expect(counts.growingTrayCount).toBe(1);

    const results = search(
      "C000099",
      {
        plants: [],
        places: [],
        containers: [
          {
            id: "c99",
            labelCode: "C000099",
            kind: "GardenBed",
            locationId: "loc1",
            locationName: "Display Garden",
            potSizeId: null,
            potSizeName: null,
            stage: null,
            stageSince: null,
            startedAt: null,
            contents: [],
          },
        ],
      },
      { isOwner: true, canAsk: false },
    );
    expect(results[0]?.results[0]?.title).toBe("Empty garden bed");
  });
});
