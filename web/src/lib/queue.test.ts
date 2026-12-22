import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyPendingWork,
  flush,
  pendingForContainer,
  recordForCurrentPerson,
  recordWork,
  stopQueue,
  useQueue,
  waitingByOthers,
  WorkQueue,
} from "./queue";
import { sessionEnded } from "../api/client";
import type { Schemas } from "./types";
import { submit, work, type Outcome, type WorkRequest } from "./work";

function memoryStore() {
  const values = new Map<string, string>();

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

const request = (eventId: string): WorkRequest => ({
  url: "/api/thing",
  body: { eventId, occurredAt: "2026-11-08T10:00:00Z" },
});

const explain = () => "It went wrong";

describe("WorkQueue", () => {
  let store: ReturnType<typeof memoryStore>;
  let queue: WorkQueue;

  beforeEach(() => {
    store = memoryStore();
    queue = new WorkQueue(store, "Alex");
  });

  it("keeps work in the order it was recorded", () => {
    queue.add(request("a"));
    queue.add(request("b"));

    expect(queue.waiting).toBe(2);
    expect(queue.next?.request.body.eventId).toBe("a");
  });

  it("survives the app closing", () => {
    queue.add(request("a"));

    expect(new WorkQueue(store, "Alex").waiting).toBe(1);
  });

  it("keeps each person's work separate on a shared device", () => {
    queue.add(request("a"));

    expect(new WorkQueue(store, "Sam").waiting).toBe(0);
  });

  it("removes work, as an undo does", () => {
    queue.add(request("a"));

    queue.remove("a");

    expect(queue.has("a")).toBe(false);
  });

  it("keeps a description for showing later", () => {
    queue.add(request("a"));
    queue.describe("a", "Lost 3 Lavender");

    expect(queue.next?.description).toBe("Lost 3 Lavender");
  });

  describe("flush", () => {
    it("sends everything in order and empties the queue", async () => {
      queue.add(request("a"));
      queue.add(request("b"));
      const sent: string[] = [];

      await flush(
        queue,
        async (item) => {
          sent.push(item.body.eventId);
          return { kind: "stored", eventId: item.body.eventId };
        },
        explain,
      );

      expect(sent).toEqual(["a", "b"]);
      expect(queue.waiting).toBe(0);
    });

    it.each<Outcome>([{ kind: "unreachable" }, { kind: "signedOut" }])(
      "stops and keeps everything when the outcome is $kind",
      async (outcome) => {
        queue.add(request("a"));
        queue.add(request("b"));
        let attempts = 0;

        await flush(
          queue,
          async () => {
            attempts++;
            return outcome;
          },
          explain,
        );

        expect(attempts).toBe(1);
        expect(queue.waiting).toBe(2);
      },
    );

    it("sets aside work the server refuses and carries on with the rest", async () => {
      queue.add(request("a"));
      queue.describe("a", "Lost 99 Lavender");
      queue.add(request("b"));

      await flush(
        queue,
        async (item) =>
          item.body.eventId === "a"
            ? { kind: "refused", problem: "BelowZero" }
            : { kind: "stored", eventId: "b" },
        explain,
      );

      expect(queue.waiting).toBe(0);
      expect(queue.failed).toEqual([
        {
          eventId: "a",
          description: "Lost 99 Lavender",
          reason: "It went wrong",
          request: { ...request("a"), actor: "Alex" },
        },
      ]);
    });

    it("lets a person dismiss work that couldn't be saved", async () => {
      queue.add(request("a"));
      await flush(queue, async () => ({ kind: "rejected" }), explain);

      queue.dismiss("a");

      expect(queue.failed).toEqual([]);
    });

    it("puts work that couldn't be saved back in line to try again", async () => {
      queue.add(request("a"));
      await flush(queue, async () => ({ kind: "rejected" }), explain);

      queue.retry("a");

      expect(queue.failed).toEqual([]);
      expect(queue.next?.request).toEqual({ ...request("a"), actor: "Alex" });
    });

    it("serialises overlapping reconnect flushes into a plant health hold without duplicates", async () => {
      queue.add(request("held-move"));
      queue.describe("held-move", "Move C0001");
      queue.add(request("ok-loss"));
      queue.describe("ok-loss", "Lost 2 Sage");

      let releaseFirst!: () => void;
      const gate = new Promise<void>((resolve) => (releaseFirst = resolve));
      const sent: string[] = [];

      const send = async (item: WorkRequest): Promise<Outcome> => {
        sent.push(item.body.eventId);
        if (item.body.eventId === "held-move") {
          await gate;
          return { kind: "refused", problem: "PlantHealthHold" };
        }
        return { kind: "stored", eventId: item.body.eventId };
      };

      const first = flush(queue, send, (outcome) =>
        outcome.kind === "refused" && outcome.problem === "PlantHealthHold"
          ? "On plant health hold"
          : "Other",
      );
      const second = flush(queue, send, explain);
      releaseFirst();
      await Promise.all([first, second]);

      expect(sent).toEqual(["held-move", "ok-loss"]);
      expect(queue.waiting).toBe(0);
      expect(queue.failed).toHaveLength(1);
      expect(queue.failed[0]).toMatchObject({
        eventId: "held-move",
        reason: "On plant health hold",
      });

      // Retrying while still held keeps a single failed entry with no duplicate eventId.
      queue.retry("held-move");
      await flush(
        queue,
        async () => ({ kind: "refused", problem: "PlantHealthHold" }),
        () => "Still on plant health hold",
      );
      expect(queue.failed).toHaveLength(1);
      expect(queue.failed[0].reason).toBe("Still on plant health hold");
    });
  });

  it("takes over work kept under a person's old key", () => {
    const old = new WorkQueue(store, "Alex Reed");
    old.add(request("a"));

    queue.adopt("Alex Reed");

    expect(queue.waiting).toBe(1);
    expect(old.waiting).toBe(0);
  });

  it("finds work other people left waiting on the device", () => {
    const other = new WorkQueue(store, "kim");
    other.add(request("k"));
    store.setItem("hortiplanner.queueName.kim", "Kim Bower");
    const keys = [
      "hortiplanner.queue.kim",
      "hortiplanner.queue.Alex",
      "hortiplanner.queueName.kim",
    ];
    const listing = {
      getItem: store.getItem,
      key: (index: number) => keys[index] ?? null,
      length: keys.length,
    };

    expect(waitingByOthers("Alex", listing)).toEqual([
      { owner: "kim", name: "Kim Bower", count: 1 },
    ]);
  });

  it("opens even when what's stored is damaged", () => {
    store.setItem("hortiplanner.queue.Alex", "not json");
    expect(new WorkQueue(store, "Alex").waiting).toBe(0);
  });
});

describe("queue storage transitions", () => {
  it("keeps the waiting item if writing its refusal fails", () => {
    const store = memoryStore();
    const queue = new WorkQueue(store, "Alex");
    queue.add(request("a"));
    const item = queue.next!;
    const failing = new WorkQueue(
      {
        getItem: store.getItem,
        setItem: () => {
          throw new Error("full");
        },
      },
      "Alex",
    );
    expect(() => failing.fail(item, "refused")).toThrow("full");
    expect(queue.waiting).toBe(1);
    expect(queue.failed).toEqual([]);
  });

  it("keeps the failed item if putting it back in line fails", () => {
    const store = memoryStore();
    const queue = new WorkQueue(store, "Alex");
    queue.add(request("a"));
    queue.fail(queue.next!, "refused");
    const failing = new WorkQueue(
      {
        getItem: store.getItem,
        setItem: () => {
          throw new Error("full");
        },
      },
      "Alex",
    );
    expect(() => failing.retry("a")).toThrow("full");
    expect(queue.waiting).toBe(0);
    expect(queue.failed[0].eventId).toBe("a");
  });

  it("upgrades both old keys in one write", () => {
    const store = memoryStore();
    store.setItem(
      "hortiplanner.queue.Alex",
      JSON.stringify([{ request: request("a"), description: "a" }]),
    );
    store.setItem(
      "hortiplanner.failed.Alex",
      JSON.stringify([
        { eventId: "b", request: request("b"), description: "b", reason: "no" },
      ]),
    );
    const queue = new WorkQueue(store, "Alex");
    queue.retry("b");
    expect(queue.waiting).toBe(2);
    expect(queue.failed).toEqual([]);
    expect(new WorkQueue(store, "Alex").failed).toEqual([]);
  });

  it("stops before sending the next item when the person leaves", async () => {
    const queue = new WorkQueue(memoryStore(), "Alex");
    queue.add(request("a"));
    queue.add(request("b"));
    const sent: string[] = [];
    await flush(
      queue,
      async (item) => {
        sent.push(item.body.eventId);
        queue.stopped = true;
        return { kind: "stored", eventId: item.body.eventId };
      },
      explain,
    );
    expect(sent).toEqual(["a"]);
    expect(queue.next?.request.body.eventId).toBe("b");
  });
});

describe("originating queue", () => {
  afterEach(() => {
    stopQueue();
    vi.unstubAllGlobals();
  });

  it("stops a bulk action before sending any work as the next person", async () => {
    vi.stubGlobal("localStorage", memoryStore());
    const send = vi.fn(async () => ({
      ok: true,
      status: 201,
      json: async () => ({}),
    }));
    vi.stubGlobal("fetch", send);
    useQueue("Alex");
    const record = recordForCurrentPerson();

    expect(await record(request("a"))).toMatchObject({ kind: "stored" });
    useQueue("Kim");
    expect(await record(request("b"))).toEqual({ kind: "signedOut" });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("keeps a lost reply under the person who started the request", async () => {
    vi.stubGlobal("localStorage", memoryStore());
    let reject!: (reason: Error) => void;
    vi.stubGlobal(
      "fetch",
      () =>
        new Promise((_, failed) => {
          reject = failed;
        }),
    );
    const alex = useQueue("Alex");
    const pending = recordWork(request("a"));
    const kim = useQueue("Kim");
    reject(new Error("offline"));
    expect(await pending).toEqual({ kind: "queued", eventId: "a" });
    expect(alex.has("a")).toBe(true);
    expect(kim.waiting).toBe(0);
    expect(alex.stopped).toBe(true);
  });

  it("reports a failure to store offline work", async () => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("full");
      },
    });
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
    useQueue("Alex");
    expect(await recordWork(request("a"))).toEqual({ kind: "storageFailed" });
  });

  it("sends X-Expected-Actor and keeps queued work pending on actor_mismatch", async () => {
    const store = memoryStore();
    // Simulate a legacy entry with no explicit actor stored in localStorage.
    store.setItem(
      "hortiplanner.queue.alex-id",
      JSON.stringify({
        waiting: [{ request: request("legacy-1"), description: "Legacy work" }],
        failed: [],
      }),
    );
    vi.stubGlobal("localStorage", store);

    const events: string[] = [];
    vi.stubGlobal("window", {
      dispatchEvent: (event: Event) => {
        events.push(event.type);
        return true;
      },
    });

    const headersSeen: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
      const headers = init?.headers as Record<string, string>;
      headersSeen.push(headers["X-Expected-Actor"] ?? "");
      return {
        status: 409,
        ok: false,
        json: async () => ({ problem: "actor_mismatch" }),
      };
    });

    const queue = useQueue("alex-id");
    await flush(queue, submit, explain);

    expect(headersSeen).toEqual(["alex-id"]);
    expect(events).toEqual([sessionEnded]);
    expect(queue.waiting).toBe(1);
    expect(queue.failed).toEqual([]);
    expect(queue.next?.request.actor).toBe("alex-id");
  });

  it("treats an interrupted response body after 200 or 409 headers as unreachable so the same eventId retries", async () => {
    vi.stubGlobal("localStorage", memoryStore());
    vi.stubGlobal("fetch", async () => ({
      status: 200,
      ok: true,
      json: async () => {
        throw new Error("connection reset mid-body");
      },
    }));

    const alex = useQueue("alex-id");
    const first = request("evt-body-drop");
    expect(await recordWork(first)).toEqual({
      kind: "queued",
      eventId: "evt-body-drop",
    });
    expect(alex.next?.request.body.eventId).toBe("evt-body-drop");
    expect(alex.next?.request.actor).toBe("alex-id");

    vi.stubGlobal("fetch", async () => ({
      status: 409,
      ok: false,
      json: async () => {
        throw new Error("truncated conflict body");
      },
    }));
    expect(await submit(first, "alex-id")).toEqual({ kind: "unreachable" });
  });
});

describe("optimistic offline tray projection", () => {
  const baseContainer = (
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
        quantity: 40,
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

  const places: Schemas["LocationResponse"][] = [
    {
      id: "loc-2",
      name: "Bench 2",
      kind: "Bench",
      parentId: "gh-1",
      archived: false,
      photoIds: [],
      path: "Greenhouse 1, Bench 2",
      labelCode: "P000002",
      lastUsedAt: null,
    },
  ];

  afterEach(() => {
    stopQueue();
    vi.unstubAllGlobals();
  });

  it("filters pending requests to the requested container in order", () => {
    vi.stubGlobal("localStorage", memoryStore());
    const queue = useQueue("alex-id");
    queue.add(work.move("c-1", { locationId: "loc-2" }));
    queue.add(work.ready("c-2"));
    queue.add(
      work.lose("c-1", { batchId: "b-1", quantity: 3, reason: "Pest" }),
    );

    expect(pendingForContainer("c-1").map((item) => item.url)).toEqual([
      "/api/containers/c-1/move",
      "/api/containers/c-1/losses",
    ]);
    expect(pendingForContainer("c-2").map((item) => item.url)).toEqual([
      "/api/containers/c-2/ready",
    ]);

    stopQueue();
    expect(pendingForContainer("c-1")).toEqual([]);
  });

  it("applies move, count, lose, germinate, ready and transfer without mutating the cached snapshot", () => {
    const snapshot = baseContainer();
    const projected = applyPendingWork(
      snapshot,
      [
        work.move("c-1", { locationId: "loc-2" }, "2026-04-01T10:00:00Z"),
        work.germinated("c-1", "2026-04-02T10:00:00Z", {
          batchId: "b-1",
          counted: 36,
          rough: true,
        }),
        work.count(
          "c-1",
          { batchId: "b-1", counted: 34, rough: false },
          "2026-04-03T10:00:00Z",
        ),
        work.lose(
          "c-1",
          { batchId: "b-1", quantity: 4, reason: "Frost" },
          "2026-04-04T10:00:00Z",
        ),
        work.ready("c-1", "2026-04-05T10:00:00Z"),
        work.transfer(
          "c-1",
          {
            type: "PottedOn",
            batchId: "b-1",
            quantity: 10,
            containerKind: "PotGroup",
            potSizeId: "pot-2",
            locationId: "loc-2",
            leftRough: false,
            keepUncounted: false,
          },
          "2026-04-06T10:00:00Z",
        ),
      ],
      places,
    );

    expect(projected.locationId).toBe("loc-2");
    expect(projected.locationName).toBe("Greenhouse 1, Bench 2");
    expect(projected.stage).toBe("Ready");
    expect(projected.stageSince).toBe("2026-04-05T10:00:00Z");
    expect(projected.contents[0].quantity).toBe(20);
    expect(projected.contents[0].notCounted).toBe(false);
    expect(projected.contents[0].rough).toBe(false);

    // Original cached snapshot stays untouched so undo/refusal reverts cleanly.
    expect(snapshot.locationId).toBe("loc-1");
    expect(snapshot.stage).toBe("Sown");
    expect(snapshot.contents[0].quantity).toBe(40);
  });

  it("handles uncounted trays for all-lost and transfer leftInTray", () => {
    const uncounted = baseContainer({
      contents: [
        {
          ...baseContainer().contents[0],
          quantity: 0,
          notCounted: true,
        },
      ],
    });

    const afterSomeLost = applyPendingWork(uncounted, [
      work.lose("c-1", {
        batchId: "b-1",
        quantity: 0,
        reason: "DampingOff",
        all: false,
      }),
    ]);
    expect(afterSomeLost.contents[0].notCounted).toBe(true);

    const afterAllLost = applyPendingWork(uncounted, [
      work.lose("c-1", {
        batchId: "b-1",
        quantity: 0,
        reason: "FailedToGerminate",
        all: true,
      }),
    ]);
    expect(afterAllLost.contents[0].notCounted).toBe(false);
    expect(afterAllLost.contents[0].quantity).toBe(0);

    const afterTransfer = applyPendingWork(uncounted, [
      work.transfer("c-1", {
        type: "PrickedOut",
        batchId: "b-1",
        quantity: 24,
        containerKind: "Tray",
        potSizeId: null,
        locationId: null,
        leftInTray: 12,
        leftRough: true,
        keepUncounted: false,
      }),
    ]);
    expect(afterTransfer.contents[0].notCounted).toBe(false);
    expect(afterTransfer.contents[0].rough).toBe(true);
    expect(afterTransfer.contents[0].quantity).toBe(12);
  });
});
