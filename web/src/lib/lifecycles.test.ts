import { describe, expect, it } from "vitest";
import {
  badgeSortKey,
  cropPlaceWords,
  elapsedDayLabel,
  lifecycleBadges,
  lifecycleStageOrder,
  formatLifecycleTitle,
  isGrowingLifecycleStage,
  lifecycleStageLabel,
  mapProductionStageToLifecycleFilter,
  milestoneStops,
  openLifecycleLabel,
  plantsNowWords,
  provenanceGapMessage,
  stageCounts,
  type LifecycleSummary,
} from "./lifecycles";

function sampleSummary(
  overrides: Partial<LifecycleSummary> = {},
): LifecycleSummary {
  return {
    kind: "seed-stock",
    id: "01940000-0000-7000-8000-000000000001",
    title: "Salvia splendens",
    variety: "Piccolo",
    botanicalName: "Salvia splendens",
    plantId: "01940000-0000-7000-8000-000000000010",
    hasPhoto: false,
    stage: "Growing",
    source: "SeedLot",
    supplierId: "01940000-0000-7000-8000-000000000020",
    supplierName: "Yorkshire Seeds",
    purchaseId: "01940000-0000-7000-8000-000000000030",
    purchaseReference: "YS17389",
    purchasedOn: "2026-10-25",
    sourceReference: "YS-442",
    originCountry: "GB",
    sowBy: "2028-12-31",
    hasPurchaseLink: true,
    hasProvenanceGap: false,
    provenanceGapReason: null,
    passportReady: true,
    provenanceComplete: true,
    isFinished: false,
    seedInitialAmount: 2,
    seedRemainingAmount: 1,
    seedUnit: "Packets",
    seedsPerPacket: 100,
    batchCount: 1,
    containerCount: 2,
    growingNow: 64,
    germinatedTotal: 78,
    lostTotal: 6,
    soldTotal: 8,
    notCounted: false,
    totalCost: 7.3,
    unitCost: 0.1,
    traceabilityCodes: ["B000142"],
    containerLabels: ["C000088", "C000089"],
    startedAt: "2026-10-25T00:00:00Z",
    latestActivityAt: "2026-12-04T10:00:00Z",
    seedRemainingUncertain: false,
    needsSeedPassport: false,
    ownSavedSeed: false,
    onPlantHealthHold: false,
    startDateUnknown: false,
    ...overrides,
  };
}

describe("lifecycles helpers", () => {
  it("formats titles, stage labels, provenance gaps and elapsed days", () => {
    const item = sampleSummary();
    expect(formatLifecycleTitle(item)).toBe("Salvia splendens 'Piccolo'");
    expect(lifecycleStageLabel("SeedStore")).toBe("Seed store");
    expect(lifecycleStageLabel("Ready")).toBe("Ready to sell");
    const packet = { kind: "seed-stock", source: "SeedLot" } as const;
    const sown = { kind: "batch", source: "SeedLot" } as const;
    const boughtIn = { kind: "batch", source: "BoughtIn" } as const;
    const gap = (from: typeof packet | typeof sown | typeof boughtIn) => [
      provenanceGapMessage("MissingInvoice", from),
      provenanceGapMessage("MissingInvoice", from, false),
    ];
    // Badges can't be pressed, so they say how things stand rather than what to do.
    expect(gap(sown)).toEqual([
      "Seed packet not known",
      "Seed packet not known",
    ]);
    // Only the owner can add an invoice, so staff aren't told there isn't one.
    expect(gap(packet)).toEqual(["No supplier invoice yet", null]);
    expect(gap(boughtIn)).toEqual(["No supplier invoice yet", null]);
    expect(provenanceGapMessage("MissingPlant", packet)).toContain("plant");
    expect(
      elapsedDayLabel("2026-10-25T00:00:00Z", "2026-11-02T00:00:00Z"),
    ).toBe("Day 8");
  });

  it("calls a page a history until something has been sown from the packet", () => {
    expect(openLifecycleLabel({ batchCount: 0 })).toBe("See history");
    expect(openLifecycleLabel({ batchCount: 1 })).toBe("Open batch");
    expect(openLifecycleLabel({ batchCount: 3 })).toBe("Open batches");
  });

  it("tells only the owner that a supplier's invoice is missing", () => {
    const boughtIn = sampleSummary({
      kind: "batch",
      source: "BoughtIn",
      supplierName: "Hillside Plants",
      hasPurchaseLink: false,
      purchaseReference: null,
      originCountry: "GB",
      hasProvenanceGap: true,
      provenanceGapReason: "MissingInvoice",
      provenanceComplete: false,
    });
    expect(milestoneStops(boughtIn, true)[0]).toMatchObject({
      state: "gap",
      sub: "Missing",
    });
    expect(milestoneStops(boughtIn, false)[0]).toMatchObject({
      state: "done",
      sub: "Great Britain",
    });
    // Anyone can say which packet a batch was sown from, so that one is shown to everybody.
    const sown = { ...boughtIn, source: "SeedLot" as const };
    expect(milestoneStops(sown, false)[0].state).toBe("gap");
  });

  it("marks Origin done for confirmed own or leftover seed without a supplier", () => {
    const stops = milestoneStops(
      sampleSummary({
        kind: "batch",
        stage: "Sown",
        source: "SeedLot",
        supplierId: null,
        supplierName: null,
        purchaseId: null,
        purchaseReference: null,
        purchasedOn: null,
        hasPurchaseLink: false,
        hasProvenanceGap: false,
        provenanceGapReason: null,
        provenanceComplete: true,
        originCountry: "GB",
        seedInitialAmount: null,
        seedRemainingAmount: null,
        seedUnit: null,
      }),
    );
    expect(stops[0].label).toBe("Origin");
    expect(stops[0].state).toBe("done");
    expect(stops[0].sub).toBe("Great Britain");
  });

  it.each([0, 8])("keeps Ready current with %i sold", (soldTotal) => {
    const stops = milestoneStops(sampleSummary({ stage: "Ready", soldTotal }));
    expect(stops.filter((s) => s.state === "now").map((s) => s.label)).toEqual([
      "Ready to sell",
    ]);
    expect(stops.find((s) => s.key === "Sold")).toMatchObject({
      label: "Sold",
      sub: soldTotal ? "8 sold" : "None yet",
      state: soldTotal ? "done" : "idle",
    });
  });

  it("distinguishes uncounted stock from a crop with no live plants", () => {
    const stages = (item: Partial<LifecycleSummary>) =>
      milestoneStops(sampleSummary({ growingNow: 0, soldTotal: 0, ...item }));
    expect(
      stages({ stage: "Ready", notCounted: true }).find(
        (s) => s.state === "now",
      ),
    ).toMatchObject({ key: "Ready", sub: "Not counted" });
    expect(
      stages({ stage: "Sold", soldTotal: 72 }).find((s) => s.state === "now"),
    ).toMatchObject({ label: "Sold", sub: "72 sold" });
    const lost = stages({
      stage: "Finished",
      lostTotal: 78,
      germinatedTotal: 0,
    });
    expect(lost.find((s) => s.state === "now")).toMatchObject({
      label: "Finished",
      sub: "78 lost",
    });
    expect(lost.map((s) => s.key)).not.toContain("Sold");
    expect(lost.map((s) => s.key)).not.toContain("Germinated");
  });

  it.each(["BoughtIn", "Cuttings"] as const)(
    "skips seed stages for %s batches",
    (source) => {
      const stops = milestoneStops(
        sampleSummary({
          kind: "batch",
          source,
          germinatedTotal: 0,
          seedInitialAmount: null,
        }),
      );
      expect(stops.map((s) => s.label)).toEqual([
        "Origin",
        "Started",
        "Growing",
        "Sold",
      ]);
      expect(stops.find((s) => s.state === "now")?.key).toBe("Growing");
    },
  );

  it("builds six milestone stops and marks provenance gaps clearly", () => {
    const healthy = milestoneStops(sampleSummary());
    expect(healthy).toHaveLength(6);
    expect(healthy[0].state).toBe("done");
    expect(healthy[4].state).toBe("now");
    expect(healthy[5].state).toBe("done");

    const gapped = milestoneStops(
      sampleSummary({
        kind: "batch",
        stage: "Sown",
        hasPurchaseLink: false,
        hasProvenanceGap: true,
        provenanceGapReason: "MissingInvoice",
        purchaseReference: null,
        germinatedTotal: 0,
        growingNow: 0,
        soldTotal: 0,
        seedInitialAmount: null,
        seedRemainingAmount: null,
      }),
    );
    expect(gapped[0].state).toBe("gap");
    expect(gapped[2].state).toBe("now");

    // Unsown seed stock awaiting a plant match highlights Seed store as the current stage calmly rather than flagging a gap.
    const unmatchedSeed = milestoneStops(
      sampleSummary({
        stage: "SeedStore",
        hasPurchaseLink: true,
        hasProvenanceGap: true,
        provenanceGapReason: "MissingPlant",
        purchaseReference: "EX-4012",
        batchCount: 0,
        germinatedTotal: 0,
        growingNow: 0,
        soldTotal: 0,
      }),
    );
    expect(unmatchedSeed[0].state).toBe("done");
    expect(unmatchedSeed[0].sub).toBe("EX-4012");
    expect(unmatchedSeed[1].state).toBe("now");
    expect(unmatchedSeed[1].sub).toBe("In Seed store");

    // Once sown without a plant match, or when origin is missing on seed stock, Seed store flags the gap.
    const sownUnmatchedSeed = milestoneStops(
      sampleSummary({
        stage: "Sown",
        hasPurchaseLink: true,
        hasProvenanceGap: true,
        provenanceGapReason: "MissingPlant",
        purchaseReference: "EX-4012",
        batchCount: 1,
      }),
    );
    expect(sownUnmatchedSeed[1].state).toBe("gap");
    expect(sownUnmatchedSeed[1].sub).toBe("Match plant");

    const missingOriginSeed = milestoneStops(
      sampleSummary({
        stage: "SeedStore",
        hasPurchaseLink: true,
        hasProvenanceGap: true,
        provenanceGapReason: "MissingOrigin",
        batchCount: 0,
      }),
    );
    expect(missingOriginSeed[1].state).toBe("gap");
    expect(missingOriginSeed[1].sub).toBe("Add origin");
    expect(mapProductionStageToLifecycleFilter("Ready")).toBe("ready");
    expect(mapProductionStageToLifecycleFilter("PottedOn")).toBe("growing");
    expect(isGrowingLifecycleStage("Growing")).toBe(true);
    expect(isGrowingLifecycleStage("SeedStore")).toBe(false);
  });

  it("counts pipeline stages across mixed seed-stock and batch lifecycles", () => {
    const counts = stageCounts([
      sampleSummary({ stage: "Growing", seedRemainingAmount: 1, soldTotal: 8 }),
      sampleSummary({
        stage: "SeedStore",
        seedRemainingAmount: 2,
        soldTotal: 0,
      }),
      sampleSummary({ stage: "Sown", seedRemainingAmount: 0, soldTotal: 0 }),
      sampleSummary({
        stage: "Germinated",
        seedRemainingAmount: 1,
        seedRemainingUncertain: true,
        soldTotal: 0,
      }),
    ]);
    expect(counts.all).toBe(4);
    expect(counts.seed).toBe(2);
    expect(counts.sown).toBe(1);
    expect(counts.growing).toBe(1);
    expect(counts.germinated).toBe(1);
    expect(counts.sold).toBe(1);

    const uncertainStops = milestoneStops(
      sampleSummary({
        stage: "Germinated",
        seedInitialAmount: 1,
        seedRemainingAmount: 1,
        seedRemainingUncertain: true,
      }),
    );
    expect(uncertainStops[1].sub).toBe("Check packet");

    const partialUncountedStops = milestoneStops(
      sampleSummary({
        stage: "Growing",
        growingNow: 24,
        notCounted: true,
      }),
    );
    expect(partialUncountedStops[4].sub).toBe("24+ live");
  });

  it("gives every layout the same badges, with a hold and warnings first when sorted", () => {
    const held = sampleSummary({ onPlantHealthHold: true, ownSavedSeed: true });
    expect(lifecycleBadges(held, "Personal use", true)).toEqual([
      { label: "On plant health hold", tone: "warn" },
      { label: "Own-saved seed", tone: "ok" },
      { label: "Personal use", tone: "plain" },
      { label: "Details complete for a passport", tone: "ok" },
    ]);

    const gap = sampleSummary({
      hasProvenanceGap: true,
      provenanceGapReason: "MissingOrigin",
      passportReady: false,
    });
    expect(lifecycleBadges(gap, null, true)).toEqual([
      { label: "Country of origin is missing", tone: "warn" },
    ]);

    const needsPassport = sampleSummary({ needsSeedPassport: true });
    expect(
      lifecycleBadges(needsPassport, null, false).map((badge) => badge.label),
    ).not.toContain("Needs seed passport");

    const keys = [
      badgeSortKey(lifecycleBadges(sampleSummary(), null, true)),
      badgeSortKey([]),
      badgeSortKey(lifecycleBadges(gap, null, true)),
    ].sort();
    expect(keys[0]).toMatch(/^0 /);
    expect(keys[2]).toMatch(/^2 /);
  });

  it("orders stages as a crop lives them", () => {
    expect(lifecycleStageOrder("SeedStore")).toBeLessThan(
      lifecycleStageOrder("Sown"),
    );
    expect(lifecycleStageOrder("Ready")).toBeLessThan(
      lifecycleStageOrder("Sold"),
    );
  });
});

describe("a crop at a glance", () => {
  it("says how many plants there are, or that nobody has counted", () => {
    expect(plantsNowWords(sampleSummary())).toBe("64 plants");
    expect(plantsNowWords(sampleSummary({ growingNow: 1 }))).toBe("1 plant");
    expect(plantsNowWords(sampleSummary({ growingNow: 1200 }))).toBe(
      "1,200 plants",
    );
    expect(plantsNowWords(sampleSummary({ growingNow: 0 }))).toBe(
      "No plants left",
    );
    expect(
      plantsNowWords(sampleSummary({ growingNow: 0, notCounted: true })),
    ).toBe("Not counted yet");
    expect(
      plantsNowWords(sampleSummary({ growingNow: 40, notCounted: true })),
    ).toBe("At least 40 plants");
    expect(plantsNowWords(sampleSummary({ batchCount: 0 }))).toBe(
      "Not sown yet",
    );
  });

  it("gives the first place in full and counts the rest", () => {
    const at = (name: string, path: string) => ({
      locationId: path,
      name,
      path,
      trays: 1,
      media: null,
    });
    const first = at("Bench A", "Tunnel 1, Bench A");
    const second = at("Bench A", "Tunnel 2, Bench A");
    expect(cropPlaceWords(sampleSummary({ places: [] }))).toBe("");
    expect(cropPlaceWords(sampleSummary({ places: [first] }))).toBe(
      "Tunnel 1 › Bench A",
    );
    expect(cropPlaceWords(sampleSummary({ places: [first, second] }))).toBe(
      "Tunnel 1 › Bench A and 1 more place",
    );
  });
});
