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
  rememberedContainersAt,
  rememberedMe,
  rememberedPlaces,
  rememberedPotSizes,
  rememberedProduction,
} from "./offline";
import {
  flush,
  recordWork,
  stopQueue,
  uncertainForContainer,
  useQueue,
  waitingCountForContainer,
} from "./queue";
import type { Schemas } from "./types";
import { outcomeProblem, submit, work } from "./work";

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
      missingReceivedPassport: false,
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

  it("does not subtract an attempted loss twice after the cached tray was refreshed from the server", async () => {
    rememberContainers([sampleContainer()]); // 25 plants initially
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("fetch", () => Promise.reject(new Error("reply lost")));

    useQueue("u-1", "Alex");
    // Loss of 5 was attempted (server stored it -> 20 plants, reply lost -> still queued).
    const lost = await recordWork(
      work.lose("c-1", { batchId: "b-1", quantity: 5, reason: "Pest" }),
    );
    expect(lost.kind).toBe("queued");
    // Before the cache refreshes, offline view subtracts 5 -> 20.
    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(20);

    // Server snapshot refreshes with the already-stored loss reflected (quantity = 20).
    const refreshed = sampleContainer();
    refreshed.contents[0].quantity = 20;
    rememberContainers([refreshed]);

    // Must show 20, NOT subtract 5 a second time to 15.
    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(20);
    expect(rememberedContainers()[0].contents[0].quantity).toBe(20);

    // A brand-new offline loss recorded AFTER the refresh IS still applied on top (20 - 3 = 17).
    vi.stubGlobal("navigator", { onLine: false });
    await recordWork(
      work.lose("c-1", { batchId: "b-1", quantity: 3, reason: "Frost" }),
    );
    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(17);
  });

  it("avoids double-subtracting during an overlapping refresh and flags uncertain waiting work when the device cannot know (round 2 item 5)", async () => {
    // 1. Refresh was already on its way while a loss was sent and committed on the server.
    rememberContainers([sampleContainer()]); // 25 plants initially
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("fetch", () => Promise.reject(new Error("reply lost")));
    useQueue("u-1", "Alex");

    await recordWork(
      work.lose("c-1", { batchId: "b-1", quantity: 5, reason: "Pest" }),
    );
    // Refresh finishes AFTER the loss was attempted, holding the server's post-loss count (20).
    const overlappingRefresh = sampleContainer();
    overlappingRefresh.contents[0].quantity = 20;
    rememberContainers([overlappingRefresh]);

    // Must NOT subtract 5 twice (stays 20) and must report 1 uncertain waiting item so the tray warns the person.
    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(20);
    expect(uncertainForContainer("c-1", rememberedContainersAt())).toBe(1);
    expect(waitingCountForContainer("c-1")).toBe(1);

    // 2. A fresh loss attempted strictly AFTER the refresh finished IS known not to be in the snapshot (20 - 2 = 18)
    // and does not increase uncertainForContainer above the earlier uncertain item.
    await recordWork(
      work.lose("c-1", { batchId: "b-1", quantity: 2, reason: "Frost" }),
    );
    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(18);
    expect(uncertainForContainer("c-1", rememberedContainersAt())).toBe(1);
    expect(waitingCountForContainer("c-1")).toBe(2);
  });

  it("treats missing or failed containersAt and same-ms cross-tab stamps as uncertain without double-subtracting (round 3 item 5 / PROOF 7a, 7b, 10)", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-25T10:00:00.000Z"));
    try {
      // PROOF 7a: containers written without containersAt (older app or corrupt timestamp).
      const q = useQueue("u-1", "Alex");
      const loss = work.lose("c-1", {
        batchId: "b-1",
        quantity: 5,
        reason: "Pest",
      });
      q.add(loss, "Lost 5 Lavender");
      q.markAttempted(loss.body.eventId);
      const postLoss = sampleContainer();
      postLoss.contents[0].quantity = 20;
      store.setItem("hortiplanner.containers", JSON.stringify([postLoss]));

      expect(rememberedContainersAt()).toBeUndefined();
      expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(20);
      expect(uncertainForContainer("c-1", rememberedContainersAt())).toBe(1);

      // PROOF 7b: containers write succeeds while containersAt write throws -> stale timestamp removed -> uncertain.
      q.remove(loss.body.eventId);
      rememberContainers([sampleContainer()]); // 25 at T1
      const loss2 = work.lose("c-1", {
        batchId: "b-1",
        quantity: 5,
        reason: "Pest",
      });
      q.add(loss2, "Lost 5");
      q.markAttempted(loss2.body.eventId);

      const partialStore = {
        getItem: (k: string) => store.getItem(k),
        setItem: (k: string, v: string) => {
          if (k === "hortiplanner.containersAt") {
            throw quotaError();
          }
          store.setItem(k, v);
        },
        removeItem: (k: string) => store.removeItem(k),
        key: (i: number) => store.key(i),
        get length() {
          return store.length;
        },
      };
      vi.stubGlobal("localStorage", partialStore);
      rememberContainers([postLoss]);

      expect(rememberedContainersAt()).toBeUndefined();
      expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(20);
      expect(uncertainForContainer("c-1", rememberedContainersAt())).toBe(1);

      // PROOF 10: cross-tab nextStamp() in the exact same millisecond stays monotonic via shared storage.
      vi.stubGlobal("localStorage", store);
      vi.resetModules();
      const q1 = await import("./queue");
      q1.nextStamp();
      const tab1Queue = q1.useQueue("u-1", "Alex");
      tab1Queue.remove(loss2.body.eventId);
      const loss3 = work.lose("c-1", {
        batchId: "b-1",
        quantity: 5,
        reason: "Pest",
      });
      tab1Queue.add(loss3, "Lost 5");
      tab1Queue.markAttempted(loss3.body.eventId);

      vi.resetModules();
      const o2 = await import("./offline");
      const q2 = await import("./queue");
      q2.useQueue("u-1", "Alex");
      o2.rememberContainers([postLoss]);

      expect(o2.rememberedContainer("C000101")?.contents[0].quantity).toBe(20);
      expect(q2.uncertainForContainer("c-1", o2.rememberedContainersAt())).toBe(
        1,
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not double-subtract when markAttempted failed due to full storage (round 3 item 1 / PROOF 14)", async () => {
    let failQueueWrites = false;
    const capStore = {
      getItem: (k: string) => store.getItem(k),
      setItem: (k: string, v: string) => {
        if (failQueueWrites && k.startsWith("hortiplanner.queue.")) {
          throw quotaError();
        }
        store.setItem(k, v);
      },
      removeItem: (k: string) => store.removeItem(k),
      key: (i: number) => store.key(i),
      get length() {
        return store.length;
      },
    };
    vi.stubGlobal("localStorage", capStore);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("fetch", () => Promise.reject(new Error("reply lost")));

    const q = useQueue("u-1", "Alex");
    rememberContainers([sampleContainer()]); // 25
    const loss = work.lose("c-1", {
      batchId: "b-1",
      quantity: 5,
      reason: "Pest",
    });
    q.add(loss, "Lost 5");

    failQueueWrites = true;
    await flush(q, submit, outcomeProblem, async () => true);

    failQueueWrites = false;
    const postLoss = sampleContainer();
    postLoss.contents[0].quantity = 20;
    rememberContainers([postLoss]);

    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(20);
    expect(uncertainForContainer("c-1", rememberedContainersAt())).toBe(1);
  });

  it("updates cached tray count when queued work finishes sending so offline view does not revert (round 3 item 9 / PROOF 15)", async () => {
    const q = useQueue("u-1", "Alex");
    rememberContainers([sampleContainer()]); // 25
    const loss = work.lose("c-1", {
      batchId: "b-1",
      quantity: 5,
      reason: "Pest",
    });
    q.add(loss, "Lost 5");
    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(20);

    await flush(
      q,
      async () => ({ kind: "stored", eventId: loss.body.eventId }),
      outcomeProblem,
      async () => true,
    );
    expect(rememberedContainer("C000101")?.contents[0].quantity).toBe(20);
  });
});
