import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  activeOwner,
  applyPendingWork,
  flush,
  onQueueChange,
  pendingForContainer,
  recordForCurrentPerson,
  recordWork,
  stopQueue,
  uncertainFailedForContainer,
  uncertainForContainer,
  undoWork,
  useQueue,
  waitingByOthers,
  waitingCountForContainer,
  WorkQueue,
} from "./queue";
import { sessionEnded } from "../api/client";
import type { Schemas } from "./types";
import {
  outcomeProblem,
  submit,
  work,
  type Outcome,
  type WorkRequest,
} from "./work";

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

    it("stores the earlier-count message when queued work is refused with BelowZeroBeforeCount", async () => {
      const { outcomeProblem } = await import("./work");
      queue.add(request("late"));
      queue.describe("late", "Lost 30 Lavender");

      await flush(
        queue,
        async () => ({ kind: "refused", problem: "BelowZeroBeforeCount" }),
        outcomeProblem,
      );

      expect(queue.waiting).toBe(0);
      expect(queue.failed).toHaveLength(1);
      expect(queue.failed[0].reason).toContain("earlier time");
      expect(queue.failed[0].reason).toContain("stock count");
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

  it("reports a failure to store offline work when certainly not sent", async () => {
    vi.stubGlobal("navigator", { onLine: false });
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

  it("keeps work in the queue when the session ends mid-save (SW-08)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    const events: string[] = [];
    vi.stubGlobal("window", {
      dispatchEvent: (event: Event) => {
        events.push(event.type);
        return true;
      },
    });
    vi.stubGlobal("fetch", async () => ({
      status: 401,
      ok: false,
    }));

    const alex = useQueue("alex-id", "Alex Green");
    const outcome = await recordWork(request("evt-expired"));

    expect(outcome).toEqual({ kind: "signedOut" });
    expect(events).toEqual([sessionEnded]);
    expect(alex.has("evt-expired")).toBe(true);
    expect(alex.waiting).toBe(1);
  });

  it("queues an undo behind an in-flight waiting item instead of dropping it locally (SW-03)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    const alex = useQueue("alex-id", "Alex Green");
    alex.add(request("loss-1"));

    let releaseLoss!: () => void;
    const lossStarted = new Promise<void>((resolve) => {
      vi.stubGlobal("fetch", async (url: string) => {
        if (url === "/api/thing") {
          resolve();
          await new Promise<void>((go) => (releaseLoss = go));
          return {
            ok: true,
            status: 201,
            json: async () => ({ eventId: "loss-1" }),
          };
        }
        if (url === "/api/events/loss-1/correct") {
          return {
            ok: true,
            status: 201,
            json: async () => ({ eventId: "undo-1" }),
          };
        }
        throw new Error(`Unexpected url ${url}`);
      });
    });

    const sending = flush(alex, submit, explain);
    await lossStarted;
    expect(alex.isSending("loss-1")).toBe(true);

    const undoPromise = undoWork("loss-1");
    // While loss-1 is still in flight, neither loss-1 nor its undo is dropped.
    expect(alex.has("loss-1")).toBe(true);
    expect(alex.waiting).toBe(2);

    releaseLoss();
    await sending;
    const undoOutcome = await undoPromise;

    expect(undoOutcome.kind).toBe("stored");
    expect(alex.waiting).toBe(0);
    expect(alex.failed).toEqual([]);
  });

  it("removes an unsent queued item directly on undo without sending a server correction (SW-03)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    const send = vi.fn();
    vi.stubGlobal("fetch", send);
    const alex = useQueue("alex-id", "Alex Green");
    alex.add(request("loss-unsent"));

    const outcome = await undoWork("loss-unsent");

    expect(outcome).toEqual({ kind: "stored", eventId: "loss-unsent" });
    expect(alex.has("loss-unsent")).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it("drops a queued undo cleanly when the in-flight original item is refused by the server (SW-03)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    const alex = useQueue("alex-id", "Alex Green");
    alex.add(request("loss-refused"));

    const calls: string[] = [];
    let releaseLoss!: () => void;
    const lossStarted = new Promise<void>((resolve) => {
      vi.stubGlobal("fetch", async (url: string) => {
        calls.push(url);
        if (url === "/api/thing") {
          resolve();
          await new Promise<void>((go) => (releaseLoss = go));
          return {
            ok: false,
            status: 409,
            json: async () => ({ problem: "BelowZero" }),
          };
        }
        return { ok: false, status: 404, json: async () => ({}) };
      });
    });

    const sending = flush(alex, submit, explain);
    await lossStarted;

    const undoPromise = undoWork("loss-refused");
    releaseLoss();
    await sending;
    const undoOutcome = await undoPromise;

    expect(undoOutcome.kind).toBe("stored");
    expect(calls).toEqual(["/api/thing"]);
    expect(alex.waiting).toBe(0);
    expect(alex.failed).toEqual([]);
  });

  it("writes work to storage before sending so closing mid-save keeps it (SW-01)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);

    let release!: () => void;
    let queueWhenFetchStarted = 0;
    const alex = useQueue("alex-id", "Alex Green");

    // Flushing an empty queue first (as Home does on mount) must not block later saves.
    await flush(alex, submit, explain);

    vi.stubGlobal("fetch", async () => {
      queueWhenFetchStarted = new WorkQueue(store, "alex-id").waiting;
      await new Promise<void>((resolve) => (release = resolve));
      return { ok: true, status: 201, json: async () => ({}) };
    });

    const pending = recordWork(request("save-first"), "Lost 1 Rosemary");
    expect(new WorkQueue(store, "alex-id").has("save-first")).toBe(true);
    expect(new WorkQueue(store, "alex-id").next?.description).toBe(
      "Lost 1 Rosemary",
    );
    expect(queueWhenFetchStarted).toBe(1);

    release();
    expect(await pending).toEqual({ kind: "stored", eventId: "save-first" });
    expect(alex.waiting).toBe(0);
  });

  it("sends waiting work before new work instead of letting new work overtake it (SW-11)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    const alex = useQueue("alex-id", "Alex Green");
    alex.add(request("count-85"), "Counted 85 Lavender");

    const order: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { eventId: string };
      order.push(body.eventId);
      return { ok: true, status: 201, json: async () => ({}) };
    });

    const outcome = await recordWork(request("loss-51"), "Lost 51 Lavender");

    expect(outcome).toEqual({ kind: "stored", eventId: "loss-51" });
    expect(order).toEqual(["count-85", "loss-51"]);
    expect(alex.waiting).toBe(0);
  });

  it("counts a freshly started save in the banner only after a brief delay, and immediately after reload (SW-01)", async () => {
    vi.useFakeTimers();
    try {
      const store = memoryStore();
      vi.stubGlobal("localStorage", store);
      let release!: () => void;
      vi.stubGlobal(
        "fetch",
        () =>
          new Promise((resolve) => {
            release = () =>
              resolve({ ok: true, status: 201, json: async () => ({}) });
          }),
      );

      const alex = useQueue("alex-id", "Alex Green");
      const pending = recordWork(request("slow-save"), "Lost 1 Rosemary");

      // Stored right away, not yet shown in the waiting banner so fast saves don't flash.
      expect(alex.waiting).toBe(1);
      expect(alex.visibleWaiting).toBe(0);

      await vi.advanceTimersByTimeAsync(1600);
      expect(alex.visibleWaiting).toBe(1);

      // A freshly opened copy of the app sees it in the banner immediately.
      expect(new WorkQueue(store, "alex-id").visibleWaiting).toBe(1);

      release();
      await pending;
      expect(alex.visibleWaiting).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("queues a server undo even after reload when an earlier save timed out and may have arrived (SW-02, SW-03)", async () => {
    vi.useFakeTimers();
    try {
      const store = memoryStore();
      vi.stubGlobal("localStorage", store);
      vi.stubGlobal(
        "fetch",
        (_url: string, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () =>
              reject(new DOMException("Aborted", "AbortError")),
            );
          }),
      );

      useQueue("alex-id", "Alex Green");
      const pending = recordWork(request("timed-out-loss"), "Lost 1 Rosemary");
      await vi.advanceTimersByTimeAsync(11_000);
      expect(await pending).toEqual({
        kind: "queued",
        eventId: "timed-out-loss",
      });

      // Reopen app (fresh queue instance reading from localStorage).
      const reopened = useQueue("alex-id", "Alex Green");
      expect(reopened.mayHaveReachedServer("timed-out-loss")).toBe(true);

      const calls: string[] = [];
      vi.stubGlobal("fetch", async (url: string) => {
        calls.push(url);
        return { ok: true, status: 200, json: async () => ({}) };
      });

      const undoOutcome = await undoWork("timed-out-loss");
      expect(undoOutcome.kind).toBe("stored");
      expect(calls).toEqual([
        "/api/thing",
        "/api/events/timed-out-loss/correct",
      ]);
      expect(reopened.waiting).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("lets unrelated trays send past a repeated 500, keeps same-tray work behind it, and sets it aside after 3 tries (SW-13)", async () => {
    const store = memoryStore();
    const q = new WorkQueue(store, "alex-id");
    q.add(
      work.lose("c-bad", { batchId: "b1", quantity: 1, reason: "Pest" }),
      "Lost 1 Rosemary (c-bad)",
    );
    const badId = q.next!.request.body.eventId;
    q.add(work.move("c-bad", { locationId: "loc-2" }), "Moved c-bad");
    q.add(
      work.lose("c-good", { batchId: "b2", quantity: 1, reason: "Pest" }),
      "Lost 1 Lavender (c-good)",
    );

    const attempted: string[] = [];
    const send = async (item: WorkRequest): Promise<Outcome> => {
      attempted.push(item.url);
      if (item.url === "/api/containers/c-bad/losses") {
        return { kind: "serverError" };
      }
      return { kind: "stored", eventId: item.body.eventId };
    };

    // Pass 1: c-bad loss gets 500 (1/3), c-bad move waits behind it, c-good goes straight through!
    await flush(q, send, () => "Hortiplanner ran into a problem saving this.");
    expect(attempted).toEqual([
      "/api/containers/c-bad/losses",
      "/api/containers/c-good/losses",
    ]);
    expect(q.waiting).toBe(2);
    expect(q.failed).toEqual([]);

    // Pass 2: c-bad loss gets 500 (2/3), c-bad move still waits.
    await flush(q, send, () => "Hortiplanner ran into a problem saving this.");
    expect(q.waiting).toBe(2);
    expect(q.failed).toEqual([]);

    // Pass 3: c-bad loss gets 500 (3/3) and is set aside as failed with Try again; c-bad move waits behind it.
    await flush(q, send, () => "Hortiplanner ran into a problem saving this.");
    expect(q.waiting).toBe(1);
    expect(q.failed).toHaveLength(1);
    expect(q.failed[0]).toMatchObject({
      eventId: badId,
      reason: "Hortiplanner ran into a problem saving this.",
    });
    expect(q.failed[0].request).toBeDefined();

    // Retrying puts c-bad loss back ahead of c-bad move so order on the tray is preserved.
    q.retry(badId);
    expect(q.next?.request.body.eventId).toBe(badId);

    // If the user dismisses the failed item instead, c-bad move is unblocked and sends.
    await flush(q, send, () => "err");
    await flush(q, send, () => "err");
    await flush(q, send, () => "err");
    q.dismiss(badId);
    await flush(q, send, () => "err");
    expect(q.waiting).toBe(0);
    expect(attempted.at(-1)).toBe("/api/containers/c-bad/move");
  });

  it("keeps 502/503/504 stopping the whole queue without setting items aside (SW-13)", async () => {
    const q = new WorkQueue(memoryStore(), "alex-id");
    q.add(work.lose("c1", { batchId: "b1", quantity: 1, reason: "Pest" }));
    q.add(work.lose("c2", { batchId: "b2", quantity: 1, reason: "Pest" }));
    let calls = 0;
    for (let i = 0; i < 4; i++) {
      await flush(
        q,
        async () => {
          calls++;
          return { kind: "unreachable" };
        },
        explain,
      );
    }
    expect(calls).toBe(4);
    expect(q.waiting).toBe(2);
    expect(q.failed).toEqual([]);
  });

  it("queues a server undo when the app is closed mid-save and reopened (SW-01, SW-03)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    let abortClosedTab!: (error: Error) => void;
    vi.stubGlobal(
      "fetch",
      () =>
        new Promise((_resolve, reject) => {
          abortClosedTab = reject;
        }),
    );

    useQueue("alex-id", "Alex Green");
    const abandoned = recordWork(
      request("closed-mid-save"),
      "Lost 1 Rosemary (Pest).",
    );

    // App closes while POST is still in flight (browser aborts the fetch and releases its Web Lock) and reopens cleanly.
    const reopened = useQueue("alex-id", "Alex Green");
    abortClosedTab(new Error("tab closed"));
    await abandoned;
    expect(reopened.waiting).toBe(1);
    expect(reopened.mayHaveReachedServer("closed-mid-save")).toBe(true);

    const calls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      calls.push(url);
      return { ok: true, status: 200, json: async () => ({}) };
    });

    const outcome = await undoWork("closed-mid-save");
    expect(outcome.kind).toBe("stored");
    expect(calls).toEqual([
      "/api/thing",
      "/api/events/closed-mid-save/correct",
    ]);
    expect(reopened.waiting).toBe(0);
  });

  it("queues a server undo even after a fast (<500ms) connection drop, but removes locally when navigator.onLine is false", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());

    // Fast drop while online (server may have committed in 20ms before TCP dropped):
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("fetch", () =>
      Promise.reject(new TypeError("Failed to fetch")),
    );

    const alex = useQueue("alex-id", "Alex Green");
    const first = await recordWork(request("fast-drop"), "Lost 1 Rosemary.");
    expect(first).toEqual({ kind: "queued", eventId: "fast-drop" });
    expect(alex.mayHaveReachedServer("fast-drop")).toBe(true);

    const calls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      calls.push(url);
      return { ok: true, status: 200, json: async () => ({}) };
    });

    const undoFirst = await undoWork("fast-drop");
    expect(undoFirst.kind).toBe("stored");
    expect(calls).toEqual(["/api/thing", "/api/events/fast-drop/correct"]);

    // True offline (navigator.onLine === false): fetch never leaves the phone, so Undo removes locally.
    let offlineFetches = 0;
    vi.stubGlobal("navigator", { onLine: false });
    vi.stubGlobal("fetch", () => {
      offlineFetches += 1;
      return Promise.reject(new TypeError("offline"));
    });

    const second = await recordWork(request("never-left"), "Lost 1 Lavender.");
    expect(second).toEqual({ kind: "queued", eventId: "never-left" });
    expect(offlineFetches).toBe(0);
    expect(alex.mayHaveReachedServer("never-left")).toBe(false);

    const undoSecond = await undoWork("never-left");
    expect(undoSecond).toEqual({ kind: "stored", eventId: "never-left" });
    expect(alex.waiting).toBe(0);
    expect(offlineFetches).toBe(0);
  });

  it("moves a 409 or 400 refusal into failed work when the caller has left the screen mid-save", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });

    let release!: (response: {
      ok: boolean;
      status: number;
      json: () => Promise<unknown>;
    }) => void;
    vi.stubGlobal(
      "fetch",
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    );

    const alex = useQueue("alex-id", "Alex Green");
    let stillOpen = true;
    const pending = recordWork(
      request("left-409"),
      "Lost 50 Lavender 'Hidcote' (Pest).",
      { canShowRefusal: () => stillOpen },
    );

    // Caller leaves the screen mid-save before the server refuses 409.
    stillOpen = false;
    release({
      ok: false,
      status: 409,
      json: async () => ({ problem: "BelowZero" }),
    });
    const outcome = await pending;
    expect(outcome).toEqual({ kind: "refused", problem: "BelowZero" });
    expect(alex.waiting).toBe(0);
    expect(alex.failed).toHaveLength(1);
    expect(alex.failed[0]).toMatchObject({
      eventId: "left-409",
      description: "Lost 50 Lavender 'Hidcote' (Pest).",
      reason:
        "There aren't that many here. Check the number, or count the stock.",
    });

    // Same for HTTP 400 (rejected):
    const pending400 = recordWork(
      request("left-400"),
      "Moved C000001 to Bench B.",
      { canShowRefusal: () => false },
    );
    release({ ok: false, status: 400, json: async () => ({}) });
    const outcome400 = await pending400;
    expect(outcome400).toEqual({ kind: "rejected" });
    expect(alex.failed).toHaveLength(2);
    expect(alex.failed[1]).toMatchObject({
      eventId: "left-400",
      description: "Moved C000001 to Bench B.",
    });

    // When the screen IS still open, it shows the refusal inline instead of duplicating it in failed.
    const pendingInline = recordWork(
      request("inline-409"),
      "Lost 50 Lavender 'Hidcote' (Pest).",
      { canShowRefusal: () => true },
    );
    release({
      ok: false,
      status: 409,
      json: async () => ({ problem: "BelowZero" }),
    });
    expect(await pendingInline).toEqual({
      kind: "refused",
      problem: "BelowZero",
    });
    expect(alex.failed).toHaveLength(2);
  });

  it("never discards an item that may have reached the server or calls its queued undo stored on 500, IdInUse or 400 after an attempt", async () => {
    const store = memoryStore();
    const queue = new WorkQueue(store, "alex-id");

    // 1. Repeated 500 with an undo queued behind it: set aside with undo still waiting.
    const loss500: WorkRequest = {
      url: "/api/containers/tray-a/losses",
      body: { eventId: "loss-500", occurredAt: "2026-04-01T10:00:00Z" },
    };
    const undo500: WorkRequest = {
      url: "/api/events/loss-500/correct",
      body: { eventId: "undo-500", occurredAt: "2026-04-01T10:01:00Z" },
      containerId: "tray-a",
    };
    queue.add(loss500, "Lost 2 Rosemary");
    queue.add(undo500, "Undo: Lost 2 Rosemary");

    const sent: string[] = [];
    const send500 = async (req: WorkRequest): Promise<Outcome> => {
      sent.push(req.body.eventId);
      return { kind: "serverError" };
    };
    await flush(queue, send500, () => "Server error");
    await flush(queue, send500, () => "Server error");
    await flush(queue, send500, () => "Server error");

    expect(sent).toEqual(["loss-500", "loss-500", "loss-500"]);
    expect(queue.failed.map((f) => f.eventId)).toContain("loss-500");
    expect(queue.has("undo-500")).toBe(true);

    // 2. IdInUse with an undo queued behind it: never drop either or claim undo stored.
    const queueId = new WorkQueue(memoryStore(), "alex-id");
    const lossIdInUse: WorkRequest = {
      url: "/api/containers/tray-b/losses",
      body: { eventId: "loss-idinuse", occurredAt: "2026-04-01T10:00:00Z" },
    };
    const undoIdInUse: WorkRequest = {
      url: "/api/events/loss-idinuse/correct",
      body: { eventId: "undo-idinuse", occurredAt: "2026-04-01T10:01:00Z" },
      containerId: "tray-b",
    };
    queueId.add(lossIdInUse, "Lost 2 Lavender");
    queueId.add(undoIdInUse, "Undo: Lost 2 Lavender");
    await flush(
      queueId,
      async (req) =>
        req.body.eventId === "loss-idinuse"
          ? { kind: "refused", problem: "IdInUse" }
          : { kind: "stored", eventId: req.body.eventId },
      () => "IdInUse",
    );
    expect(queueId.failed.map((f) => f.eventId)).toContain("loss-idinuse");
    expect(queueId.has("undo-idinuse")).toBe(true);

    // 3. HTTP 400 on an item that was already attempted before: never discard its queued undo.
    const queue400 = new WorkQueue(memoryStore(), "alex-id");
    const loss400: WorkRequest = {
      url: "/api/containers/tray-c/losses",
      body: { eventId: "loss-400", occurredAt: "2026-04-01T10:00:00Z" },
    };
    const undo400: WorkRequest = {
      url: "/api/events/loss-400/correct",
      body: { eventId: "undo-400", occurredAt: "2026-04-01T10:01:00Z" },
      containerId: "tray-c",
    };
    queue400.add(loss400, "Lost 2 Sage");
    queue400.markAttempted("loss-400");
    queue400.add(undo400, "Undo: Lost 2 Sage");
    await flush(
      queue400,
      async (req) =>
        req.body.eventId === "loss-400"
          ? { kind: "rejected" }
          : { kind: "stored", eventId: req.body.eventId },
      () => "Rejected",
    );
    expect(queue400.failed.map((f) => f.eventId)).toContain("loss-400");
    expect(queue400.has("undo-400")).toBe(true);
  });

  it("does not set items aside during a full 500 outage, while still setting a single failing item aside", async () => {
    const outageQueue = new WorkQueue(memoryStore(), "alex-id");
    outageQueue.add(
      {
        url: "/api/containers/tray-1/losses",
        body: { eventId: "out-1", occurredAt: "2026-04-01T10:00:00Z" },
      },
      "Lost 1 on tray 1",
    );
    outageQueue.add(
      {
        url: "/api/containers/tray-2/move",
        body: { eventId: "out-2", occurredAt: "2026-04-01T10:01:00Z" },
      },
      "Move tray 2",
    );

    const all500 = async (): Promise<Outcome> => ({ kind: "serverError" });
    for (let pass = 0; pass < 5; pass += 1) {
      await flush(outageQueue, all500, () => "Server error");
    }
    expect(outageQueue.failed).toHaveLength(0);
    expect(outageQueue.waiting).toBe(2);

    // Single failing item on its own IS set aside after 3 tries when healthy / no outage.
    const singleQueue = new WorkQueue(memoryStore(), "alex-id");
    singleQueue.add(
      {
        url: "/api/containers/tray-1/losses",
        body: { eventId: "single-500", occurredAt: "2026-04-01T10:00:00Z" },
      },
      "Poison loss",
    );
    await flush(singleQueue, all500, () => "Server error");
    await flush(singleQueue, all500, () => "Server error");
    expect(singleQueue.failed).toHaveLength(0);
    await flush(singleQueue, all500, () => "Server error");
    expect(singleQueue.failed.map((f) => f.eventId)).toEqual(["single-500"]);

    // Even a single waiting item is NOT set aside when the health probe reports an outage.
    const singleOutage = new WorkQueue(memoryStore(), "alex-id");
    singleOutage.add(
      {
        url: "/api/containers/tray-1/losses",
        body: { eventId: "single-out", occurredAt: "2026-04-01T10:00:00Z" },
      },
      "Loss during outage",
    );
    const unhealthy = async () => false;
    for (let pass = 0; pass < 4; pass += 1) {
      await flush(singleOutage, all500, () => "Server error", unhealthy);
    }
    expect(singleOutage.failed).toHaveLength(0);
    expect(singleOutage.waiting).toBe(1);
  });

  it("keeps later work on the same tray behind a failing undo and puts a retried undo back ahead of it", async () => {
    const queue = new WorkQueue(memoryStore(), "alex-id");
    const undo = work.undo("old-loss", "tray-1");
    const laterSameTray: WorkRequest = {
      url: "/api/containers/tray-1/move",
      body: { eventId: "move-tray-1", occurredAt: "2026-04-01T10:01:00Z" },
    };
    const otherTray: WorkRequest = {
      url: "/api/containers/tray-2/move",
      body: { eventId: "move-tray-2", occurredAt: "2026-04-01T10:02:00Z" },
    };
    queue.add(undo, "Undo loss on tray 1");
    queue.add(laterSameTray, "Move tray 1");
    queue.add(otherTray, "Move tray 2");

    const sent: string[] = [];
    const send = async (req: WorkRequest): Promise<Outcome> => {
      sent.push(req.body.eventId);
      if (req.body.eventId === undo.body.eventId) {
        return { kind: "serverError" };
      }
      return { kind: "stored", eventId: req.body.eventId };
    };

    await flush(queue, send, () => "Server error");
    await flush(queue, send, () => "Server error");
    await flush(queue, send, () => "Server error");

    // tray-2 succeeded, tray-1 move never overtook the failing undo, undo is now failed.
    expect(sent).not.toContain("move-tray-1");
    expect(sent).toContain("move-tray-2");
    expect(queue.failed.map((f) => f.eventId)).toEqual([undo.body.eventId]);
    expect(queue.has("move-tray-1")).toBe(true);

    // Try again puts the undo back AHEAD of move-tray-1.
    queue.retry(undo.body.eventId);
    expect(queue.next?.request.body.eventId).toBe(undo.body.eventId);
  });

  it("preserves attempted across fail and retry so Undo after Try again queues a server undo", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });

    const alex = useQueue("alex-id", "Alex Green");
    const loss: WorkRequest = {
      url: "/api/containers/tray-1/losses",
      body: { eventId: "retried-loss", occurredAt: "2026-04-01T10:00:00Z" },
    };
    alex.add(loss, "Lost 1 Rosemary");
    const all500 = async (): Promise<Outcome> => ({ kind: "serverError" });
    await flush(alex, all500, () => "Server error");
    await flush(alex, all500, () => "Server error");
    await flush(alex, all500, () => "Server error");
    expect(alex.failed.map((f) => f.eventId)).toEqual(["retried-loss"]);

    alex.retry("retried-loss");
    expect(alex.mayHaveReachedServer("retried-loss")).toBe(true);

    // Offline now: Undo after Try again MUST queue a server undo, NOT delete locally.
    vi.stubGlobal("navigator", { onLine: false });
    const undoOutcome = await undoWork("retried-loss", "Undo loss");
    expect(undoOutcome.kind).toBe("queued");
    expect(alex.has("retried-loss")).toBe(true);
    expect(alex.findUndoFor("retried-loss")).toBeDefined();
  });

  it("does not overtake waiting work when storage is full and reports 401 as signedOut instead of storageFailed", async () => {
    let blockWrites = false;
    const data = new Map<string, string>();
    const flakyStore = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (blockWrites) {
          throw new DOMException("Quota exceeded", "QuotaExceededError");
        }
        data.set(key, value);
      },
      removeItem: (key: string) => data.delete(key),
      key: (index: number) => [...data.keys()][index] ?? null,
      get length() {
        return data.size;
      },
    };
    vi.stubGlobal("localStorage", flakyStore);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });

    const sent: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        eventId?: string;
      };
      if (body.eventId) sent.push(body.eventId);
      return { ok: true, status: 201, json: async () => ({}) };
    });

    const alex = useQueue("alex-id", "Alex Green");
    // Seed an older waiting item, then fill storage.
    alex.add(request("older-waiting"), "Older loss");
    blockWrites = true;

    const blocked = await recordWork(request("new-while-full"), "New loss");
    expect(blocked).toEqual({ kind: "storageFailed" });
    expect(sent).toEqual([]);

    // When nothing is waiting and storage is full, a 401 returns signedOut (not storageFailed).
    blockWrites = false;
    alex.remove("older-waiting");
    blockWrites = true;
    vi.stubGlobal("fetch", async () => ({
      ok: false,
      status: 401,
      json: async () => ({}),
    }));

    const expired = await recordWork(request("direct-401"), "Direct loss");
    expect(expired).toEqual({ kind: "signedOut" });
  });

  it("serialises cross-tab flushes through Web Locks and notifies other tabs on storage events", async () => {
    const sharedStore = memoryStore();
    const fakeWindow = new EventTarget();
    vi.stubGlobal("localStorage", sharedStore);
    vi.stubGlobal("window", fakeWindow);

    // Track lock acquisitions with a real FIFO in-memory Web Locks implementation.
    const lockQueues = new Map<string, Promise<void>>();
    const lockNames: string[] = [];
    const locks = {
      request: async <T>(
        name: string,
        callback: () => Promise<T>,
      ): Promise<T> => {
        lockNames.push(name);
        const previous = lockQueues.get(name) ?? Promise.resolve();
        let release!: () => void;
        const next = new Promise<void>((resolve) => {
          release = resolve;
        });
        lockQueues.set(
          name,
          previous.then(() => next),
        );
        await previous;
        await new Promise((resolve) => setTimeout(resolve, 0));
        try {
          const result = await callback();
          await new Promise((resolve) => setTimeout(resolve, 0));
          return result;
        } finally {
          release();
        }
      },
    };
    vi.stubGlobal("navigator", { onLine: true, locks });

    const tab1 = new WorkQueue(sharedStore, "alex-id");
    const tab2 = new WorkQueue(sharedStore, "alex-id");
    tab1.add(request("tab-item-1"), "Lost 1 Rosemary");

    let inFlight = 0;
    let maxConcurrent = 0;
    const sent: string[] = [];
    const slowSend = async (req: WorkRequest): Promise<Outcome> => {
      inFlight += 1;
      maxConcurrent = Math.max(maxConcurrent, inFlight);
      sent.push(req.body.eventId);
      await new Promise((resolve) => setTimeout(resolve, 15));
      inFlight -= 1;
      return { kind: "stored", eventId: req.body.eventId };
    };

    await Promise.all([
      flush(tab1, slowSend, () => "err"),
      flush(tab2, slowSend, () => "err"),
    ]);

    expect(lockNames).toEqual([
      "hortiplanner.queue.alex-id",
      "hortiplanner.queue.alex-id",
    ]);
    expect(maxConcurrent).toBe(1);
    expect(sent).toEqual(["tab-item-1"]);

    // Listening for queue changes reacts to cross-tab storage events.
    let notified = 0;
    const stop = onQueueChange(() => {
      notified += 1;
    });
    const storageEvent = new Event("storage") as Event & { key?: string };
    Object.defineProperty(storageEvent, "key", {
      value: "hortiplanner.queue.alex-id",
    });
    fakeWindow.dispatchEvent(storageEvent);
    stop();
    expect(notified).toBe(1);

    // Fallback when navigator.locks is absent still sends cleanly without throwing.
    vi.stubGlobal("navigator", { onLine: true });
    const fallbackQueue = new WorkQueue(memoryStore(), "alex-id");
    fallbackQueue.add(request("fallback-1"), "Lost 1 Lavender");
    const fallbackSent: string[] = [];
    await flush(
      fallbackQueue,
      async (req) => {
        fallbackSent.push(req.body.eventId);
        return { kind: "stored", eventId: req.body.eventId };
      },
      () => "err",
    );
    expect(fallbackSent).toEqual(["fallback-1"]);
    expect(fallbackQueue.waiting).toBe(0);
  });

  it("keeps storing new work under the person after a 401 followed by a 502 restart on /api/account/me (item 2)", async () => {
    const store = memoryStore();
    const fakeWindow = new EventTarget();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", fakeWindow);
    vi.stubGlobal("navigator", { onLine: true });

    const alex = useQueue("alex-id", "Alex Green");
    // Simulate Home's sessionEnded handler (currently stopQueue; should pause instead of dropping active).
    const { pauseQueue, resumeQueue } = (await import("./queue")) as {
      pauseQueue?: () => void;
      resumeQueue?: (owner: string, name?: string) => void;
    };
    expect(typeof pauseQueue).toBe("function");
    expect(typeof resumeQueue).toBe("function");

    fakeWindow.addEventListener("hortiplanner:session-ended", () => {
      pauseQueue?.();
    });

    // 1. First save hits 401 -> sessionEnded pauses sending, keeping item 1 queued.
    vi.stubGlobal("fetch", async () => ({
      ok: false,
      status: 401,
      json: async () => ({}),
    }));
    const first = await recordWork(
      request("before-restart"),
      "Lost 1 Rosemary",
    );
    expect(first).toEqual({ kind: "signedOut" });
    expect(alex.waiting).toBe(1);

    // 2. While /api/account/me is still timing out (queue paused), recording new work still stores it on disk first.
    const duringCheck = await recordWork(
      request("during-me-check"),
      "Lost 2 Rosemary",
    );
    expect(duringCheck).toEqual({ kind: "queued", eventId: "during-me-check" });
    expect(alex.waiting).toBe(2);

    // 3. /api/account/me got 502 so App stays on Home via rememberedMe() and resumes the queue.
    resumeQueue?.("alex-id", "Alex Green");

    // 4. Server is still restarting (502): new work is STILL stored on device first under Alex.
    vi.stubGlobal("fetch", async () => ({
      ok: false,
      status: 502,
      json: async () => ({}),
    }));
    const during502 = await recordWork(
      request("during-502"),
      "Lost 3 Rosemary",
    );
    expect(during502).toEqual({ kind: "queued", eventId: "during-502" });
    expect(alex.waiting).toBe(3);

    // 5. Server comes back: all 3 items send in order under Alex.
    const sent: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        eventId?: string;
      };
      if (body.eventId) sent.push(body.eventId);
      return { ok: true, status: 201, json: async () => ({}) };
    });
    await flush(alex, (await import("./work")).submit, () => "err");
    expect(sent).toEqual(["before-restart", "during-me-check", "during-502"]);
    expect(alex.waiting).toBe(0);

    // Unmounting an older Home component with stopQueue(oldQueue) never clears a newer person's active queue.
    const morgan = useQueue("morgan-id", "Morgan Shaw");
    stopQueue(alex);
    expect(activeOwner()).toBe("morgan-id");
    expect(morgan.stopped).toBe(false);
    stopQueue(morgan);
    expect(activeOwner()).toBeNull();
  });

  it("reports how many waiting items are blocked behind a failed item on the same tray (item 13)", async () => {
    const queue = new WorkQueue(memoryStore(), "alex-id");
    const poison: WorkRequest = {
      url: "/api/containers/tray-1/losses",
      body: { eventId: "p-1", occurredAt: "2026-04-01T10:00:00Z" },
    };
    const behind: WorkRequest = {
      url: "/api/containers/tray-1/move",
      body: { eventId: "m-1", occurredAt: "2026-04-01T10:01:00Z" },
    };
    const unrelated: WorkRequest = {
      url: "/api/containers/tray-2/move",
      body: { eventId: "m-2", occurredAt: "2026-04-01T10:02:00Z" },
    };
    queue.add(poison, "Lost 1 Rosemary");
    queue.add(behind, "Move tray 1");
    queue.add(unrelated, "Move tray 2");

    queue.fail(
      { request: poison, description: "Lost 1 Rosemary", attempted: true },
      "Server error",
      { serverError: true, blocksFollowUps: true },
    );

    expect(queue.waiting).toBe(2);
    expect(queue.blockedByFailed).toBe(1);

    queue.remove("m-2");
    expect(queue.waiting).toBe(1);
    expect(queue.blockedByFailed).toBe(1);
  });

  it("lets unrelated trays send past 2 or 3 permanently failing 500 items on a healthy server and sets them aside, while a real outage stops early (round 2 item 1)", async () => {
    for (const poison of [1, 2, 3]) {
      const queue = new WorkQueue(memoryStore(), "alex-id");
      for (let i = 0; i < poison; i += 1) {
        queue.add(
          {
            url: `/api/containers/bad-tray-${i}/losses`,
            body: {
              eventId: `bad-${i}`,
              occurredAt: "2026-12-25T10:00:00Z",
            },
          },
          `Bad ${i}`,
        );
      }
      for (let i = 0; i < 3; i += 1) {
        queue.add(
          {
            url: `/api/containers/good-tray-${i}/losses`,
            body: {
              eventId: `good-${i}`,
              occurredAt: "2026-12-25T10:01:00Z",
            },
          },
          `Good ${i}`,
        );
      }

      const stored: string[] = [];
      const send = async (req: WorkRequest): Promise<Outcome> => {
        const id = req.body.eventId;
        if (id.startsWith("bad-")) {
          return { kind: "serverError" };
        }
        stored.push(id);
        return { kind: "stored", eventId: id };
      };

      for (let pass = 0; pass < 5; pass += 1) {
        await flush(
          queue,
          send,
          () => "Server error",
          async () => true,
        );
      }

      expect(stored).toEqual(["good-0", "good-1", "good-2"]);
      expect(queue.waiting).toBe(0);
      expect(queue.failed).toHaveLength(poison);
    }

    // Real outage (health check unhealthy) stops early without setting anything aside.
    const outage = new WorkQueue(memoryStore(), "alex-id");
    for (let i = 0; i < 4; i += 1) {
      outage.add(
        {
          url: `/api/containers/out-tray-${i}/losses`,
          body: { eventId: `out-${i}`, occurredAt: "2026-12-25T10:00:00Z" },
        },
        `Out ${i}`,
      );
    }
    let sends = 0;
    await flush(
      outage,
      async () => {
        sends += 1;
        return { kind: "serverError" };
      },
      () => "Server error",
      async () => false,
    );
    expect(sends).toBe(2);
    expect(outage.failed).toHaveLength(0);
    expect(outage.waiting).toBe(4);
  });

  it("sends back-to-back saves immediately even when browser Web Locks release asynchronously (round 2 item 2)", async () => {
    for (const withLocks of [false, true]) {
      const store = memoryStore();
      vi.stubGlobal("localStorage", store);
      vi.stubGlobal("window", new EventTarget());
      // Realistic browser Web Locks: acquire and release both finish in later macrotasks.
      const lockTails = new Map<string, Promise<void>>();
      const locks = {
        request: async <T>(name: string, cb: () => Promise<T>): Promise<T> => {
          const prev = lockTails.get(name) ?? Promise.resolve();
          let release!: () => void;
          const next = new Promise<void>((resolve) => {
            release = resolve;
          });
          lockTails.set(
            name,
            prev.then(() => next),
          );
          await prev;
          await new Promise((resolve) => setTimeout(resolve, 0));
          try {
            const value = await cb();
            await new Promise((resolve) => setTimeout(resolve, 0));
            return value;
          } finally {
            release();
          }
        },
      };
      vi.stubGlobal(
        "navigator",
        withLocks ? { onLine: true, locks } : { onLine: true },
      );

      const sent: string[] = [];
      vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          eventId: string;
        };
        sent.push(body.eventId);
        return {
          ok: true,
          status: 201,
          json: async () => ({ eventId: body.eventId }),
        };
      });

      const queue = useQueue("alex-id", "Alex Green");
      const kinds: string[] = [];
      for (const n of [1, 2, 3, 4]) {
        const outcome = await recordWork(
          {
            url: `/api/containers/t${n}/germinated`,
            body: {
              eventId: `e${n}`,
              occurredAt: "2026-12-25T10:00:00Z",
            },
          },
          `Tray ${n}`,
        );
        kinds.push(outcome.kind);
      }

      expect(kinds).toEqual(["stored", "stored", "stored", "stored"]);
      expect(sent).toEqual(["e1", "e2", "e3", "e4"]);
      expect(queue.waiting).toBe(0);
      stopQueue();
    }
  });

  it("keeps sending other trays and surfaces the refusal when storage fills mid-pass (round 2 item 4)", async () => {
    let blockWrites = false;
    const data = new Map<string, string>();
    const flakyStore = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (blockWrites) {
          throw new DOMException("Quota exceeded", "QuotaExceededError");
        }
        data.set(key, value);
      },
      removeItem: (key: string) => data.delete(key),
      key: (index: number) => [...data.keys()][index] ?? null,
      get length() {
        return data.size;
      },
    };
    const queue = new WorkQueue(flakyStore, "alex-id");
    queue.add(
      {
        url: "/api/containers/tray-1/losses",
        body: { eventId: "refused-full", occurredAt: "2026-12-25T10:00:00Z" },
      },
      "Lost 99 Lavender",
    );
    queue.add(
      {
        url: "/api/containers/tray-2/move",
        body: { eventId: "good-full", occurredAt: "2026-12-25T10:01:00Z" },
      },
      "Moved tray 2",
    );

    blockWrites = true;
    const sent: string[] = [];
    await expect(
      flush(
        queue,
        async (req): Promise<Outcome> => {
          sent.push(req.body.eventId);
          if (req.body.eventId === "refused-full") {
            return { kind: "refused", problem: "BelowZero" };
          }
          return { kind: "stored", eventId: req.body.eventId };
        },
        () => "There aren't that many here.",
      ),
    ).resolves.toBeUndefined();

    // Other tray was still sent, and the refusal is visible in queue.failed.
    expect(sent).toEqual(["refused-full", "good-full"]);
    expect(queue.failed).toEqual([
      expect.objectContaining({
        eventId: "refused-full",
        description: "Lost 99 Lavender",
        reason: "There aren't that many here.",
      }),
    ]);

    // Once storage frees up, dismissing removes it cleanly.
    blockWrites = false;
    queue.dismiss("refused-full");
    expect(queue.failed).toHaveLength(0);
  });

  it("keeps IdInUse and 400-after-attempt in Failed even when the screen is open with nothing waiting behind (round 2 item 6)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });

    const queue = useQueue("alex-id", "Alex Green");

    // 1. IdInUse with open screen and nothing behind it -> kept in Failed.
    vi.stubGlobal("fetch", async () => ({
      ok: false,
      status: 409,
      json: async () => ({ problem: "IdInUse" }),
    }));
    const idInUseOutcome = await recordWork(
      {
        url: "/api/containers/tray-1/losses",
        body: { eventId: "open-idinuse", occurredAt: "2026-12-25T10:00:00Z" },
      },
      "Lost 2 Lavender",
      { canShowRefusal: () => true },
    );
    expect(idInUseOutcome).toEqual({ kind: "refused", problem: "IdInUse" });
    expect(queue.failed.map((f) => f.eventId)).toContain("open-idinuse");

    // 2. 400 on an already-attempted item with open screen and nothing behind it -> kept in Failed.
    let releaseBlocker!: () => void;
    const blockerStarted = new Promise<void>((resolve) => {
      vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          eventId: string;
        };
        if (body.eventId === "blocker") {
          resolve();
          await new Promise<void>((r) => {
            releaseBlocker = r;
          });
          return {
            ok: true,
            status: 201,
            json: async () => ({ eventId: "blocker" }),
          };
        }
        return { ok: false, status: 400, json: async () => ({}) };
      });
    });

    const p1 = recordWork(request("blocker"), "Blocker");
    await blockerStarted;
    const p2 = recordWork(
      {
        url: "/api/containers/tray-2/losses",
        body: { eventId: "open-400-retry", occurredAt: "2026-12-25T10:00:00Z" },
      },
      "Lost 4 Thyme",
      { canShowRefusal: () => true },
    );
    queue.markAttempted("open-400-retry");
    releaseBlocker();
    await p1;
    expect(await p2).toEqual({ kind: "rejected" });
    expect(queue.failed.map((f) => f.eventId)).toContain("open-400-retry");
  });

  it("does not put the same event id into the queue twice (round 2 item 7)", async () => {
    const store = memoryStore();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: false });

    const queue = useQueue("alex-id", "Alex Green");
    const dup: WorkRequest = {
      url: "/api/containers/tray-1/losses",
      body: { eventId: "dup-evt", occurredAt: "2026-12-25T10:00:00Z" },
    };
    await recordWork(dup, "Lost 5 Lavender");
    await recordWork(dup, "Lost 5 Lavender");

    expect(queue.waiting).toBe(1);
    expect(pendingForContainer("tray-1")).toHaveLength(1);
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

class QuotaCapStorage implements Storage {
  private readonly data = new Map<string, string>();
  maxBytes = Number.POSITIVE_INFINITY;

  get length() {
    return this.data.size;
  }
  clear() {
    this.data.clear();
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    const next = new Map(this.data);
    next.set(key, value);
    let total = 0;
    for (const [k, v] of next) total += k.length + v.length;
    if (total > this.maxBytes) {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    }
    this.data.set(key, value);
  }
  usedBytes() {
    let total = 0;
    for (const [k, v] of this.data) total += k.length + v.length;
    return total;
  }
}

describe("round 3 edge-case fixes", () => {
  afterEach(() => {
    stopQueue();
    vi.unstubAllGlobals();
  });

  it("keeps attempted in memory when storage is full so Undo never drops server-stored work (round 3 item 1 / PROOF 1)", async () => {
    const store = new QuotaCapStorage();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });

    const q = useQueue("alex", "Alex");
    const loss = work.lose("c-1", {
      batchId: "b-1",
      quantity: 5,
      reason: "Pest",
    });
    q.add(loss, "Lost 5 Lavender");
    // Cap storage so markAttempted fails while a smaller remove() would have succeeded.
    store.maxBytes = store.usedBytes();

    const serverEvents = new Set<string>();
    vi.stubGlobal("fetch", async () => {
      serverEvents.add(loss.body.eventId);
      throw new Error("reply lost after commit");
    });

    await flush(q, submit, outcomeProblem, async () => true);
    expect(serverEvents.has(loss.body.eventId)).toBe(true);
    expect(q.mayHaveReachedServer(loss.body.eventId)).toBe(true);

    const undoOutcome = await undoWork(loss.body.eventId, "Undo: Lost 5", {
      containerId: "c-1",
    });
    expect(undoOutcome.kind).not.toBe("stored");
    expect(q.has(loss.body.eventId)).toBe(true);
  });

  it("keeps attempted in memory across a 2nd-attempt 400 so item and queued undo stay protected (round 3 item 1 / PROOF 2)", async () => {
    const store = new QuotaCapStorage();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });

    const q = new WorkQueue(store, "alex");
    const loss = work.lose("c-1", {
      batchId: "b-1",
      quantity: 5,
      reason: "Pest",
    });
    const undo = work.undo(loss.body.eventId, "c-1");
    q.add(loss, "Lost 5 Lavender");
    q.add(undo, "Undo: Lost 5 Lavender");
    store.maxBytes = store.usedBytes();

    const serverEvents = new Set<string>();
    let calls = 0;
    await flush(
      q,
      async (req) => {
        calls += 1;
        if (calls === 1 && req.body.eventId === loss.body.eventId) {
          serverEvents.add(req.body.eventId);
          return { kind: "unreachable" };
        }
        return { kind: "rejected" };
      },
      outcomeProblem,
      async () => true,
    );
    expect(serverEvents.has(loss.body.eventId)).toBe(true);

    await flush(
      q,
      async () => ({ kind: "rejected" }),
      outcomeProblem,
      async () => true,
    );
    expect(q.failed.map((f) => f.eventId)).toEqual([loss.body.eventId]);
    expect(q.failed[0].blocksFollowUps).toBe(true);
    expect(q.has(undo.body.eventId)).toBe(true);
  });

  it("leaves a refusal in waiting on disk when storage is full so reload does not lose it (round 3 item 7 / PROOF 3)", async () => {
    const store = new QuotaCapStorage();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());

    const q = new WorkQueue(store, "alex");
    const refused = work.lose("c-1", {
      batchId: "b-1",
      quantity: 5,
      reason: "Pest",
    });
    const other = work.move("c-2", { locationId: "loc-2" });
    q.add(refused, "Lost 5 Lavender");
    q.add(other, "Move C2");
    store.maxBytes = store.usedBytes();

    await flush(
      q,
      async (req) =>
        req.body.eventId === refused.body.eventId
          ? { kind: "refused", problem: "BelowZero" }
          : { kind: "unreachable" },
      outcomeProblem,
      async () => true,
    );

    expect(q.failed.map((f) => f.eventId)).toEqual([refused.body.eventId]);

    // After reload, refused is still in waiting on disk so it can be retried and refused again safely.
    const reloaded = new WorkQueue(store, "alex");
    expect(reloaded.has(refused.body.eventId)).toBe(true);
    expect(reloaded.has(other.body.eventId)).toBe(true);
  });

  it("counts failed entries with serverError or blocksFollowUps separately for a tray (round 3 item 4 / PROOF 6)", () => {
    const store = new QuotaCapStorage();
    vi.stubGlobal("localStorage", store);
    const q = useQueue("alex", "Alex");

    const loss = work.lose("c-1", {
      batchId: "b-1",
      quantity: 5,
      reason: "Pest",
    });
    const provenRefused = work.lose("c-1", {
      batchId: "b-1",
      quantity: 2,
      reason: "Frost",
    });
    q.add(loss, "Lost 5 Lavender");
    q.markAttempted(loss.body.eventId);
    q.fail(
      { request: loss, description: "Lost 5 Lavender", attempted: true },
      "Server error",
      { serverError: true, blocksFollowUps: true },
    );
    q.add(provenRefused, "Lost 2 Lavender");
    q.fail(
      { request: provenRefused, description: "Lost 2 Lavender" },
      "Refused",
      { blocksFollowUps: false, keepAttempted: false },
    );

    expect(uncertainFailedForContainer("c-1")).toBe(1);
    expect(uncertainFailedForContainer("c-2")).toBe(0);
  });

  it("resolves older-app undo without containerId from its target or treats unknown tray as uncertain and keeps order on retry (round 3 item 6 / PROOF 8)", () => {
    const store = new QuotaCapStorage();
    vi.stubGlobal("localStorage", store);
    const q = useQueue("alex", "Alex");

    const loss = work.lose("c-1", {
      batchId: "b-1",
      quantity: 5,
      reason: "Pest",
    });
    const oldUndo: WorkRequest = {
      url: `/api/events/${loss.body.eventId}/correct`,
      body: { eventId: "old-undo-1", occurredAt: "2026-12-25T10:01:00Z" },
    };
    q.add(loss, "Lost 5 Lavender");
    q.markAttempted(loss.body.eventId);
    q.add(oldUndo, "Undo: Lost 5 Lavender");

    expect(uncertainForContainer("c-1", Date.now() + 1000)).toBe(1);
    expect(waitingCountForContainer("c-1")).toBe(1);
    expect(waitingCountForContainer("c-2")).toBe(0);

    // Once the target loss is gone, the undo's tray cannot be known -> treated as uncertain and retried ahead of later work.
    const laterWork = work.move("c-1", { locationId: "loc-2" });
    q.remove(loss.body.eventId);
    expect(uncertainForContainer("c-1", Date.now() + 1000)).toBe(1);
    expect(uncertainForContainer("c-2", Date.now() + 1000)).toBe(1);

    q.add(laterWork, "Move c-1");
    q.fail({ request: oldUndo, description: "Undo" }, "500", {
      serverError: true,
      blocksFollowUps: true,
    });
    expect(uncertainFailedForContainer("c-1")).toBe(1);
    q.retry("old-undo-1");
    const order = [q.next!.request.body.eventId];
    q.remove(order[0]);
    order.push(q.next!.request.body.eventId);
    expect(order).toEqual(["old-undo-1", laterWork.body.eventId]);
  });

  it("does not mutate a stopped queue after checkHealthy resolves (round 3 item 8 / PROOF 9)", async () => {
    const store = new QuotaCapStorage();
    const q = new WorkQueue(store, "alex");
    const loss = work.lose("c-1", {
      batchId: "b-1",
      quantity: 5,
      reason: "Pest",
    });
    q.add(loss, "Lost 5 Lavender");

    let resolveHealth!: (healthy: boolean) => void;
    const healthPromise = new Promise<boolean>((r) => {
      resolveHealth = r;
    });

    const p = flush(
      q,
      async () => ({ kind: "serverError" }),
      outcomeProblem,
      () => healthPromise,
    );

    await new Promise((r) => setTimeout(r, 10));
    q.stopped = true;
    resolveHealth(true);
    await p;

    const raw = JSON.parse(store.getItem("hortiplanner.queue.alex")!);
    expect(raw.waiting[0].serverErrors).toBeUndefined();
    expect(raw.failed).toHaveLength(0);
  });

  it("reports storageUncertain when storage is full and reply is lost, and reuses the same eventId on retry (round 3 item 10 / PROOF 12)", async () => {
    const store = new QuotaCapStorage();
    store.maxBytes = 0;
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });

    const seenIds: string[] = [];
    let shouldDrop = true;
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as { eventId: string };
      seenIds.push(body.eventId);
      if (shouldDrop) {
        throw new Error("reply lost after commit");
      }
      return new Response(JSON.stringify({ eventId: body.eventId }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    useQueue("alex", "Alex");
    const first = await recordWork(
      work.lose("c-1", { batchId: "b-1", quantity: 5, reason: "Pest" }),
    );
    expect(first).toEqual({ kind: "storageUncertain" });
    expect(outcomeProblem(first)).toContain("may already have been saved");
    expect(outcomeProblem(first)).toContain("Check");

    // Second press on the same action reuses the exact same eventId and succeeds cleanly.
    shouldDrop = false;
    const second = await recordWork(
      work.lose("c-1", { batchId: "b-1", quantity: 5, reason: "Pest" }),
    );
    expect(second.kind).toBe("stored");
    expect(seenIds).toHaveLength(2);
    expect(seenIds[1]).toBe(seenIds[0]);
  });

  it("retries all items moved to Failed during a write-only outage once writes recover (PROOF 11)", async () => {
    const store = new QuotaCapStorage();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", { onLine: true });

    let writeOutage = true;
    const storedOnServer: string[] = [];
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (String(url) === "/api/health") {
        return new Response(JSON.stringify({ status: "ok" }), { status: 200 });
      }
      if (writeOutage) {
        return new Response("write outage", { status: 500 });
      }
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        eventId: string;
      };
      storedOnServer.push(body.eventId);
      return new Response(JSON.stringify({ eventId: body.eventId }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    });

    const q = new WorkQueue(store, "alex");
    const m1 = work.move("c-1", { locationId: "loc-2" });
    const m2 = work.move("c-2", { locationId: "loc-2" });
    const m3 = work.move("c-3", { locationId: "loc-2" });
    q.add(m1, "Move C1");
    q.add(m2, "Move C2");
    q.add(m3, "Move C3");

    for (let i = 0; i < 3; i += 1) {
      await flush(q, submit, outcomeProblem, async () => true);
    }
    expect(q.waiting).toBe(0);
    expect(q.failed).toHaveLength(3);

    // Once writes recover, retrying every failed item sends all three cleanly.
    writeOutage = false;
    for (const item of [...q.failed]) {
      q.retry(item.eventId);
    }
    await flush(q, submit, outcomeProblem, async () => true);

    expect(q.waiting).toBe(0);
    expect(q.failed).toHaveLength(0);
    expect(storedOnServer).toEqual([
      m1.body.eventId,
      m2.body.eventId,
      m3.body.eventId,
    ]);
  });
});
