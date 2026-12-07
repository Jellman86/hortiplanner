import { describe, expect, it } from "vitest";
import {
  activeCategories,
  asSeedUnit,
  balancePresets,
  batchDetailSentence,
  filterResolveItems,
  normalizeResolveQueue,
  parseRemainingAmount,
  parseSeedsPerPacket,
  provenanceGapCopy,
  type ResolveQueueItem,
} from "./resolve";

const sampleItem = (
  overrides: Partial<ResolveQueueItem> & {
    id: string;
    category: ResolveQueueItem["category"];
  },
): ResolveQueueItem => ({
  seedStockId: null,
  description: null,
  unit: null,
  initialAmount: null,
  remainingAmount: null,
  usedAmount: null,
  seedsPerPacket: null,
  supplierId: null,
  supplierName: null,
  sourceReference: null,
  sowBy: null,
  originCountry: null,
  unmeasuredBatches: [],
  containerId: null,
  containerLabel: null,
  locationName: null,
  stage: null,
  stageSince: null,
  sownSummary: null,
  batchId: null,
  traceabilityCode: null,
  source: null,
  gapReason: null,
  startedAt: null,
  trays: [],
  canLinkSource: false,
  plantId: null,
  plantName: null,
  botanicalName: null,
  hasPhoto: false,
  remainingUncertain: false,
  suggestedBotanicalName: null,
  xylellaHighRisk: false,
  ...overrides,
});

describe("resolve queue helpers", () => {
  it("normalizes unexpected shapes safely to an empty queue", () => {
    expect(normalizeResolveQueue([]).totalCount).toBe(0);
    expect(normalizeResolveQueue(null).totalCount).toBe(0);
    expect(normalizeResolveQueue(undefined).totalCount).toBe(0);
    expect(normalizeResolveQueue({}).totalCount).toBe(0);
    expect(normalizeResolveQueue({ items: "bad" }).items).toEqual([]);
  });

  it("recomputes category counts and filters items cleanly", () => {
    const raw = {
      totalCount: 99,
      counts: {
        seedBalanceUncertain: 0,
        seedPlantUnmatched: 0,
        seedPassportMissing: 0,
        trayUncounted: 0,
        batchProvenanceGap: 0,
        batchCostMissing: 0,
        plantBotanicalMissing: 0,
        plantXylellaUnchecked: 0,
      },
      items: [
        sampleItem({
          id: "SeedBalanceUncertain:1",
          category: "SeedBalanceUncertain",
          description: "Cosmos Purity",
        }),
        sampleItem({
          id: "TrayUncounted:1",
          category: "TrayUncounted",
          containerLabel: "C000010",
        }),
        sampleItem({
          id: "BatchCostMissing:1",
          category: "BatchCostMissing",
          traceabilityCode: "B000010",
        }),
        sampleItem({
          id: "PlantBotanicalMissing:1",
          category: "PlantBotanicalMissing",
          plantName: "Black-eyed Susan",
          botanicalName: "Rudbeckia",
          suggestedBotanicalName: "Rudbeckia hirta",
        }),
        sampleItem({
          id: "PlantXylellaUnchecked:1",
          category: "PlantXylellaUnchecked",
          plantName: "Lavender 'Hidcote'",
          xylellaHighRisk: true,
        }),
        { id: "bad", category: "UnknownCategory" },
      ],
    };

    const queue = normalizeResolveQueue(raw);
    expect(queue.totalCount).toBe(5);
    expect(queue.counts.seedBalanceUncertain).toBe(1);
    expect(queue.counts.trayUncounted).toBe(1);
    expect(queue.counts.batchCostMissing).toBe(1);
    expect(queue.counts.plantBotanicalMissing).toBe(1);
    expect(queue.counts.plantXylellaUnchecked).toBe(1);

    expect(
      activeCategories(queue).map((entry) => [entry.category, entry.count]),
    ).toEqual([
      ["SeedBalanceUncertain", 1],
      ["TrayUncounted", 1],
      ["BatchCostMissing", 1],
      ["PlantBotanicalMissing", 1],
      ["PlantXylellaUnchecked", 1],
    ]);

    expect(filterResolveItems(queue.items, "all")).toHaveLength(5);
    expect(
      filterResolveItems(queue.items, "PlantBotanicalMissing").map((i) => i.id),
    ).toEqual(["PlantBotanicalMissing:1"]);
  });

  it("builds valid balance presets for packets, seeds and grams", () => {
    expect(
      balancePresets({
        unit: "Packets",
        initialAmount: 1,
        remainingAmount: 1,
        usedAmount: 0,
      }),
    ).toEqual([
      { label: "Half left (0.5)", value: 0.5 },
      { label: "Three quarters left (0.75)", value: 0.75 },
      { label: "Quarter left (0.25)", value: 0.25 },
    ]);

    expect(
      balancePresets({
        unit: "Packets",
        initialAmount: 2,
        remainingAmount: 2,
        usedAmount: 0,
      }),
    ).toEqual([
      { label: "Half left (1)", value: 1 },
      { label: "1.5 left", value: 1.5 },
    ]);

    expect(
      balancePresets({
        unit: "Seeds",
        initialAmount: 200,
        remainingAmount: 200,
        usedAmount: 0,
      }),
    ).toEqual([{ label: "Half left (100)", value: 100 }]);

    expect(
      balancePresets({
        unit: "Grams",
        initialAmount: 1.5,
        remainingAmount: 1.5,
        usedAmount: 0,
      }),
    ).toEqual([{ label: "Half left (0.75)", value: 0.75 }]);

    expect(
      balancePresets({
        unit: "Seeds",
        initialAmount: 1,
        remainingAmount: 1,
        usedAmount: 0,
      }),
    ).toEqual([]);
  });

  it("validates remaining amounts and seeds per packet", () => {
    expect(parseRemainingAmount("0", 1, 1)).toEqual({ value: 0 });
    expect(parseRemainingAmount("0.5", 1, 1)).toEqual({ value: 0.5 });
    expect(parseRemainingAmount("", 1, 1)).toHaveProperty("error");
    expect(parseRemainingAmount("-0.1", 1, 1)).toHaveProperty("error");
    expect(parseRemainingAmount("0.0001", 1, 1)).toHaveProperty("error");
    expect(parseRemainingAmount("1", 1, 1)).toHaveProperty("error");
    expect(parseRemainingAmount("0.999", 1, 2)).toHaveProperty("error");

    expect(parseSeedsPerPacket("")).toEqual({ value: null });
    expect(parseSeedsPerPacket("250")).toEqual({ value: 250 });
    expect(parseSeedsPerPacket("0")).toHaveProperty("error");
    expect(parseSeedsPerPacket("12.5")).toHaveProperty("error");
  });

  it("formats provenance gap and batch detail copy in plain English", () => {
    expect(asSeedUnit(null)).toBe("Packets");
    expect(asSeedUnit("Seeds")).toBe("Seeds");
    expect(asSeedUnit("Grams")).toBe("Grams");
    expect(provenanceGapCopy("MissingSeedStock", "SeedLot")).toContain(
      "seed packet",
    );
    expect(provenanceGapCopy("MissingSupplier", "BoughtIn")).toContain(
      "supplier",
    );
    expect(provenanceGapCopy("MissingInvoice", "SeedLot")).toContain("invoice");
    expect(
      batchDetailSentence(
        "2026-03-03T10:00:00Z",
        "SeedLot",
        ["C000101", "C000102"],
        new Date("2026-03-10T10:00:00Z"),
      ),
    ).toBe("It was sown on 3 March and is in trays C000101 and C000102.");
  });
});
