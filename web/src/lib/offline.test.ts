import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  forgetMe,
  isBenchDevice,
  rememberBench,
  rememberContainers,
  rememberMe,
  rememberPlaces,
  rememberPotSizes,
  rememberProduction,
  rememberedContainer,
  rememberedContainers,
  rememberedMe,
  rememberedPlaces,
  rememberedPotSizes,
  rememberedProduction,
} from "./offline";
import { recordWork, stopQueue, useQueue } from "./queue";
import type { Schemas } from "./types";
import { work } from "./work";

function memoryStore() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() {
      return values.size;
    },
  };
}

function quotaError() {
  const error = new Error("The quota has been exceeded.");
  error.name = "QuotaExceededError";
  return error;
}

const sampleContainer = (
  overrides: Partial<Schemas["ContainerResponse"]> = {},
): Schemas["ContainerResponse"] => ({
  id: "c-1",
  labelCode: "C000101",
  kind: "Tray",
  contents: [
    {
      batchId: "b-1",
      traceabilityCode: "2026-001",
      plantId: "p-1",
      commonName: "Lavender",
      variety: "Munstead",
      quantity: 25,
      source: "SeedLot",
      notCounted: false,
      rough: false,
      costMissing: false,
    },
  ],
  locationId: "loc-1",
  locationName: "Greenhouse 1, Bench 1",
  potSizeId: "pot-1",
  potSizeName: "9cm",
  stage: "Sown",
  stageSince: "2026-03-01T09:00:00Z",
  ...overrides,
});

const samplePlace = (
  overrides: Partial<Schemas["LocationResponse"]> = {},
): Schemas["LocationResponse"] => ({
  id: "loc-2",
  name: "Bench 2",
  kind: "Bench",
  parentId: "gh-1",
  archived: false,
  photoIds: [],
  path: "Greenhouse 1, Bench 2",
  labelCode: "P000002",
  lastUsedAt: null,
  ...overrides,
});

const samplePotSize = (
  index: number,
  overrides: Partial<Schemas["PotSizeResponse"]> = {},
): Schemas["PotSizeResponse"] => ({
  id: `pot-${index}`,
  name: `${index}cm`,
  archived: false,
  quantityInStock: 100,
  needsCount: false,
  estimated: false,
  photoIds: [],
  ...overrides,
});

const sampleProductionRow = (
  index: number,
  overrides: Partial<Schemas["ProductionRow"]> = {},
): Schemas["ProductionRow"] => ({
  containerId: `c-${index}`,
  labelCode: `C${String(index).padStart(6, "0")}`,
  batchId: `b-${index}`,
  traceabilityCode: `2026-${index}`,
  plantId: `p-${index}`,
  commonName: "Lavender",
  variety: "Munstead",
  botanicalName: "Lavandula angustifolia",
  quantity: 20,
  stage: "Germinated",
  stageSince: "2026-03-10T10:00:00Z",
  locationName: "Greenhouse 1, Bench 1",
  potSizeName: "9cm",
  supplierName: null,
  hasPhoto: false,
  locationId: "loc-1",
  notCounted: false,
  ...overrides,
});

describe("offline storage", () => {
  let store: ReturnType<typeof memoryStore>;

  beforeEach(() => {
    store = memoryStore();
    vi.stubGlobal("localStorage", store);
  });

  afterEach(() => {
    stopQueue();
    vi.unstubAllGlobals();
  });

  it("handles corrupted or wrong-shape JSON without throwing", () => {
    store.setItem("hortiplanner.me", "{bad json");
    store.setItem("hortiplanner.containers", "not-json");
    store.setItem("hortiplanner.places", '{"not":"an array"}');
    store.setItem("hortiplanner.potSizes", "null");
    store.setItem("hortiplanner.production", "123");

    expect(rememberedMe()).toBeNull();
    expect(rememberedContainers()).toEqual([]);
    expect(rememberedContainer("C000101")).toBeNull();
    expect(rememberedPlaces()).toEqual([]);
    expect(rememberedPotSizes()).toEqual([]);
    expect(rememberedProduction()).toEqual([]);

    store.setItem("hortiplanner.me", "42");
    expect(rememberedMe()).toBeNull();
  });

  it("swallows QuotaExceededError and storage failures safely", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw quotaError();
      },
      setItem: () => {
        throw quotaError();
      },
      removeItem: () => {
        throw quotaError();
      },
    });

    expect(() =>
      rememberMe({ id: "u-1", name: "Alex", isOwner: false }),
    ).not.toThrow();
    expect(() => forgetMe()).not.toThrow();
    expect(rememberedMe()).toBeNull();
    expect(isBenchDevice()).toBe(false);
    expect(() => rememberBench(true)).not.toThrow();
    expect(() => rememberContainers([sampleContainer()])).not.toThrow();
    expect(rememberedContainers()).toEqual([]);
    expect(rememberedContainer("C000101")).toBeNull();
    expect(() => rememberPlaces([samplePlace()])).not.toThrow();
    expect(rememberedPlaces()).toEqual([]);
    expect(() => rememberPotSizes([samplePotSize(9)])).not.toThrow();
    expect(rememberedPotSizes()).toEqual([]);
    expect(() => rememberProduction([sampleProductionRow(1)])).not.toThrow();
    expect(rememberedProduction()).toEqual([]);
  });

  it("round-trips remembered person and forgets on sign-out or bench mode", () => {
    const me = { id: "u-1", name: "Alex", isOwner: true };
    rememberMe(me);
    expect(rememberedMe()).toEqual(me);

    rememberBench(true);
    expect(rememberedMe()).toBeNull();

    rememberBench(false);
    expect(rememberedMe()).toEqual(me);

    forgetMe();
    expect(rememberedMe()).toBeNull();
  });

  it("round-trips pot sizes and caps large lists", () => {
    const sizes = [samplePotSize(7), samplePotSize(9), samplePotSize(11)];
    rememberPotSizes(sizes);
    expect(rememberedPotSizes()).toEqual(sizes);

    const huge = Array.from({ length: 260 }, (_, index) =>
      samplePotSize(index + 1),
    );
    rememberPotSizes(huge);
    expect(rememberedPotSizes()).toHaveLength(200);
    expect(rememberedPotSizes()[0].id).toBe("pot-1");
  });

  it("round-trips production rows and caps large lists", () => {
    const rows = [sampleProductionRow(1), sampleProductionRow(2)];
    rememberProduction(rows);
    expect(rememberedProduction()).toEqual(rows);

    const huge = Array.from({ length: 1650 }, (_, index) =>
      sampleProductionRow(index + 1),
    );
    rememberProduction(huge);
    expect(rememberedProduction()).toHaveLength(1500);
    expect(rememberedProduction()[0].containerId).toBe("c-1");
  });

  it("projects queued offline work onto remembered trays and reverts cleanly on undo", async () => {
    rememberContainers([sampleContainer()]);
    rememberPlaces([samplePlace()]);
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));

    const queue = useQueue("u-1", "Alex");
    const moved = await recordWork(work.move("c-1", { locationId: "loc-2" }));
    const lost = await recordWork(
      work.lose("c-1", { batchId: "b-1", quantity: 5, reason: "Pest" }),
    );
    expect(moved.kind).toBe("queued");
    expect(lost.kind).toBe("queued");

    const updated = rememberedContainer("c000101");
    expect(updated?.locationId).toBe("loc-2");
    expect(updated?.locationName).toBe("Greenhouse 1, Bench 2");
    expect(updated?.contents[0].quantity).toBe(20);
    expect(rememberedContainers()[0].contents[0].quantity).toBe(20);

    // Undoing removes the queued item and restores the cached server snapshot.
    if (lost.kind === "queued") {
      queue.remove(lost.eventId);
    }
    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(25);
    expect(rememberedContainer("C000101")?.locationId).toBe("loc-2");

    // Another person signed in on the same device doesn't see Alex's unsubmitted move.
    useQueue("u-2", "Sam");
    expect(rememberedContainer("C000101")?.locationId).toBe("loc-1");
  });
});
