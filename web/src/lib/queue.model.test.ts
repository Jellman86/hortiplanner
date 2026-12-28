import { afterEach, describe, expect, it, vi } from "vitest";
import {
  flush,
  recordWork,
  stopQueue,
  undoWork,
  useQueue,
  WorkQueue,
} from "./queue";
import { submit, type Outcome, type WorkRequest } from "./work";

// Deterministic PRNG (Mulberry32) so every failure is reproducible by seed.
function makeRng(seed: number) {
  let state = seed >>> 0;
  return {
    next(): number {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(max: number): number {
      return Math.floor(this.next() * max);
    },
    pick<T>(items: readonly T[]): T {
      return items[this.int(items.length)];
    },
  };
}

class SharedStorage implements Storage {
  readonly data = new Map<string, string>();
  quotaFull = false;
  /** When set, throws QuotaExceededError once this many setItem calls remain (simulates filling mid-pass). */
  failAfterWrites: number | null = null;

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
    if (this.quotaFull) {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    }
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    if (this.failAfterWrites !== null) {
      if (this.failAfterWrites <= 0) {
        this.quotaFull = true;
      } else {
        this.failAfterWrites -= 1;
      }
    }
    if (this.quotaFull) {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    }
    this.data.set(key, value);
  }
}

interface StoredEvent {
  eventId: string;
  url: string;
  actor: string;
  containerId: string | null;
  kind: "loss" | "move" | "undo";
  quantity: number;
  targetEventId?: string;
  undone: boolean;
  seq: number;
}

class PretendServer {
  readonly events = new Map<string, StoredEvent>();
  readonly order: StoredEvent[] = [];
  readonly trayQty = new Map<string, number>([
    ["tray-1", 100],
    ["tray-2", 100],
    ["tray-3", 100],
  ]);
  readonly trayOrder = new Map<string, string[]>([
    ["tray-1", []],
    ["tray-2", []],
    ["tray-3", []],
  ]);
  sessionUser = "alex";
  healthy = true;
  private seq = 0;

  wrongActorWrites = 0;

  private containerFromUrl(url: string): string | null {
    return /^\/api\/containers\/([^/]+)\//.exec(url)?.[1] ?? null;
  }

  private undoTargetFromUrl(url: string): string | null {
    return /^\/api\/events\/([^/]+)\/correct$/.exec(url)?.[1] ?? null;
  }

  applyRequest(
    req: WorkRequest,
    actorHeader: string | undefined,
  ): { status: number; body: Record<string, unknown> } {
    if (actorHeader && actorHeader !== this.sessionUser) {
      return { status: 409, body: { problem: "actor_mismatch" } };
    }
    if (req.actor && req.actor !== this.sessionUser) {
      this.wrongActorWrites += 1;
    }

    const id = req.body.eventId;
    const existing = this.events.get(id);
    if (existing) {
      if (existing.actor !== this.sessionUser || existing.url !== req.url) {
        return { status: 409, body: { problem: "IdInUse" } };
      }
      return { status: 200, body: { eventId: id } };
    }

    const undoTarget = this.undoTargetFromUrl(req.url);
    if (undoTarget) {
      const target = this.events.get(undoTarget);
      if (!target) {
        return { status: 404, body: {} };
      }
      if (target.undone) {
        return { status: 409, body: { problem: "AlreadyCorrected" } };
      }
      target.undone = true;
      if (target.kind === "loss" && target.containerId) {
        this.trayQty.set(
          target.containerId,
          (this.trayQty.get(target.containerId) ?? 0) + target.quantity,
        );
      }
      const ev: StoredEvent = {
        eventId: id,
        url: req.url,
        actor: this.sessionUser,
        containerId: target.containerId,
        kind: "undo",
        quantity: 0,
        targetEventId: undoTarget,
        undone: false,
        seq: ++this.seq,
      };
      this.events.set(id, ev);
      this.order.push(ev);
      if (target.containerId) {
        this.trayOrder.get(target.containerId)?.push(id);
      }
      return { status: 201, body: { eventId: id } };
    }

    const containerId = this.containerFromUrl(req.url);
    if (req.url.endsWith("/losses") && containerId) {
      const qty = Number((req.body as { quantity?: number }).quantity ?? 1);
      const current = this.trayQty.get(containerId) ?? 0;
      if (qty > current) {
        return { status: 409, body: { problem: "BelowZero" } };
      }
      this.trayQty.set(containerId, current - qty);
      const ev: StoredEvent = {
        eventId: id,
        url: req.url,
        actor: this.sessionUser,
        containerId,
        kind: "loss",
        quantity: qty,
        undone: false,
        seq: ++this.seq,
      };
      this.events.set(id, ev);
      this.order.push(ev);
      this.trayOrder.get(containerId)?.push(id);
      return { status: 201, body: { eventId: id } };
    }

    const ev: StoredEvent = {
      eventId: id,
      url: req.url,
      actor: this.sessionUser,
      containerId,
      kind: "move",
      quantity: 0,
      undone: false,
      seq: ++this.seq,
    };
    this.events.set(id, ev);
    this.order.push(ev);
    if (containerId) {
      this.trayOrder.get(containerId)?.push(id);
    }
    return { status: 201, body: { eventId: id } };
  }
}

type FaultMode =
  | "ok"
  | "500-before"
  | "500-after"
  | "502-before"
  | "502-after"
  | "401"
  | "409-BelowZero"
  | "409-IdInUse"
  | "400-before"
  | "400-after"
  | "drop-before"
  | "drop-after"
  | "body-drop"
  | "timeout-after";

function makeLoss(containerId: string, eventId: string, qty = 1): WorkRequest {
  return {
    url: `/api/containers/${containerId}/losses`,
    body: {
      eventId,
      occurredAt: "2026-12-25T10:00:00Z",
      batchId: `batch-${containerId}`,
      quantity: qty,
      reason: "Pest",
    } as WorkRequest["body"],
  };
}

function makeMove(containerId: string, eventId: string): WorkRequest {
  return {
    url: `/api/containers/${containerId}/move`,
    body: {
      eventId,
      occurredAt: "2026-12-25T10:01:00Z",
      locationId: "loc-2",
    } as WorkRequest["body"],
  };
}

function makeFetchFor(
  server: PretendServer,
  pickFault: (url: string, eventId: string) => FaultMode,
) {
  return async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const url = String(input);
    if (url === "/api/health") {
      return new Response(JSON.stringify({ status: "ok" }), {
        status: server.healthy ? 200 : 503,
        headers: { "Content-Type": "application/json" },
      });
    }
    const headers = (init?.headers ?? {}) as Record<string, string>;
    const body = JSON.parse(String(init?.body ?? "{}")) as WorkRequest["body"];
    const req: WorkRequest = { url, body };
    const eventId = body.eventId;
    const fault = pickFault(url, eventId);
    const actorHeader = headers["X-Expected-Actor"];

    if (actorHeader && actorHeader !== server.sessionUser) {
      return new Response(JSON.stringify({ problem: "actor_mismatch" }), {
        status: 409,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (fault === "401") return new Response("", { status: 401 });
    if (fault === "500-before") return new Response("err", { status: 500 });
    if (fault === "502-before") return new Response("bad gw", { status: 502 });
    if (fault === "409-BelowZero") {
      if (server.events.has(eventId)) {
        const res = server.applyRequest(req, actorHeader);
        return new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ problem: "BelowZero" }), {
        status: 409,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (fault === "409-IdInUse") {
      return new Response(JSON.stringify({ problem: "IdInUse" }), {
        status: 409,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (fault === "400-before" || fault === "400-after") {
      // Real API rejects HTTP 400 before writing; on a retry of an already-stored event it still returns 400.
      return new Response("", { status: 400 });
    }
    if (fault === "drop-before") throw new TypeError("Failed to fetch");

    const res = server.applyRequest(req, actorHeader);
    if (fault === "500-after") {
      return new Response("err after commit", { status: 500 });
    }
    if (fault === "502-after") {
      return new Response("bad gw after commit", { status: 502 });
    }
    if (fault === "drop-after") {
      throw new TypeError("connection dropped after commit");
    }
    if (fault === "timeout-after") {
      throw new DOMException("Aborted", "AbortError");
    }
    if (fault === "body-drop") {
      return {
        ok: res.status >= 200 && res.status < 300,
        status: res.status,
        json: async () => {
          throw new Error("truncated body");
        },
      } as unknown as Response;
    }
    return new Response(JSON.stringify(res.body), {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  };
}

/** Browser-realistic Web Locks: acquire and release both complete in later turns. */
function makeWebLocks(mode: "microtask" | "macrotask" = "microtask") {
  const tails = new Map<string, Promise<void>>();
  const yieldTurn = () =>
    mode === "macrotask"
      ? new Promise<void>((resolve) => setTimeout(resolve, 0))
      : Promise.resolve().then(() => Promise.resolve());

  return {
    async request<T>(name: string, cb: () => Promise<T>): Promise<T> {
      const prev = tails.get(name) ?? Promise.resolve();
      let release!: () => void;
      const next = new Promise<void>((resolve) => {
        release = resolve;
      });
      tails.set(
        name,
        prev.then(() => next),
      );
      await prev;
      await yieldTurn();
      try {
        const result = await cb();
        await yieldTurn();
        return result;
      } finally {
        release();
      }
    },
  };
}

describe("realistic queue model tests", () => {
  afterEach(() => {
    stopQueue();
    vi.unstubAllGlobals();
  });

  it("preserves all invariants across 250 randomized fault, lock, back-to-back and mid-pass full-storage sequences", async () => {
    const violations: string[] = [];
    const faults: FaultMode[] = [
      "ok",
      "500-before",
      "500-after",
      "502-before",
      "502-after",
      "401",
      "409-BelowZero",
      "409-IdInUse",
      "400-before",
      "400-after",
      "drop-before",
      "drop-after",
      "body-drop",
      "timeout-after",
    ];
    const trays = ["tray-1", "tray-2", "tray-3"];

    for (let seed = 1; seed <= 250; seed += 1) {
      const rng = makeRng(seed);
      const store = new SharedStorage();
      const server = new PretendServer();
      vi.stubGlobal("localStorage", store);
      vi.stubGlobal("window", new EventTarget());
      vi.stubGlobal("navigator", {
        onLine: true,
        locks: makeWebLocks("microtask"),
      });

      let q = useQueue("alex", "Alex");
      let currentFault: FaultMode = "ok";
      let seq = 0;

      interface TrackedAction {
        eventId: string;
        owner: string;
        containerId: string;
        everAttempted: boolean;
        dismissed: boolean;
        undoQueued: boolean;
        canBeRefusedBeforeAttempt: boolean;
        recordedIndex: number;
      }
      const actions = new Map<string, TrackedAction>();

      vi.stubGlobal(
        "fetch",
        makeFetchFor(server, (url, eventId) => {
          const tracked = actions.get(eventId);
          if (
            tracked &&
            currentFault !== "401" &&
            currentFault !== "502-before" &&
            currentFault !== "drop-before" &&
            currentFault !== "409-BelowZero" &&
            currentFault !== "400-before"
          ) {
            tracked.everAttempted = true;
          }
          if (
            (currentFault === "409-BelowZero" ||
              currentFault === "400-before") &&
            !server.events.has(eventId) &&
            tracked
          ) {
            tracked.canBeRefusedBeforeAttempt = true;
          }
          return url === "/api/health" ? "ok" : currentFault;
        }),
      );

      for (let step = 0; step < 18; step += 1) {
        const op = rng.int(100);
        currentFault = rng.pick(faults);
        server.healthy = rng.next() > 0.25;

        if (op < 30) {
          const tray = rng.pick(trays);
          const id = `s${seed}-e${++seq}`;
          const req =
            rng.next() < 0.7 ? makeLoss(tray, id) : makeMove(tray, id);
          const openScreen = rng.next() < 0.4;
          const tracked: TrackedAction = {
            eventId: id,
            owner: q.owner,
            containerId: tray,
            everAttempted: false,
            dismissed: false,
            undoQueued: false,
            canBeRefusedBeforeAttempt: openScreen,
            recordedIndex: seq,
          };
          actions.set(id, tracked);
          const outcome = await recordWork(req, id, {
            canShowRefusal: () => openScreen,
          });
          const inWaiting = q.has(id);
          const inFailed = q.failed.some((f) => f.eventId === id);
          if (outcome.kind === "queued" && !inWaiting) {
            violations.push(`seed=${seed} step=${step}: queued ${id} missing`);
          }
          if (
            (server.events.has(id) ||
              (outcome.kind === "refused" && outcome.problem === "IdInUse") ||
              outcome.kind === "serverError") &&
            outcome.kind !== "stored" &&
            !inWaiting &&
            !inFailed
          ) {
            violations.push(
              `seed=${seed} step=${step}: uncertain/stored ${id} disappeared (${outcome.kind})`,
            );
          }
        } else if (op < 42) {
          // Several trays saved one after another while online.
          currentFault = "ok";
          server.sessionUser = q.owner;
          const hadWaiting = q.waiting > 0;
          for (const tray of trays) {
            const id = `s${seed}-seq-${++seq}`;
            const tracked: TrackedAction = {
              eventId: id,
              owner: q.owner,
              containerId: tray,
              everAttempted: false,
              dismissed: false,
              undoQueued: false,
              canBeRefusedBeforeAttempt: false,
              recordedIndex: seq,
            };
            actions.set(id, tracked);
            const outcome = await recordWork(makeMove(tray, id), id);
            if (
              !hadWaiting &&
              q.failed.length === 0 &&
              outcome.kind !== "stored"
            ) {
              violations.push(
                `seed=${seed} step=${step}: back-to-back save ${id} returned ${outcome.kind}`,
              );
            }
          }
        } else if (op < 58 && actions.size > 0) {
          const mine = [...actions.values()].filter(
            (a) => a.owner === q.owner && !a.undoQueued && !a.dismissed,
          );
          if (mine.length > 0) {
            const target = rng.pick(mine);
            const outcome = await undoWork(
              target.eventId,
              `Undo ${target.eventId}`,
              { containerId: target.containerId },
            );
            if (outcome.kind === "stored") {
              const onServer = server.events.get(target.eventId);
              if (onServer && !onServer.undone) {
                violations.push(
                  `seed=${seed} step=${step}: undo of ${target.eventId} claimed stored while server keeps it`,
                );
              }
            } else if (outcome.kind === "queued") {
              target.undoQueued = true;
            }
          }
        } else if (op < 70) {
          // Storage may fill part-way through a flush pass.
          const fillMidPass = rng.next() < 0.3;
          if (fillMidPass) {
            store.failAfterWrites = rng.int(2);
          }
          await flush(
            q,
            submit,
            (o) => o.kind,
            async () => server.healthy,
          );
          store.failAfterWrites = null;
          store.quotaFull = false;
        } else if (op < 78 && q.failed.length > 0) {
          const target = rng.pick(q.failed);
          q.retry(target.eventId);
          const tracked = actions.get(target.eventId);
          if (
            tracked &&
            tracked.everAttempted &&
            !q.mayHaveReachedServer(target.eventId) &&
            server.events.has(target.eventId)
          ) {
            violations.push(
              `seed=${seed} step=${step}: retry dropped attempted on ${target.eventId}`,
            );
          }
        } else if (op < 84) {
          q = useQueue(q.owner, q.owner);
        } else if (op < 92) {
          store.quotaFull = true;
          const hadWaiting = q.waiting > 0;
          const tray = rng.pick(trays);
          const id = `s${seed}-full-${++seq}`;
          currentFault = "ok";
          const outcome = await recordWork(makeLoss(tray, id), id);
          if (hadWaiting && outcome.kind === "stored") {
            violations.push(
              `seed=${seed} step=${step}: full storage overtook waiting work for ${id}`,
            );
          }
          store.quotaFull = false;
        } else {
          const nextUser = q.owner === "alex" ? "morgan" : "alex";
          server.sessionUser = nextUser;
          if (rng.next() >= 0.5) {
            q = useQueue(nextUser, nextUser);
          }
        }

        if (server.wrongActorWrites > 0) {
          violations.push(
            `seed=${seed} step=${step}: wrong-actor write accepted`,
          );
        }

        for (const tray of trays) {
          const seenOnServer = (server.trayOrder.get(tray) ?? []).filter((id) =>
            actions.has(id),
          );
          for (let i = 1; i < seenOnServer.length; i += 1) {
            const prev = actions.get(seenOnServer[i - 1])!;
            const curr = actions.get(seenOnServer[i])!;
            if (
              prev.recordedIndex > curr.recordedIndex &&
              prev.owner === curr.owner &&
              !prev.canBeRefusedBeforeAttempt &&
              !curr.canBeRefusedBeforeAttempt
            ) {
              violations.push(
                `seed=${seed} step=${step}: tray ${tray} reordered ${curr.eventId} before ${prev.eventId}`,
              );
            }
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("sends several trays saved one after another with macrotask late-releasing Web Locks", async () => {
    for (let seed = 1; seed <= 10; seed += 1) {
      const store = new SharedStorage();
      const server = new PretendServer();
      vi.stubGlobal("localStorage", store);
      vi.stubGlobal("window", new EventTarget());
      vi.stubGlobal("navigator", {
        onLine: true,
        locks: makeWebLocks("macrotask"),
      });
      vi.stubGlobal(
        "fetch",
        makeFetchFor(server, () => "ok"),
      );

      const q = useQueue("alex", "Alex");
      const outcomes: Outcome[] = [];
      for (let i = 1; i <= 4; i += 1) {
        outcomes.push(
          await recordWork(
            makeMove(`tray-${(i % 3) + 1}`, `btb-${seed}-${i}`),
            `Tray ${i}`,
          ),
        );
      }

      expect(outcomes.map((o) => o.kind)).toEqual([
        "stored",
        "stored",
        "stored",
        "stored",
      ]);
      expect(q.waiting).toBe(0);
      expect(server.events.size).toBe(4);
      stopQueue();
    }
  });

  it("keeps other trays sending and keeps refusals visible when storage fills part-way through a pass", async () => {
    const store = new SharedStorage();
    const server = new PretendServer();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("navigator", {
      onLine: true,
      locks: makeWebLocks("microtask"),
    });

    const q = new WorkQueue(store, "alex");
    q.add(makeLoss("tray-1", "mid-refused", 5), "Lost 5 on tray 1");
    q.add(makeMove("tray-2", "mid-good-1"), "Move tray 2");
    q.add(makeMove("tray-3", "mid-good-2"), "Move tray 3");

    // Allow markAttempted to succeed on tray-1, then fail all subsequent writes in this pass.
    store.failAfterWrites = 1;
    vi.stubGlobal(
      "fetch",
      makeFetchFor(server, (_url, eventId) =>
        eventId === "mid-refused" ? "409-BelowZero" : "ok",
      ),
    );

    await expect(
      flush(
        q,
        submit,
        () => "Refused",
        async () => true,
      ),
    ).resolves.toBeUndefined();

    expect(server.events.has("mid-good-1")).toBe(true);
    expect(server.events.has("mid-good-2")).toBe(true);
    expect(q.failed.map((f) => f.eventId)).toEqual(["mid-refused"]);
  });

  it("sends healthy trays past multiple permanently failing 500 items and pauses only on a real outage", async () => {
    for (const poisonCount of [1, 2, 3]) {
      const store = new SharedStorage();
      const server = new PretendServer();
      const q = new WorkQueue(store, "alex");
      for (let i = 0; i < poisonCount; i += 1) {
        q.add(makeLoss(`bad-${i}`, `poison-${i}`), `Bad ${i}`);
      }
      for (let i = 0; i < 3; i += 1) {
        q.add(makeMove(`tray-${i + 1}`, `healthy-${i}`), `Good ${i}`);
      }

      vi.stubGlobal(
        "fetch",
        makeFetchFor(server, (_url, eventId) =>
          eventId.startsWith("poison-") ? "500-before" : "ok",
        ),
      );

      for (let pass = 0; pass < 5; pass += 1) {
        await flush(
          q,
          submit,
          () => "Server error",
          async () => true,
        );
      }

      expect(server.events.size).toBe(3);
      expect(q.waiting).toBe(0);
      expect(q.failed).toHaveLength(poisonCount);
    }
  });
});
