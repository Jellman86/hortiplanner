import type { Schemas } from "./types";
import { submit, type Outcome, type WorkRequest } from "./work";

interface QueuedWork {
  request: WorkRequest;
  description: string;
}

export interface FailedWork {
  eventId: string;
  description: string;
  reason: string;
  /** What was sent, so it can be tried again. Missing on work set aside by older versions. */
  request?: WorkRequest;
}

type Store = Pick<Storage, "getItem" | "setItem">;

const fallbackDescription = "Saved work";

/**
 * Work waiting to reach the server. Kept per person, so that anything waiting
 * on a shared device is only ever sent under the account of whoever recorded it.
 */
export class WorkQueue {
  private readonly waitingKey: string;
  readonly owner: string;
  stopped = false;
  private readonly failedKey: string;

  constructor(
    private readonly store: Store,
    owner: string,
  ) {
    this.owner = owner;
    this.waitingKey = `hortiplanner.queue.${owner}`;
    this.failedKey = `hortiplanner.failed.${owner}`;
  }

  private withActor(request: WorkRequest): WorkRequest {
    return request.actor ? request : { ...request, actor: this.owner };
  }

  private state(): { waiting: QueuedWork[]; failed: FailedWork[] } {
    try {
      const stored = JSON.parse(this.store.getItem(this.waitingKey) ?? "[]");
      // Earlier apps used separate keys and had no explicit actor on each item. Upgrade cleanly on read/write.
      const bindWaiting = (list: QueuedWork[]) =>
        list.map((item) => ({
          ...item,
          request: this.withActor(item.request),
        }));
      const bindFailed = (list: FailedWork[]) =>
        list.map((item) =>
          item.request
            ? { ...item, request: this.withActor(item.request) }
            : item,
        );

      if (Array.isArray(stored)) {
        const failed = JSON.parse(this.store.getItem(this.failedKey) ?? "[]");
        return {
          waiting: bindWaiting(stored),
          failed: Array.isArray(failed) ? bindFailed(failed) : [],
        };
      }
      return {
        waiting: bindWaiting(stored.waiting ?? []),
        failed: bindFailed(stored.failed ?? []),
      };
    } catch {
      return { waiting: [], failed: [] };
    }
  }

  private save(waiting: QueuedWork[], failed = this.failed) {
    // One storage write makes a transition indivisible, including when storage is full.
    this.store.setItem(this.waitingKey, JSON.stringify({ waiting, failed }));
  }

  private get items(): QueuedWork[] {
    return this.state().waiting;
  }

  get waiting(): number {
    return this.items.length;
  }

  get failed(): FailedWork[] {
    return this.state().failed;
  }

  get next(): QueuedWork | undefined {
    return this.items[0];
  }

  has(eventId: string): boolean {
    return this.items.some((item) => item.request.body.eventId === eventId);
  }

  /** Whether work for this address is waiting, such as a batch's cost. */
  waitingFor(url: string): boolean {
    return this.items.some((item) => item.request.url === url);
  }

  /** Queued requests waiting to send for one tray, in the order they were recorded. */
  pendingForContainer(containerId: string): WorkRequest[] {
    const prefix = `/api/containers/${containerId}/`;
    return this.items
      .map((item) => item.request)
      .filter((request) => request.url.startsWith(prefix));
  }

  add(request: WorkRequest) {
    this.save([
      ...this.items,
      { request: this.withActor(request), description: fallbackDescription },
    ]);
  }

  describe(eventId: string, description: string) {
    this.save(
      this.items.map((item) =>
        item.request.body.eventId === eventId ? { ...item, description } : item,
      ),
    );
  }

  remove(eventId: string) {
    this.save(
      this.items.filter((item) => item.request.body.eventId !== eventId),
    );
  }

  fail(item: QueuedWork, reason: string) {
    const id = item.request.body.eventId;
    this.save(
      this.items.filter((other) => other.request.body.eventId !== id),
      [
        ...this.failed.filter((other) => other.eventId !== id),
        {
          eventId: id,
          description: item.description,
          reason,
          request: item.request,
        },
      ],
    );
  }

  /** Puts work that couldn't be saved back in line to send again. */
  retry(eventId: string) {
    const item = this.failed.find((failed) => failed.eventId === eventId);
    if (item?.request) {
      this.save(
        [
          ...this.items,
          { request: item.request, description: item.description },
        ],
        this.failed.filter((other) => other.eventId !== eventId),
      );
    }
  }

  /** Takes over work kept under another key, as queues once were kept by name. */
  adopt(owner: string) {
    const previous = new WorkQueue(this.store, owner);

    if (previous.waitingKey === this.waitingKey) {
      return;
    }

    const waiting = previous.items.map((item) => ({
      ...item,
      request: { ...item.request, actor: this.owner },
    }));
    const failed = previous.failed.map((item) =>
      item.request
        ? { ...item, request: { ...item.request, actor: this.owner } }
        : item,
    );

    // Copy before clearing; a failed clear is safe to retry without duplicating work.
    this.save(
      [
        ...this.items,
        ...waiting.filter((item) => !this.has(item.request.body.eventId)),
      ],
      [
        ...this.failed,
        ...failed.filter(
          (item) =>
            !this.failed.some((other) => other.eventId === item.eventId),
        ),
      ],
    );
    previous.save([], []);
  }

  dismiss(eventId: string) {
    this.save(
      this.items,
      this.failed.filter((item) => item.eventId !== eventId),
    );
  }
}

const flushing = new WeakMap<WorkQueue, Promise<void>>();

/** Sends waiting work in order, stopping as soon as sending is impossible. */
export function flush(
  queue: WorkQueue,
  send: (request: WorkRequest) => Promise<Outcome>,
  /** Words for a refusal; the address says what kind of work it was. */
  explain: (outcome: Outcome, url: string) => string,
): Promise<void> {
  const running = flushing.get(queue);
  if (running) {
    return running;
  }

  const task = (async () => {
    for (let item = queue.next; item && !queue.stopped; item = queue.next) {
      const request = item.request.actor
        ? item.request
        : { ...item.request, actor: queue.owner };
      const outcome = await send(request);

      if (outcome.kind === "stored") {
        queue.remove(item.request.body.eventId);
      } else if (
        outcome.kind === "unreachable" ||
        outcome.kind === "signedOut"
      ) {
        return;
      } else {
        // Kept where the person can see it, as it can't be sent as it stands.
        queue.fail(item, explain(outcome, item.request.url));
      }
    }
  })().finally(() => {
    if (flushing.get(queue) === task) {
      flushing.delete(queue);
    }
  });

  flushing.set(queue, task);
  return task;
}

let active: WorkQueue | null = null;

export function stopQueue() {
  if (active) active.stopped = true;
  active = null;
}

const nameKey = (owner: string) => `hortiplanner.queueName.${owner}`;

export function useQueue(owner: string, name?: string): WorkQueue {
  stopQueue();
  active = new WorkQueue(localStorage, owner);

  try {
    if (name) {
      localStorage.setItem(nameKey(owner), name);
    }
  } catch {
    // Without storage, other people's waiting work simply isn't named.
  }

  return active;
}

/** Work other people recorded on this device that hasn't been sent, so it isn't forgotten. */
export function waitingByOthers(
  me: string | null,
  store: Pick<Storage, "getItem" | "key" | "length"> = localStorage,
): { owner: string; name: string; count: number }[] {
  const found: { owner: string; name: string; count: number }[] = [];

  try {
    for (let index = 0; index < store.length; index += 1) {
      const key = store.key(index) ?? "";
      const owner = key.startsWith("hortiplanner.queue.")
        ? key.slice("hortiplanner.queue.".length)
        : null;

      if (!owner || owner === me) {
        continue;
      }

      const items = JSON.parse(store.getItem(key) ?? "[]") as unknown;
      const count = Array.isArray(items)
        ? items.length
        : ((items as { waiting?: unknown[] })?.waiting?.length ?? 0);

      if (count > 0) {
        found.push({
          owner,
          name: store.getItem(nameKey(owner)) ?? "someone else",
          count,
        });
      }
    }
  } catch {
    return found;
  }

  return found;
}

/** Whether work for this address is waiting on this device for whoever is signed in. */
export function waitingFor(url: string): boolean {
  return active?.waitingFor(url) ?? false;
}

/** Queued requests waiting on this device for one tray, for whoever is signed in. */
export function pendingForContainer(containerId: string): WorkRequest[] {
  return active?.pendingForContainer(containerId) ?? [];
}

/**
 * Projects queued offline work onto a cached tray snapshot without mutating storage,
 * so undoing or refusing queued work reverts cleanly.
 */
export function applyPendingWork(
  container: Schemas["ContainerResponse"],
  pending: readonly WorkRequest[],
  places: readonly Schemas["LocationResponse"][] = [],
): Schemas["ContainerResponse"] {
  if (pending.length === 0) {
    return container;
  }

  const prefix = `/api/containers/${container.id}/`;
  let current: Schemas["ContainerResponse"] = {
    ...container,
    contents: container.contents.map((line) => ({ ...line })),
  };

  for (const item of pending) {
    if (!item.url.startsWith(prefix)) {
      continue;
    }

    const action = item.url.slice(prefix.length);
    const body = item.body as Record<string, unknown>;

    switch (action) {
      case "move": {
        const locationId =
          typeof body.locationId === "string" ? body.locationId : null;
        if (locationId) {
          const place = places.find((option) => option.id === locationId);
          current = {
            ...current,
            locationId,
            locationName: place
              ? place.path || place.name
              : current.locationName,
          };
        }
        break;
      }
      case "count": {
        const batchId = typeof body.batchId === "string" ? body.batchId : null;
        const counted = Number(body.counted);
        if (batchId && Number.isFinite(counted)) {
          current = {
            ...current,
            contents: current.contents.map((line) =>
              line.batchId === batchId
                ? {
                    ...line,
                    quantity: Math.max(0, counted),
                    notCounted: false,
                    rough: Boolean(body.rough),
                  }
                : line,
            ),
          };
        }
        break;
      }
      case "losses": {
        const batchId = typeof body.batchId === "string" ? body.batchId : null;
        if (batchId) {
          current = {
            ...current,
            contents: current.contents.map((line) => {
              if (line.batchId !== batchId) {
                return line;
              }
              if (body.all === true) {
                return {
                  ...line,
                  quantity: 0,
                  notCounted: false,
                  rough: false,
                };
              }
              if (!line.notCounted) {
                const lost = Number(body.quantity ?? 0);
                if (Number.isFinite(lost)) {
                  return {
                    ...line,
                    quantity: Math.max(0, Number(line.quantity) - lost),
                  };
                }
              }
              return line;
            }),
          };
        }
        break;
      }
      case "germinated": {
        current = {
          ...current,
          stage: "Germinated",
          stageSince: item.body.occurredAt,
        };
        const batchId = typeof body.batchId === "string" ? body.batchId : null;
        if (batchId && body.counted != null) {
          const counted = Number(body.counted);
          if (Number.isFinite(counted)) {
            current = {
              ...current,
              contents: current.contents.map((line) =>
                line.batchId === batchId
                  ? {
                      ...line,
                      quantity: Math.max(0, counted),
                      notCounted: false,
                      rough: Boolean(body.rough),
                    }
                  : line,
              ),
            };
          }
        }
        break;
      }
      case "ready": {
        current = {
          ...current,
          stage: "Ready",
          stageSince: item.body.occurredAt,
        };
        break;
      }
      case "transfer": {
        const batchId = typeof body.batchId === "string" ? body.batchId : null;
        if (batchId) {
          const otherSizes = Array.isArray(body.otherSizes)
            ? (body.otherSizes as { quantity?: number | string }[])
            : [];
          const moved =
            Number(body.quantity ?? 0) +
            otherSizes.reduce(
              (total, size) => total + Number(size.quantity ?? 0),
              0,
            );
          current = {
            ...current,
            contents: current.contents.map((line) => {
              if (line.batchId !== batchId) {
                return line;
              }
              if (line.notCounted || line.rough) {
                if (body.keepUncounted === true) {
                  return { ...line, notCounted: true, rough: false };
                }
                if (body.leftInTray != null) {
                  const left = Number(body.leftInTray);
                  if (Number.isFinite(left)) {
                    return {
                      ...line,
                      quantity: Math.max(0, left),
                      notCounted: false,
                      rough: Boolean(body.leftRough),
                    };
                  }
                }
                return line;
              }
              if (Number.isFinite(moved)) {
                return {
                  ...line,
                  quantity: Math.max(0, Number(line.quantity) - moved),
                };
              }
              return line;
            }),
          };
        }
        break;
      }
    }
  }

  return current;
}

/** Names work kept on this device, so it's recognisable if it later can't be sent. */
export function describeWaiting(eventId: string, description: string) {
  if (active?.has(eventId)) {
    active.describe(eventId, description);
  }
}

/** Keeps a series of writes together under the person who started it. */
export function recordForCurrentPerson() {
  const originating = active;
  return (item: WorkRequest): Promise<Outcome> =>
    active === originating
      ? recordWork(item)
      : Promise.resolve({ kind: "signedOut" });
}

/** Sends work now, or keeps it on this device if the server can't be reached. */
export async function recordWork(item: WorkRequest): Promise<Outcome> {
  const originating = active;
  const bound: WorkRequest =
    originating && !item.actor ? { ...item, actor: originating.owner } : item;
  const outcome = await submit(bound);

  if (outcome.kind === "unreachable" && originating) {
    try {
      originating.add(bound);
    } catch {
      return { kind: "storageFailed" };
    }
    return { kind: "queued", eventId: bound.body.eventId };
  }

  return outcome;
}
