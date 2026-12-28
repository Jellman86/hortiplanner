import { packetNames, seedGroups, seedThumb } from "./seedDisplay";
import { describe, expect, it } from "vitest";
import {
  canSyncLinkedInvoiceQuantity,
  filterSeedStock,
  formatSeedAmount,
  formatSeedRemaining,
  formatSeedRemainingCompact,
  isWholePacketCount,
  linkedInvoiceQuantitySentence,
  needsCheckingReasons,
  parsePositiveDecimal,
  seedStockUpdateProblem,
  sowingUsedAmount,
  type SeedStockItem,
} from "./seedStock";

const baseItem = (overrides: Partial<SeedStockItem> = {}): SeedStockItem => ({
  id: "s1",
  plantId: "p1",
  plantName: "Tomato 'Moneymaker'",
  botanicalName: "Solanum lycopersicum",
  description: "Tomato Moneymaker 250 seeds",
  purchaseId: null,
  purchaseLineId: null,
  supplierId: "sup1",
  supplierName: "Moles Seeds",
  locationId: "loc1",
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
  packetSays: "250 seeds",
  sourceReference: "LOT-1",
  sowBy: "2027-12-31",
  originCountry: "GB",
  supplierDocumentRef: null,
  notes: null,
  financialVoided: false,
  passportRequirement: "Required",
  hasValidPassport: true,
  netCost: 4.5,
  vat: 0,
  costAnswer: "Amount",
  acquiredOn: "2026-12-01",
  createdAt: "2026-12-01T10:00:00Z",
  isClosed: false,
  balanceConfirmed: false,
  ownSavedSeed: false,
  setAside: false,
  ...overrides,
});

describe("seedStock helpers", () => {
  it("shows unique names and uses the supplied packet picture before a plant", () => {
    const item = baseItem({
      plantName: "Trial",
      botanicalName: "Rosa alba",
      description: "  ROSA   alba ",
      picture: { source: "Packet", photoId: "photo" },
    });
    expect(packetNames(item)).toEqual({
      title: "Trial",
      botanical: "Rosa alba",
      description: null,
    });
    expect(seedThumb(item, true)).toBe(
      "/api/seed-stock-photos/photo?size=Small",
    );
    expect(
      seedThumb({ ...item, picture: { source: "Species", photoId: null } }),
    ).toBe("/api/plants/p1/photo?size=Small");
    expect(seedThumb({ ...item, picture: null })).toBeNull();
  });
  it("filters descendants, groups unboxed seed last and keeps distinct boxes separate", () => {
    const first = baseItem({ locationId: "a" }),
      second = baseItem({ id: "second", locationId: "b" }),
      loose = baseItem({ id: "loose", locationId: null });
    const items = [loose, first, second];
    const places = new Map(
      ["a", "b"].map((id) => [
        id,
        {
          id,
          kind: "SeedBox" as const,
          path: "Box",
          name: "Box",
          parentId: "store",
          archived: false,
          photoIds: [],
          labelCode: "P0001",
          lastUsedAt: null,
        },
      ]),
    );
    expect(
      filterSeedStock(items, {
        filter: "in-stock",
        query: "",
        locationId: "store",
        within: new Set(["store", "a", "b"]),
        todayIso: "2026-01-01",
      }),
    ).toEqual([first, second]);
    expect(
      seedGroups(items, "Box", places, new Map()).map((g) => g.key),
    ).toEqual(["a", "b", ""]);
    expect(seedGroups(items, "Nothing", places, new Map())[0].items).toEqual(
      items,
    );
  });
  it("formats seed amounts cleanly with optional uncertainty cue", () => {
    expect(formatSeedAmount(1, "Packets")).toBe("1 packet");
    expect(formatSeedAmount(1.5, "Packets")).toBe("1.5 packets");
    expect(formatSeedAmount(250, "Seeds")).toBe("250 seeds");
    expect(formatSeedAmount(2.5, "Grams", true)).toBe("2.5 g (check packet)");
  });

  it("formats honest remaining seed stock labels without appending left to check packet", () => {
    expect(formatSeedRemaining(1, "Packets", false)).toBe("1 packet left");
    expect(formatSeedRemaining(1, "Packets", true)).toBe(
      "Check packet (up to 1 packet)",
    );
    expect(formatSeedRemaining(200, "Seeds", true)).toBe(
      "Check balance (up to 200 seeds)",
    );
    expect(formatSeedRemaining(0, "Packets", false)).toBe("None left");

    expect(formatSeedRemainingCompact(1, "Packets", true)).toBe("Check packet");
    expect(formatSeedRemainingCompact(1.5, "Grams", true)).toBe(
      "Check balance",
    );
    expect(formatSeedRemainingCompact(0, "Packets", false)).toBe("Finished");
    expect(formatSeedRemainingCompact(0, "Packets", false, "Discarded")).toBe(
      "Discarded",
    );
    expect(formatSeedRemainingCompact(2, "Packets", false)).toBe(
      "2 packets left",
    );
  });

  it("identifies items needing checking for missing plant, passport or sow-by", () => {
    const item = baseItem({
      plantId: null,
      hasValidPassport: false,
      sowBy: "2026-12-10",
    });
    const reasons = needsCheckingReasons(item, "2026-12-04");
    expect(reasons).toContain("No plant linked");
    expect(reasons).toContain("Needs a passport");
    expect(reasons).toContain("Sow-by soon");
  });

  it("filters by in-stock, needs-checking, finished, location and query", () => {
    const items = [
      baseItem({ id: "a", description: "Tomato", status: "Held" }),
      baseItem({
        id: "b",
        description: "Pepper",
        plantId: null,
        status: "PartlySown",
      }),
      baseItem({ id: "c", description: "Basil", status: "UsedUp" }),
    ];

    expect(
      filterSeedStock(items, {
        filter: "in-stock",
        query: "",
        locationId: "",
        todayIso: "2026-12-04",
      }).map((i) => i.id),
    ).toEqual(["a", "b"]);

    expect(
      filterSeedStock(items, {
        filter: "needs-checking",
        query: "",
        locationId: "",
        todayIso: "2026-12-04",
      }).map((i) => i.id),
    ).toEqual(["b"]);

    expect(
      filterSeedStock(items, {
        filter: "finished",
        query: "",
        locationId: "",
        todayIso: "2026-12-04",
      }).map((i) => i.id),
    ).toEqual(["c"]);
  });

  it("derives seedStockUsed from sowing choices", () => {
    expect(
      sowingUsedAmount({
        unit: "Packets",
        sownAs: "Packet",
        packetShare: "Half",
        packetCount: 1,
        quantity: 0,
        aboutSeeds: 100,
        grams: "",
      }),
    ).toBe(0.5);

    expect(
      sowingUsedAmount({
        unit: "Packets",
        sownAs: "Packet",
        packetShare: "Part",
        packetCount: 1,
        quantity: 0,
        aboutSeeds: 100,
        grams: "",
      }),
    ).toBeNull();

    expect(
      sowingUsedAmount({
        unit: "Grams",
        sownAs: "Grams",
        packetShare: "Whole",
        packetCount: 1,
        quantity: 0,
        aboutSeeds: 0,
        grams: "1.25",
      }),
    ).toBe(1.25);

    expect(
      sowingUsedAmount({
        unit: "Packets",
        sownAs: "Counted",
        packetShare: "Part",
        packetCount: 1,
        quantity: 1,
        aboutSeeds: 0,
        grams: "",
        seedsPerPacket: 5000,
      }),
    ).toBeNull();

    expect(
      sowingUsedAmount({
        unit: "Grams",
        sownAs: "Grams",
        packetShare: "Whole",
        packetCount: 1,
        quantity: 0,
        aboutSeeds: 0,
        grams: "0.0004",
      }),
    ).toBeNull();

    expect(
      sowingUsedAmount({
        unit: "Seeds",
        sownAs: "Packet",
        packetShare: "Half",
        packetCount: 1,
        quantity: 0,
        aboutSeeds: 0,
        grams: "",
        seedsPerPacket: 1,
      }),
    ).toBe(1);
  });

  it("formats linked invoice quantity notes and enforces owner-only packet sync eligibility", () => {
    expect(linkedInvoiceQuantitySentence(1, "SO017329825")).toBe(
      "Invoice SO017329825 currently says 1 packet.",
    );
    expect(linkedInvoiceQuantitySentence(4, "SO017329825")).toBe(
      "Invoice SO017329825 currently says 4 packets.",
    );
    expect(linkedInvoiceQuantitySentence(2, null)).toBe(
      "The linked supplier invoice currently says 2 packets.",
    );
    expect(linkedInvoiceQuantitySentence(null, "SO017329825")).toBeNull();

    const linked = baseItem({
      purchaseId: "pur-1",
      purchaseLineId: "line-1",
      purchaseLineQuantity: 1,
    });
    expect(canSyncLinkedInvoiceQuantity(true, linked, "Packets", true)).toBe(
      true,
    );
    expect(canSyncLinkedInvoiceQuantity(false, linked, "Packets", true)).toBe(
      false,
    );
    expect(canSyncLinkedInvoiceQuantity(true, linked, "Grams", true)).toBe(
      false,
    );
    expect(canSyncLinkedInvoiceQuantity(true, linked, "Packets", false)).toBe(
      false,
    );
    expect(
      canSyncLinkedInvoiceQuantity(
        true,
        baseItem({ purchaseLineId: "line-1", financialVoided: true }),
        "Packets",
        true,
      ),
    ).toBe(false);

    expect(isWholePacketCount("4")).toBe(true);
    expect(isWholePacketCount("4.0")).toBe(true);
    expect(isWholePacketCount("2.5")).toBe(false);
    expect(isWholePacketCount("0")).toBe(false);
    expect(isWholePacketCount("0x10")).toBe(false);
    expect(isWholePacketCount("1e2")).toBe(false);

    expect(parsePositiveDecimal("4.5")).toBe(4.5);
    expect(parsePositiveDecimal("0x10")).toBeNull();
    expect(parsePositiveDecimal("1e2")).toBeNull();
    expect(parsePositiveDecimal("-1")).toBeNull();
    expect(parsePositiveDecimal("0")).toBeNull();

    expect(seedStockUpdateProblem(403, null, linked)).toContain(
      "Only the nursery owner",
    );
    expect(
      seedStockUpdateProblem(
        409,
        { problem: "PurchaseQuantityMustBeWhole" },
        linked,
      ),
    ).toContain("whole number of packets");
    expect(
      seedStockUpdateProblem(
        409,
        { problem: "NotLinkedToActivePurchase" },
        linked,
      ),
    ).toContain("active supplier invoice");
  });
});
