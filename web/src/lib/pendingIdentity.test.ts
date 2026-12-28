import { afterEach, describe, expect, it, vi } from "vitest";
import {
  alreadySavedBatchMessage,
  clearPendingEventId,
  confirmFromRecent,
  findRecentBatchByEvent,
  finishPendingRequest,
  peekPendingIdentity,
  preparePendingRequest,
  stableBatchKey,
  stableRepeatKey,
} from "./pendingIdentity";
import { repeatOf, work } from "./work";
import type { Schemas } from "./types";

function memoryStore() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

const batchDetails = () => ({
  plantId: "plant-1",
  quantity: 40,
  source: "SeedLot" as const,
  sourceReference: null,
  supplierId: null,
  parentBatchId: null,
  motherPlant: null,
  motherPlantId: null,
  originCountry: "GB",
  containerKind: "Tray" as const,
  locationId: "loc-1",
  potSizeId: null,
  purchaseLineId: null,
  costNothing: false,
  leaveSeedStockUnmeasured: false,
});

describe("pendingIdentity (item 3)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the first identity across 500, leaving mid-save and reload until a definite answer arrives", () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);

    const key = "repeat:evt-orig";
    const firstBase = work.startBatch(batchDetails(), "2026-12-25T09:00:00Z");

    // Persisted BEFORE submit: simulates reload or leaving Home mid-save before any response.
    const first = preparePendingRequest("alex-id", key, firstBase);
    expect(first.wasAttempted).toBe(false);

    // Reload / return to Home with a fresh WorkRequest (different eventId & occurredAt): reuses the first identity.
    const afterReloadBase = work.startBatch(
      batchDetails(),
      "2026-12-25T09:01:00Z",
    );
    expect(afterReloadBase.body.eventId).not.toBe(first.request.body.eventId);
    const second = preparePendingRequest("alex-id", key, afterReloadBase);
    expect(second.wasAttempted).toBe(true);
    expect(second.request.body.eventId).toBe(first.request.body.eventId);
    expect(second.request.body.occurredAt).toBe(first.request.body.occurredAt);

    // HTTP 500 (serverError) must NOT clear the identity.
    expect(
      finishPendingRequest("alex-id", key, { kind: "serverError" }, true),
    ).toBe(false);
    // Unreachable and signedOut must NOT clear it either.
    expect(
      finishPendingRequest("alex-id", key, { kind: "unreachable" }, true),
    ).toBe(false);
    expect(
      finishPendingRequest("alex-id", key, { kind: "signedOut" }, true),
    ).toBe(false);
    // 400 after a prior attempt must NOT clear it.
    expect(
      finishPendingRequest("alex-id", key, { kind: "rejected" }, true),
    ).toBe(false);
    // IdInUse must NOT clear it.
    expect(
      finishPendingRequest(
        "alex-id",
        key,
        { kind: "refused", problem: "IdInUse" },
        true,
      ),
    ).toBe(false);

    const third = preparePendingRequest(
      "alex-id",
      key,
      work.startBatch(batchDetails(), "2026-12-25T09:02:00Z"),
    );
    expect(third.request.body.eventId).toBe(first.request.body.eventId);

    // Once the server confirms stored, the identity IS cleared so a deliberate next repeat makes a new batch.
    expect(
      finishPendingRequest(
        "alex-id",
        key,
        { kind: "stored", eventId: third.request.body.eventId },
        true,
      ),
    ).toBe(true);

    const fresh = preparePendingRequest(
      "alex-id",
      key,
      work.startBatch(batchDetails(), "2026-12-25T09:03:00Z"),
    );
    expect(fresh.request.body.eventId).not.toBe(first.request.body.eventId);
  });

  it("clears on a definite refusal (other than IdInUse) or a first-attempt 400", () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);

    const key = "repeat:evt-refuse";
    const first = preparePendingRequest(
      "alex-id",
      key,
      work.startBatch(batchDetails()),
    );
    expect(
      finishPendingRequest(
        "alex-id",
        key,
        { kind: "refused", problem: "BeforeStart" },
        false,
      ),
    ).toBe(true);

    const second = preparePendingRequest(
      "alex-id",
      key,
      work.startBatch(batchDetails()),
    );
    expect(second.request.body.eventId).not.toBe(first.request.body.eventId);

    expect(
      finishPendingRequest("alex-id", key, { kind: "rejected" }, false),
    ).toBe(true);
    const third = preparePendingRequest(
      "alex-id",
      key,
      work.startBatch(batchDetails()),
    );
    expect(third.request.body.eventId).not.toBe(second.request.body.eventId);
  });

  it("computes the same stable key for identical StartBatch submissions across reloads", () => {
    const a = work.startBatch(batchDetails(), "2026-12-25T09:00:00Z");
    const b = work.startBatch(batchDetails(), "2026-12-25T09:05:00Z");
    expect(stableBatchKey(a, "2026-12-25")).toBe(
      stableBatchKey(b, "2026-12-25"),
    );

    const differentQty = work.startBatch(
      { ...batchDetails(), quantity: 20 },
      "2026-12-25T09:05:00Z",
    );
    expect(stableBatchKey(differentQty, "2026-12-25")).not.toBe(
      stableBatchKey(a, "2026-12-25"),
    );
  });

  it("isolates pending batch identities per person on a shared device", () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);

    const key = "repeat:evt-shared";
    const alexFirst = preparePendingRequest(
      "alex-id",
      key,
      work.startBatch(batchDetails()),
    );
    const samFirst = preparePendingRequest(
      "sam-id",
      key,
      work.startBatch(batchDetails()),
    );
    expect(samFirst.request.body.eventId).not.toBe(
      alexFirst.request.body.eventId,
    );
  });

  it("keys Do it again by batch details so pressing Do it again on the newly created copy or the original card reuses the same eventId until resolved (round 2 item 3)", () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);

    const makeSownAction = (id: string, labelCode: string) =>
      ({
        id,
        type: "Sown",
        occurredAt: "2026-12-25T10:00:00Z",
        containerId: `c-${id}`,
        labelCode,
        containerKind: "Tray",
        locationId: "loc-1",
        locationName: "Glasshouse 1, Bench 1",
        potSizeId: null,
        potSizeName: null,
        details: {},
        lines: [
          {
            batchId: `b-${id}`,
            plantId: "plant-1",
            commonName: "Thyme",
            variety: "Silver Posie",
            quantityChange: 23,
            source: "SeedLot",
            sourceReference: null,
            supplierId: null,
            motherPlant: null,
            motherPlantId: null,
            originCountry: "GB",
          },
        ],
        recordedBy: "Riley Brook",
        trays: 1,
        cellsPerTray: 40,
        cellsUsed: 23,
      }) as unknown as Schemas["RecentAction"];

    const originalCard = makeSownAction("orig-1", "C000010");
    const repeatFromOriginal = repeatOf(originalCard)!;
    const key1 = stableRepeatKey(repeatFromOriginal);
    const first = preparePendingRequest("riley-id", key1, repeatFromOriginal);

    // Server commits the repeat as a brand-new card (id = first.eventId) and returns 500;
    // after reload, Recent shows the new card at the top with a different action.id.
    const committedCopyCard = makeSownAction(
      first.request.body.eventId,
      "C000011",
    );
    const repeatFromNewCopy = repeatOf(committedCopyCard)!;
    const key2 = stableRepeatKey(repeatFromNewCopy);
    expect(key2).toBe(key1);

    // Pressing Do it again on the NEW copy card reuses the unresolved eventId.
    const retryFromNewCopy = preparePendingRequest(
      "riley-id",
      key2,
      repeatFromNewCopy,
    );
    expect(retryFromNewCopy.request.body.eventId).toBe(
      first.request.body.eventId,
    );

    // Once resolved, a deliberate repeat on either card starts a fresh eventId.
    expect(
      finishPendingRequest(
        "riley-id",
        key2,
        { kind: "stored", eventId: retryFromNewCopy.request.body.eventId },
        true,
      ),
    ).toBe(true);
    const deliberateNext = preparePendingRequest(
      "riley-id",
      key2,
      repeatOf(committedCopyCard)!,
    );
    expect(deliberateNext.request.body.eventId).not.toBe(
      first.request.body.eventId,
    );
  });

  it("confirms an already-saved batch from Recent so Home can show success instead of an error (round 2 item 3)", async () => {
    const found = await confirmFromRecent("evt-saved-500", async () => [
      {
        id: "evt-saved-500",
        labelCode: "C000042",
        lines: [{ batchId: "batch-42" }],
      },
    ]);
    expect(found).toEqual({
      kind: "stored",
      eventId: "evt-saved-500",
      labelCode: "C000042",
      batchId: "batch-42",
    });

    const missing = await confirmFromRecent("evt-not-saved", async () => [
      { id: "other-evt", labelCode: "C000041" },
    ]);
    expect(missing).toBeNull();
  });

  it("ignores stale in-memory repeat identity after 24h TTL expiry or after another tab clears storage (round 3 item 3 / PROOF 4a, 4b)", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-12-25T10:00:00Z"));
      const store = memoryStore();
      vi.stubGlobal("localStorage", store);

      const base1 = work.startBatch(batchDetails());
      const key = stableRepeatKey(base1);
      const day1 = preparePendingRequest("alex", key, base1, null);
      finishPendingRequest("alex", key, { kind: "serverError" }, false);
      const inMemoryTab1 = day1.request;

      // PROOF 4a: 25 hours later, same tab passes stale inMemory -> must start a NEW batch.
      vi.setSystemTime(new Date("2026-12-26T11:00:00Z"));
      const day2 = preparePendingRequest(
        "alex",
        key,
        work.startBatch(batchDetails()),
        inMemoryTab1,
      );
      expect(day2.request.body.eventId).not.toBe(day1.request.body.eventId);

      // PROOF 4b: Tab 2 resolves and clears storage -> Tab 1's stale inMemory must start a NEW batch.
      const tab1First = preparePendingRequest(
        "alex",
        key,
        work.startBatch(batchDetails()),
        null,
      );
      finishPendingRequest("alex", key, { kind: "serverError" }, false);
      const tab1Memory = tab1First.request;

      const tab2 = preparePendingRequest(
        "alex",
        key,
        work.startBatch(batchDetails()),
        null,
      );
      expect(tab2.request.body.eventId).toBe(tab1First.request.body.eventId);
      finishPendingRequest(
        "alex",
        key,
        { kind: "stored", eventId: tab2.request.body.eventId },
        true,
      );

      const tab1Second = preparePendingRequest(
        "alex",
        key,
        work.startBatch(batchDetails()),
        tab1Memory,
      );
      expect(tab1Second.request.body.eventId).not.toBe(
        tab1First.request.body.eventId,
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not renew the 24h TTL on retry, and uses in-memory fallback only when storage cannot be written (round 3 item 3 / PROOF 13)", () => {
    vi.useFakeTimers();
    try {
      const store = memoryStore();
      vi.stubGlobal("localStorage", store);

      const base = work.startBatch(batchDetails());
      const key = stableRepeatKey(base);

      vi.setSystemTime(new Date("2026-12-25T10:00:00Z"));
      const day1 = preparePendingRequest("alex", key, base, null);
      finishPendingRequest("alex", key, { kind: "serverError" }, false);

      // Retry 20 hours later reuses day1 without renewing savedAt.
      vi.setSystemTime(new Date("2026-12-26T06:00:00Z"));
      const retry = preparePendingRequest(
        "alex",
        key,
        work.startBatch(batchDetails()),
        null,
      );
      finishPendingRequest("alex", key, { kind: "serverError" }, true);
      expect(retry.request.body.eventId).toBe(day1.request.body.eventId);

      // 36 hours after original save, identity has expired -> new batch.
      vi.setSystemTime(new Date("2026-12-26T22:00:00Z"));
      const nextDay = preparePendingRequest(
        "alex",
        key,
        work.startBatch(batchDetails()),
        null,
      );
      expect(nextDay.request.body.eventId).not.toBe(day1.request.body.eventId);

      // When storage cannot be written, in-memory fallback IS used until cleared or expired.
      vi.stubGlobal("localStorage", {
        getItem: () => null,
        setItem: () => {
          throw new DOMException("QuotaExceededError", "QuotaExceededError");
        },
        removeItem: () => {},
      });
      const full1 = preparePendingRequest("alex", "repeat:full", base, null);
      const full2 = preparePendingRequest(
        "alex",
        "repeat:full",
        work.startBatch(batchDetails()),
        full1.request,
      );
      expect(full2.request.body.eventId).toBe(full1.request.body.eventId);
      clearPendingEventId("alex", full1.request.body.eventId);
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps draft eventId when StartBatch is edited, clears every key holding that eventId on resolution, and formats already-saved notice (round 3 item 2 / PROOF 5)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);

    const base40 = work.startBatch(batchDetails());
    const key40 = stableBatchKey(base40, "2026-12-25");
    const first = preparePendingRequest("alex", key40, base40, null, {
      keepDraft: true,
    });
    finishPendingRequest("alex", key40, { kind: "serverError" }, false);

    // User edits quantity from 40 to 50 on the same StartBatch screen -> keeps the SAME eventId.
    const base50 = work.startBatch({ ...batchDetails(), quantity: 50 });
    const key50 = stableBatchKey(base50, "2026-12-25");
    expect(key50).not.toBe(key40);
    const edited = preparePendingRequest("alex", key50, base50, first.request, {
      keepDraft: true,
    });
    expect(edited.request.body.eventId).toBe(first.request.body.eventId);

    // Server says IdInUse -> look up the saved first version from Recent.
    const lookup = await findRecentBatchByEvent(
      edited.request.body.eventId,
      async () => [
        {
          id: edited.request.body.eventId,
          labelCode: "C000099",
          containerId: "c-99",
          lines: [{ batchId: "b-99", quantityChange: 40 }],
        },
      ],
    );
    expect(lookup).toEqual({
      status: "found",
      batch: {
        eventId: edited.request.body.eventId,
        labelCode: "C000099",
        batchId: "b-99",
        containerId: "c-99",
        quantity: 40,
      },
    });
    if (lookup.status === "found") {
      expect(alreadySavedBatchMessage(lookup.batch)).toBe(
        "This batch was already saved with 40 plants, before you changed it. Open it to make the change.",
      );
    }

    // Clearing the resolved eventId removes BOTH key40 and key50, so a later separate batch of 40 gets a fresh eventId.
    clearPendingEventId("alex", edited.request.body.eventId);
    expect(peekPendingIdentity("alex", key40)).toBeNull();
    expect(peekPendingIdentity("alex", key50)).toBeNull();

    const laterSeparate40 = preparePendingRequest(
      "alex",
      key40,
      work.startBatch(batchDetails()),
      null,
      { keepDraft: true },
    );
    expect(laterSeparate40.request.body.eventId).not.toBe(
      first.request.body.eventId,
    );
  });
});
