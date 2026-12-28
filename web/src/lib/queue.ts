import { i18n } from "./i18n";
import { lookupTimeoutMs, withTimeout } from "./timeout";
import type { Schemas } from "./types";
import {
  consumeCertainlyNotSent,
  outcomeProblem,
  submit,
  work,
  type Outcome,
  type WorkRequest,
} from "./work";

export interface RecordWorkOptions {
  /**
   * Returns true only while the screen that started this save is still open and can show a refusal.
   * When omitted, or once this returns false, a 400/409 refusal moves into failed work so nothing is lost.
   */
  canShowRefusal?: () => boolean;
  /** Internal callback so a screen can clear full-storage retry keys when it unmounts. */
  onFullStorageRetryKey?: (key: string) => void;
}

export interface UndoWorkOptions extends RecordWorkOptions {
  /** The tray this undo affects, so later work on that tray never overtakes a failing undo. */
  containerId?: string;
}

interface QueuedWork {
  request: WorkRequest;
  description: string;
  /** Set once a send may have reached the server (e.g. timed out), so Undo sends a server correction. */
  attempted?: boolean;
  /** Monotonic device timestamp when this item was first attempted, so fresher server snapshots don't double-apply it. */
  attemptedAt?: number;
  /** How many times the server answered 500 to this item; set aside after several tries. */
  serverErrors?: number;
}

export interface FailedWork {
  eventId: string;
  description: string;
  reason: string;
  /** What was sent, so it can be tried again. Missing on work set aside by older versions. */
  request?: WorkRequest;
  /** Set when moved aside after repeated 500s so later work for the same tray waits behind it. */
  serverError?: boolean;
  /** Set when we cannot prove nothing was stored, so dependent work on the same tray stays waiting. */
  blocksFollowUps?: boolean;
  /** Preserved across fail/retry when the item may have reached the server, so Undo still queues a server undo. */
  attempted?: boolean;
  /** Preserved across fail/retry so refreshed tray snapshots don't double-apply already-attempted work. */
  attemptedAt?: number;
}

type Store = Pick<Storage, "getItem" | "setItem">;

/** Delay before a brand-new save appears in the waiting banner, so fast saves never flash. */
const bannerDelayMs = 1_500;
/** How many HTTP 500 answers to the same item before setting it aside with Try again. */
const maxServerErrors = 3;

const stampKey = "hortiplanner.stamp";
let lastStamp = 0;

/** Monotonic device timestamp shared across tabs so attempts and cache refreshes order cleanly. */
export function nextStamp(store?: Store): number {
  let stored = 0;
  let target: Store | undefined = store;
  if (!target) {
    try {
      if (typeof localStorage !== "undefined") {
        target = localStorage;
      }
    } catch {
      target = undefined;
    }
  }
  try {
    const raw = target?.getItem(stampKey) ?? null;
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) {
        stored = parsed;
      }
    }
  } catch {
    // Fall back to process-local counter when storage cannot be read.
  }
  const now = Date.now();
  lastStamp = Math.max(now, lastStamp + 1, stored + 1);
  try {
    target?.setItem(stampKey, String(lastStamp));
  } catch {
    // Full storage: local monotonic counter still advances cleanly.
  }
  return lastStamp;
}

function canonicalValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalValue);
  }
  if (value && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const next = (value as Record<string, unknown>)[key];
      if (next !== undefined) {
        sorted[key] = canonicalValue(next);
      }
    }
    return sorted;
  }
  return value;
}

function canonicalWorkKey(request: WorkRequest): string {
  const details = { ...(request.body as Record<string, unknown>) };
  delete details.eventId;
  delete details.occurredAt;
  return `${request.url}:${JSON.stringify(canonicalValue(details))}`;
}

const projectedContainerActions = new Set([
  "move",
  "count",
  "losses",
  "germinated",
  "ready",
  "transfer",
]);

export function containerScope(request: WorkRequest): string | null {
  return (
    request.containerId ??
    /^\/api\/containers\/([^/]+)\//.exec(request.url)?.[1] ??
    null
  );
}

function undoTarget(request: WorkRequest): string | null {
  return /^\/api\/events\/([^/]+)\/correct$/.exec(request.url)?.[1] ?? null;
}

function failedBlocksFollowUps(item: FailedWork): boolean {
  return Boolean(item.serverError || item.blocksFollowUps);
}

/** Checks whether the server is healthy, so a single failing item can be told apart from a full outage. */
export async function probeServerHealthy(): Promise<boolean> {
  if (typeof fetch !== "function") {
    return true;
  }
  try {
    const response = await withTimeout(lookupTimeoutMs, (signal) =>
      fetch("/api/health", { signal }),
    );
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Work waiting to reach the server. Kept per person, so that anything waiting
 * on a shared device is only ever sent under the account of whoever recorded it.
 */
export class WorkQueue {
  private readonly waitingKey: string;
  readonly owner: string;
  stopped = false;
  /** Event currently being sent over the network by flush; in memory only. */
  sendingEventId: string | null = null;
  private readonly failedKey: string;
  private readonly freshTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();
  /** In-memory fallbacks used only if storage fills mid-pass, so other trays keep sending and refusals stay visible. */
  private readonly transientFailed = new Map<string, FailedWork>();
  private readonly transientRemoved = new Set<string>();
  private readonly transientServerErrors = new Map<string, number>();
  private readonly transientAttempted = new Map<string, number>();
  /** In-memory retry identities used when storage is too full to queue work and a direct send returns an unclear reply. */
  private readonly fullStoragePending = new Map<
    string,
    { eventId: string; occurredAt: string }
  >();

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

  private persistedState(): { waiting: QueuedWork[]; failed: FailedWork[] } {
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

  private state(): { waiting: QueuedWork[]; failed: FailedWork[] } {
    const { waiting: rawWaiting, failed: rawFailed } = this.persistedState();
    const waiting = rawWaiting
      .filter((item) => {
        const id = item.request.body.eventId;
        return !this.transientRemoved.has(id) && !this.transientFailed.has(id);
      })
      .map((item) => {
        const id = item.request.body.eventId;
        const extra = this.transientServerErrors.get(id);
        const transientAt = this.transientAttempted.get(id);
        let next = item;
        if (extra !== undefined && extra > (next.serverErrors ?? 0)) {
          next = { ...next, serverErrors: extra };
        }
        if (transientAt !== undefined && !next.attempted) {
          next = {
            ...next,
            attempted: true,
            attemptedAt: next.attemptedAt ?? transientAt,
          };
        }
        return next;
      });
    const failed = [...rawFailed];
    const seenFailed = new Set(failed.map((item) => item.eventId));
    for (const entry of this.transientFailed.values()) {
      if (!seenFailed.has(entry.eventId)) {
        failed.push(entry);
        seenFailed.add(entry.eventId);
      }
    }
    return { waiting, failed };
  }

  private save(waiting: QueuedWork[], failed = this.failed) {
    // One storage write makes a transition indivisible, including when storage is full.
    this.store.setItem(this.waitingKey, JSON.stringify({ waiting, failed }));
    const waitingById = new Map(
      waiting.map((item) => [item.request.body.eventId, item]),
    );
    for (const id of [...this.transientRemoved]) {
      if (!waitingById.has(id)) {
        this.transientRemoved.delete(id);
      }
    }
    const failedIds = new Set(failed.map((item) => item.eventId));
    for (const id of [...this.transientFailed.keys()]) {
      if (failedIds.has(id) || !waitingById.has(id)) {
        this.transientFailed.delete(id);
      }
    }
    for (const id of [...this.transientServerErrors.keys()]) {
      if (!waitingById.has(id)) {
        this.transientServerErrors.delete(id);
      }
    }
    for (const id of [...this.transientAttempted.keys()]) {
      const saved = waitingById.get(id);
      if (!saved || saved.attempted) {
        this.transientAttempted.delete(id);
      }
    }
  }

  private resolvedContainerScope(
    request: WorkRequest,
    waiting: readonly QueuedWork[],
    failed: readonly FailedWork[],
  ): string | null {
    const direct = containerScope(request);
    if (direct) {
      return direct;
    }
    const target = undoTarget(request);
    if (!target) {
      return null;
    }
    const match =
      waiting.find((item) => item.request.body.eventId === target)?.request ??
      failed.find((item) => item.eventId === target)?.request;
    return match ? containerScope(match) : null;
  }

  getFullStorageIdentity(
    key: string,
  ): { eventId: string; occurredAt: string } | undefined {
    return this.fullStoragePending.get(key);
  }

  rememberFullStorageIdentity(
    key: string,
    eventId: string,
    occurredAt: string,
  ) {
    this.fullStoragePending.set(key, { eventId, occurredAt });
  }

  clearFullStorageIdentity(key: string) {
    this.fullStoragePending.delete(key);
  }

  clearFullStorageIdentities(keys?: Iterable<string>) {
    if (!keys) {
      this.fullStoragePending.clear();
      return;
    }
    for (const key of keys) {
      this.fullStoragePending.delete(key);
    }
  }

  /** Updates a cached tray snapshot in storage when a strictly newer write finishes sending. */
  applyStoredToCachedContainers(request: WorkRequest, attemptedAt?: number) {
    const containerId = containerScope(request);
    if (!containerId) {
      return;
    }
    const prefix = `/api/containers/${containerId}/`;
    if (!request.url.startsWith(prefix)) {
      return;
    }
    const action = request.url.slice(prefix.length);
    if (!projectedContainerActions.has(action)) {
      return;
    }
    try {
      const rawAt = this.store.getItem("hortiplanner.containersAt");
      const cachedAt = rawAt === null ? undefined : Number(JSON.parse(rawAt));
      if (
        cachedAt === undefined ||
        !Number.isFinite(cachedAt) ||
        attemptedAt === undefined ||
        attemptedAt <= cachedAt
      ) {
        return;
      }
      const rawContainers = this.store.getItem("hortiplanner.containers");
      if (!rawContainers) {
        return;
      }
      const parsed = JSON.parse(rawContainers) as unknown;
      if (!Array.isArray(parsed)) {
        return;
      }
      const containers = parsed as Schemas["ContainerResponse"][];
      const index = containers.findIndex((c) => c.id === containerId);
      if (index < 0) {
        return;
      }
      let places: Schemas["LocationResponse"][] = [];
      if (action === "move") {
        const rawPlaces = this.store.getItem("hortiplanner.places");
        const parsedPlaces = rawPlaces
          ? (JSON.parse(rawPlaces) as unknown)
          : [];
        if (Array.isArray(parsedPlaces)) {
          places = parsedPlaces as Schemas["LocationResponse"][];
        }
      }
      const updated = [...containers];
      updated[index] = applyPendingWork(containers[index], [request], places);
      this.store.setItem("hortiplanner.containers", JSON.stringify(updated));
    } catch {
      // Never block or reject flushing if updating the offline cache fails.
    }
  }

  private get items(): QueuedWork[] {
    return this.state().waiting;
  }

  get waiting(): number {
    return this.items.length;
  }

  /** Waiting items to count in the banner: excludes brand-new saves during their first brief moment. */
  get visibleWaiting(): number {
    if (this.freshTimers.size === 0) {
      return this.items.length;
    }
    return this.items.filter(
      (item) => !this.freshTimers.has(item.request.body.eventId),
    ).length;
  }

  /** What those items are, in the words they were recorded with. */
  get visibleItems(): { id: string; description: string }[] {
    return this.items
      .filter((item) => !this.freshTimers.has(item.request.body.eventId))
      .map((item) => ({
        id: item.request.body.eventId,
        description: item.description,
      }));
  }

  markFresh(eventId: string, onReveal: () => void) {
    this.clearFresh(eventId);
    const timer = setTimeout(() => {
      this.freshTimers.delete(eventId);
      onReveal();
    }, bannerDelayMs);
    this.freshTimers.set(eventId, timer);
  }

  clearFresh(eventId: string) {
    const existing = this.freshTimers.get(eventId);
    if (existing !== undefined) {
      clearTimeout(existing);
      this.freshTimers.delete(eventId);
    }
  }

  clearAllFresh() {
    for (const timer of this.freshTimers.values()) {
      clearTimeout(timer);
    }
    this.freshTimers.clear();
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

  /** Whether this queued item is currently being sent to the server. */
  isSending(eventId: string): boolean {
    return this.sendingEventId === eventId;
  }

  /** Whether a queued item is in flight or had an earlier send whose reply was lost. */
  mayHaveReachedServer(eventId: string): boolean {
    return (
      this.sendingEventId === eventId ||
      this.items.some(
        (item) =>
          item.request.body.eventId === eventId && item.attempted === true,
      )
    );
  }

  /** Finds the stored request for an event in either waiting or failed work. */
  findRequest(eventId: string): WorkRequest | undefined {
    const { waiting, failed } = this.state();
    return (
      waiting.find((item) => item.request.body.eventId === eventId)?.request ??
      failed.find((item) => item.eventId === eventId)?.request
    );
  }

  /** How many visible waiting items are currently blocked behind a failed item on the same tray. */
  get blockedByFailed(): number {
    const { waiting, failed } = this.state();
    const blockedContainers = new Set<string>();
    const blockedEvents = new Set<string>();
    for (const item of failed) {
      if (failedBlocksFollowUps(item)) {
        blockedEvents.add(item.eventId);
        const container = item.request
          ? this.resolvedContainerScope(item.request, waiting, failed)
          : null;
        if (container) {
          blockedContainers.add(container);
        }
      }
    }
    if (blockedContainers.size === 0 && blockedEvents.size === 0) {
      return 0;
    }
    let blocked = 0;
    for (const item of waiting) {
      const id = item.request.body.eventId;
      const container = this.resolvedContainerScope(
        item.request,
        waiting,
        failed,
      );
      const target = undoTarget(item.request);
      const isBlocked =
        Boolean(container && blockedContainers.has(container)) ||
        Boolean(target && blockedEvents.has(target));
      if (isBlocked) {
        blockedEvents.add(id);
        if (!this.freshTimers.has(id)) {
          blocked += 1;
        }
      }
    }
    return blocked;
  }

  /** Whether a new request would be blocked behind a failed item on the same tray. */
  isBlockedByFailed(request: WorkRequest): boolean {
    const { waiting, failed } = this.state();
    const container = this.resolvedContainerScope(request, waiting, failed);
    const target = undoTarget(request);
    if (!container && !target) {
      return false;
    }
    for (const item of failed) {
      if (!failedBlocksFollowUps(item)) {
        continue;
      }
      if (target && item.eventId === target) {
        return true;
      }
      if (
        container &&
        item.request &&
        this.resolvedContainerScope(item.request, waiting, failed) === container
      ) {
        return true;
      }
    }
    return false;
  }

  /** Finds a queued undo waiting to reverse the given event. */
  findUndoFor(eventId: string): QueuedWork | undefined {
    const undoUrl = `/api/events/${eventId}/correct`;
    return this.items.find((item) => item.request.url === undoUrl);
  }

  /** Whether any waiting item depends on this event (an undo of it, or later work on the same tray). */
  hasDependentWaiting(item: QueuedWork): boolean {
    const id = item.request.body.eventId;
    const container = containerScope(item.request);
    return this.items.some((other) => {
      if (other.request.body.eventId === id) {
        return false;
      }
      if (undoTarget(other.request) === id) {
        return true;
      }
      return Boolean(container && containerScope(other.request) === container);
    });
  }

  /** Whether work for this address is waiting, such as a batch's cost. */
  waitingFor(url: string): boolean {
    return this.items.some((item) => item.request.url === url);
  }

  /** Queued requests waiting to send for one tray, in the order they were recorded. */
  pendingForContainer(containerId: string, cachedAt?: number): WorkRequest[] {
    const prefix = `/api/containers/${containerId}/`;
    const undoneIds = new Set(
      this.items
        .map(
          (item) =>
            /^\/api\/events\/([^/]+)\/correct$/.exec(item.request.url)?.[1],
        )
        .filter((id): id is string => Boolean(id)),
    );
    return this.items
      .filter((item) => {
        if (
          !item.request.url.startsWith(prefix) ||
          undoneIds.has(item.request.body.eventId)
        ) {
          return false;
        }
        // An item attempted before or without a known server snapshot timestamp may already be reflected in it.
        if (
          item.attempted &&
          (cachedAt === undefined ||
            item.attemptedAt === undefined ||
            item.attemptedAt <= cachedAt)
        ) {
          return false;
        }
        return true;
      })
      .map((item) => item.request);
  }

  /**
   * Counts waiting work for one tray that could not be projected with certainty onto
   * a cached snapshot (an attempted write before or without a known refresh timestamp,
   * a queued undo, an older-app undo whose tray cannot be known, or an unprojected action).
   */
  uncertainForContainer(containerId: string, cachedAt?: number): number {
    const { waiting, failed } = this.state();
    const prefix = `/api/containers/${containerId}/`;
    const undoneIds = new Set(
      waiting
        .map((item) => undoTarget(item.request))
        .filter((id): id is string => Boolean(id)),
    );
    let uncertain = 0;
    for (const item of waiting) {
      const target = undoTarget(item.request);
      const scope = this.resolvedContainerScope(item.request, waiting, failed);
      if (target !== null && scope === null) {
        uncertain += 1;
        continue;
      }
      if (scope !== containerId) {
        continue;
      }
      if (undoneIds.has(item.request.body.eventId)) {
        continue;
      }
      if (!item.request.url.startsWith(prefix)) {
        uncertain += 1;
        continue;
      }
      const action = item.request.url.slice(prefix.length);
      if (!projectedContainerActions.has(action)) {
        uncertain += 1;
        continue;
      }
      if (
        item.attempted &&
        (cachedAt === undefined ||
          item.attemptedAt === undefined ||
          item.attemptedAt <= cachedAt)
      ) {
        uncertain += 1;
      }
    }
    return uncertain;
  }

  /** Counts waiting items affecting this tray (used when showing a live server snapshot). */
  waitingCountForContainer(containerId: string): number {
    const { waiting, failed } = this.state();
    const undoneIds = new Set(
      waiting
        .map((item) => undoTarget(item.request))
        .filter((id): id is string => Boolean(id)),
    );
    return waiting.filter((item) => {
      if (undoneIds.has(item.request.body.eventId)) {
        return false;
      }
      const scope = this.resolvedContainerScope(item.request, waiting, failed);
      return (
        scope === containerId ||
        (undoTarget(item.request) !== null && scope === null)
      );
    }).length;
  }

  /** Counts failed items for this tray that may have reached the server (serverError or blocksFollowUps). */
  uncertainFailedForContainer(containerId: string): number {
    const { waiting, failed } = this.state();
    let count = 0;
    for (const item of failed) {
      if (!failedBlocksFollowUps(item) || !item.request) {
        continue;
      }
      const scope = this.resolvedContainerScope(item.request, waiting, failed);
      if (
        scope === containerId ||
        (undoTarget(item.request) !== null && scope === null)
      ) {
        count += 1;
      }
    }
    return count;
  }

  add(request: WorkRequest, description = i18n.m.common.savedWork) {
    const id = request.body.eventId;
    const { waiting, failed } = this.state();
    if (waiting.some((item) => item.request.body.eventId === id)) {
      return;
    }
    this.transientRemoved.delete(id);
    this.save(
      [...waiting, { request: this.withActor(request), description }],
      failed,
    );
  }

  markAttempted(eventId: string, at = nextStamp(this.store)) {
    this.save(
      this.items.map((item) =>
        item.request.body.eventId === eventId
          ? { ...item, attempted: true, attemptedAt: item.attemptedAt ?? at }
          : item,
      ),
    );
  }

  /** Marks an item attempted during a flush pass, falling back to memory if storage is full. */
  markAttemptedInPass(eventId: string, at = nextStamp(this.store)): number {
    try {
      this.markAttempted(eventId, at);
    } catch {
      if (!this.transientAttempted.has(eventId)) {
        this.transientAttempted.set(eventId, at);
      }
    }
    return this.transientAttempted.get(eventId) ?? at;
  }

  clearAttempted(eventId: string) {
    this.transientAttempted.delete(eventId);
    this.save(
      this.items.map((item) => {
        if (item.request.body.eventId !== eventId || !item.attempted) {
          return item;
        }
        const rest = { ...item };
        delete rest.attempted;
        delete rest.attemptedAt;
        return rest;
      }),
    );
  }

  /** Clears attempted when a send certainly never left the device, without throwing on full storage. */
  clearAttemptedInPass(eventId: string) {
    this.transientAttempted.delete(eventId);
    try {
      this.clearAttempted(eventId);
    } catch {
      // Storage full: leaving attempted set on disk is conservative and safe.
    }
  }

  recordServerError(eventId: string, count: number) {
    this.save(
      this.items.map((item) =>
        item.request.body.eventId === eventId
          ? { ...item, serverErrors: count }
          : item,
      ),
    );
  }

  /** Records a server error during a flush pass without rejecting if storage is full. */
  recordServerErrorInPass(eventId: string, count: number) {
    try {
      this.recordServerError(eventId, count);
    } catch {
      this.transientServerErrors.set(eventId, count);
    }
  }

  /** Removes events during a flush pass without rejecting if storage is full. */
  removeInPass(eventIds: readonly string[]) {
    try {
      this.removeMany(eventIds);
    } catch {
      for (const id of eventIds) {
        this.transientRemoved.add(id);
        this.transientServerErrors.delete(id);
      }
    }
  }

  nextSendable(
    skippedIds: ReadonlySet<string>,
    blockedContainers: ReadonlySet<string>,
    blockedEvents: Set<string>,
  ): QueuedWork | undefined {
    for (const item of this.items) {
      const id = item.request.body.eventId;
      if (skippedIds.has(id)) {
        continue;
      }
      const container = containerScope(item.request);
      if (container && blockedContainers.has(container)) {
        blockedEvents.add(id);
        continue;
      }
      const target = undoTarget(item.request);
      if (target && blockedEvents.has(target)) {
        continue;
      }
      return item;
    }
    return undefined;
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

  removeMany(eventIds: readonly string[]) {
    const drop = new Set(eventIds);
    this.save(
      this.items.filter((item) => !drop.has(item.request.body.eventId)),
    );
  }

  private buildFailedEntry(
    item: QueuedWork,
    stored: QueuedWork | undefined,
    reason: string,
    options?: {
      serverError?: boolean;
      blocksFollowUps?: boolean;
      keepAttempted?: boolean;
    },
  ): FailedWork {
    const id = item.request.body.eventId;
    const keepAttempted =
      options?.keepAttempted !== false &&
      Boolean(stored?.attempted || item.attempted);
    const attemptedAt = stored?.attemptedAt ?? item.attemptedAt;
    return {
      eventId: id,
      description: stored?.description ?? item.description,
      reason,
      request: stored?.request ?? item.request,
      ...(keepAttempted ? { attempted: true } : {}),
      ...(keepAttempted && attemptedAt !== undefined ? { attemptedAt } : {}),
      ...(options?.serverError ? { serverError: true } : {}),
      ...(options?.blocksFollowUps ? { blocksFollowUps: true } : {}),
    };
  }

  fail(
    item: QueuedWork,
    reason: string,
    options?: {
      serverError?: boolean;
      blocksFollowUps?: boolean;
      keepAttempted?: boolean;
    },
  ) {
    const id = item.request.body.eventId;
    const { waiting, failed } = this.state();
    const stored = waiting.find((other) => other.request.body.eventId === id);
    const entry = this.buildFailedEntry(item, stored, reason, options);
    this.save(
      waiting.filter((other) => other.request.body.eventId !== id),
      [...failed.filter((other) => other.eventId !== id), entry],
    );
  }

  /**
   * Moves an item to Failed during a flush pass. If device storage is full, keeps the refusal
   * visible in memory and leaves the item in waiting on disk until it can be persisted to Failed.
   */
  failInPass(
    item: QueuedWork,
    reason: string,
    options?: {
      serverError?: boolean;
      blocksFollowUps?: boolean;
      keepAttempted?: boolean;
    },
  ) {
    try {
      this.fail(item, reason, options);
    } catch {
      const id = item.request.body.eventId;
      const { waiting } = this.state();
      const stored = waiting.find((other) => other.request.body.eventId === id);
      const entry = this.buildFailedEntry(item, stored, reason, options);
      this.transientFailed.set(id, entry);
      this.transientServerErrors.delete(id);
    }
  }

  /** Puts work that couldn't be saved back in line to send again, ahead of later work on the same tray. */
  retry(eventId: string) {
    const { waiting, failed } = this.state();
    const item = failed.find((entry) => entry.eventId === eventId);
    if (item?.request) {
      const restored: QueuedWork = {
        request: item.request,
        description: item.description,
        ...(item.attempted ? { attempted: true } : {}),
        ...(item.attempted && item.attemptedAt !== undefined
          ? { attemptedAt: item.attemptedAt }
          : {}),
      };
      const container = this.resolvedContainerScope(
        item.request,
        waiting,
        failed,
      );
      const target = undoTarget(item.request);
      const targetIndex = target
        ? waiting.findIndex((other) => other.request.body.eventId === target)
        : -1;
      const startFrom = targetIndex >= 0 ? targetIndex + 1 : 0;
      let insertAt = -1;
      if (container) {
        for (let i = startFrom; i < waiting.length; i += 1) {
          if (
            this.resolvedContainerScope(waiting[i].request, waiting, failed) ===
            container
          ) {
            insertAt = i;
            break;
          }
        }
      } else if (target !== null) {
        // Older-app undo whose tray cannot be known stays ahead of later work so nothing overtakes it.
        insertAt = startFrom;
      }
      const nextWaiting =
        insertAt >= 0
          ? [
              ...waiting.slice(0, insertAt),
              restored,
              ...waiting.slice(insertAt),
            ]
          : [...waiting, restored];
      this.save(
        nextWaiting,
        failed.filter((other) => other.eventId !== eventId),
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
    const { waiting, failed } = this.state();
    this.save(
      waiting.filter((item) => item.request.body.eventId !== eventId),
      failed.filter((item) => item.eventId !== eventId),
    );
    this.transientFailed.delete(eventId);
    this.transientRemoved.delete(eventId);
    this.transientServerErrors.delete(eventId);
    this.transientAttempted.delete(eventId);
  }
}

interface QueueWaiter {
  resolve: (outcome: Outcome) => void;
  canShowRefusal: () => boolean;
}

interface FlushArgs {
  send: (request: WorkRequest) => Promise<Outcome>;
  explain: (outcome: Outcome, url: string) => string;
  isHealthy?: () => Promise<boolean>;
}

const flushing = new WeakMap<WorkQueue, Promise<void>>();
const pendingFlush = new WeakMap<WorkQueue, FlushArgs>();
const queueWaiters = new WeakMap<WorkQueue, Map<string, QueueWaiter>>();
const queueListeners = new Set<() => void>();
let watchingStorage = false;

function isQueueStorageKey(key: string | null): boolean {
  return (
    key === null ||
    key.startsWith("hortiplanner.queue.") ||
    key.startsWith("hortiplanner.failed.") ||
    key.startsWith("hortiplanner.queueName.")
  );
}

function onStorageChange(event: Event) {
  const key = (event as StorageEvent).key ?? null;
  if (isQueueStorageKey(key)) {
    notifyQueueListeners();
  }
}

function notifyQueueListeners() {
  for (const listener of queueListeners) {
    listener();
  }
}

/** Notifies callers (such as Home) whenever queued or failed work changes, including in another tab. */
export function onQueueChange(listener: () => void): () => void {
  queueListeners.add(listener);
  if (!watchingStorage && typeof window !== "undefined") {
    window.addEventListener("storage", onStorageChange);
    watchingStorage = true;
  }
  return () => {
    queueListeners.delete(listener);
    if (
      watchingStorage &&
      queueListeners.size === 0 &&
      typeof window !== "undefined"
    ) {
      window.removeEventListener("storage", onStorageChange);
      watchingStorage = false;
    }
  };
}

/** Runs work under a cross-tab Web Lock for this queue when available, falling back cleanly otherwise. */
function withQueueLock<T>(owner: string, work: () => Promise<T>): Promise<T> {
  const locks =
    typeof navigator !== "undefined"
      ? (
          navigator as Navigator & {
            locks?: {
              request: <R>(name: string, cb: () => Promise<R>) => Promise<R>;
            };
          }
        ).locks
      : undefined;
  if (locks && typeof locks.request === "function") {
    return locks.request(`hortiplanner.queue.${owner}`, work);
  }
  return work();
}

function waitersFor(queue: WorkQueue): Map<string, QueueWaiter> {
  let map = queueWaiters.get(queue);
  if (!map) {
    map = new Map();
    queueWaiters.set(queue, map);
  }
  return map;
}

function settleWaiter(queue: WorkQueue, eventId: string, outcome: Outcome) {
  const map = queueWaiters.get(queue);
  const waiter = map?.get(eventId);
  if (waiter) {
    map!.delete(eventId);
    waiter.resolve(outcome);
  }
}

function settleAllWaiters(
  queue: WorkQueue,
  makeOutcome: (eventId: string) => Outcome,
) {
  const map = queueWaiters.get(queue);
  if (!map || map.size === 0) {
    return;
  }
  for (const [eventId, waiter] of [...map.entries()]) {
    map.delete(eventId);
    waiter.resolve(makeOutcome(eventId));
  }
}

/** Sends waiting work in order, stopping as soon as sending is impossible. */
export function flush(
  queue: WorkQueue,
  send: (request: WorkRequest) => Promise<Outcome>,
  /** Words for a refusal; the address says what kind of work it was. */
  explain: (outcome: Outcome, url: string) => string,
  /** Optional health check used to tell failing items apart from a full server outage. */
  isHealthy?: () => Promise<boolean>,
): Promise<void> {
  const running = flushing.get(queue);
  if (running) {
    pendingFlush.set(queue, { send, explain, isHealthy });
    return running;
  }

  let finished = false;
  const runPass = async (args: FlushArgs): Promise<void> => {
    if (queue.stopped) {
      return;
    }
    const skippedIds = new Set<string>();
    const blockedContainers = new Set<string>();
    const blockedEvents = new Set<string>();
    for (const failed of queue.failed) {
      if (failedBlocksFollowUps(failed)) {
        blockedEvents.add(failed.eventId);
        const container = failed.request
          ? containerScope(failed.request)
          : null;
        if (container) {
          blockedContainers.add(container);
        }
      }
    }
    const serverErroredThisPass: QueuedWork[] = [];
    let anySucceededThisPass = false;
    let serverHealthy: boolean | null = null;
    const checkHealthy = async (): Promise<boolean> => {
      if (serverHealthy === null) {
        serverHealthy = args.isHealthy ? await args.isHealthy() : true;
      }
      return serverHealthy;
    };

    const nextItem = () => {
      pendingFlush.delete(queue);
      return queue.nextSendable(skippedIds, blockedContainers, blockedEvents);
    };

    for (let item = nextItem(); item && !queue.stopped; item = nextItem()) {
      const id = item.request.body.eventId;
      const request = item.request.actor
        ? item.request
        : { ...item.request, actor: queue.owner };
      const wasAttempted = item.attempted === true;

      // Mark attempted before sending (falling back to memory if storage is full) so closing or a drop stays safe.
      const attemptedAt = wasAttempted
        ? item.attemptedAt
        : queue.markAttemptedInPass(id);

      queue.sendingEventId = id;
      let outcome: Outcome;
      try {
        outcome = await args.send(request);
      } finally {
        if (queue.sendingEventId === id) {
          queue.sendingEventId = null;
        }
      }

      if (outcome.kind === "stored") {
        anySucceededThisPass = true;
        queue.clearFresh(id);
        queue.applyStoredToCachedContainers(request, attemptedAt);
        queue.removeInPass([id]);
        settleWaiter(queue, id, outcome);
        notifyQueueListeners();
        if (queue.stopped) {
          return;
        }
      } else if (queue.stopped) {
        queue.clearAllFresh();
        if (outcome.kind === "unreachable") {
          settleAllWaiters(queue, (eventId) => ({ kind: "queued", eventId }));
        } else {
          settleAllWaiters(queue, () => ({ kind: "signedOut" }));
        }
        return;
      } else if (outcome.kind === "unreachable") {
        if (!wasAttempted && consumeCertainlyNotSent(id)) {
          queue.clearAttemptedInPass(id);
        }
        queue.clearAllFresh();
        settleAllWaiters(queue, (eventId) => ({ kind: "queued", eventId }));
        notifyQueueListeners();
        return;
      } else if (outcome.kind === "signedOut") {
        if (!wasAttempted && consumeCertainlyNotSent(id)) {
          queue.clearAttemptedInPass(id);
        }
        queue.clearAllFresh();
        settleAllWaiters(queue, () => ({ kind: "signedOut" }));
        notifyQueueListeners();
        return;
      } else if (outcome.kind === "serverError") {
        queue.clearFresh(id);
        skippedIds.add(id);
        blockedEvents.add(id);
        const container = containerScope(item.request);
        if (container) {
          blockedContainers.add(container);
        }
        serverErroredThisPass.push({
          ...item,
          attempted: true,
          attemptedAt,
        });

        // After two 500s with nothing succeeding yet, probe health once if available:
        // only a real outage stops the pass early; a healthy server carries on to other trays.
        if (
          serverErroredThisPass.length === 2 &&
          !anySucceededThisPass &&
          args.isHealthy
        ) {
          const healthy = await checkHealthy();
          if (queue.stopped) {
            return;
          }
          if (!healthy) {
            settleAllWaiters(queue, (eventId) => ({ kind: "queued", eventId }));
            notifyQueueListeners();
            return;
          }
        }
      } else {
        queue.clearFresh(id);
        skippedIds.add(id);
        // Only drop a queued item and its pending undo when we know for certain nothing was stored:
        // IdInUse means the eventId is already stored, and a 400 after a prior attempt does not prove otherwise.
        const provenUnsaved =
          (outcome.kind === "refused" && outcome.problem !== "IdInUse") ||
          (outcome.kind === "rejected" && !wasAttempted);
        const pendingUndo = queue.findUndoFor(id);
        const waiter = queueWaiters.get(queue)?.get(id);
        const container = containerScope(item.request);

        if (pendingUndo && provenUnsaved) {
          const undoId = pendingUndo.request.body.eventId;
          skippedIds.add(undoId);
          queue.clearFresh(undoId);
          queue.removeInPass([id, undoId]);
          settleWaiter(queue, id, outcome);
          settleWaiter(queue, undoId, { kind: "stored", eventId: undoId });
        } else if (!pendingUndo && waiter?.canShowRefusal() && provenUnsaved) {
          queue.removeInPass([id]);
          settleWaiter(queue, id, outcome);
        } else {
          // Kept where the person can see it; if it may have been stored, keep dependent work waiting behind it.
          if (!provenUnsaved) {
            blockedEvents.add(id);
            if (container) {
              blockedContainers.add(container);
            }
          }
          queue.failInPass(
            { ...item, attempted: true, attemptedAt },
            args.explain(outcome, item.request.url),
            {
              blocksFollowUps: !provenUnsaved,
              keepAttempted: !provenUnsaved,
            },
          );
          settleWaiter(queue, id, outcome);
        }
        notifyQueueListeners();
      }
    }

    if (serverErroredThisPass.length > 0 && !queue.stopped) {
      const shouldCount =
        anySucceededThisPass ||
        (args.isHealthy
          ? await checkHealthy()
          : serverErroredThisPass.length === 1);
      if (queue.stopped) {
        return;
      }
      for (const errored of serverErroredThisPass) {
        const id = errored.request.body.eventId;
        if (!shouldCount) {
          settleWaiter(queue, id, { kind: "queued", eventId: id });
          continue;
        }
        const attempts = (errored.serverErrors ?? 0) + 1;
        if (attempts >= maxServerErrors) {
          // A 500 never proves nothing was stored: set aside with any undo still waiting behind it.
          queue.failInPass(
            errored,
            args.explain({ kind: "serverError" }, errored.request.url),
            {
              serverError: true,
              blocksFollowUps: true,
            },
          );
          settleWaiter(queue, id, { kind: "serverError" });
        } else {
          queue.recordServerErrorInPass(id, attempts);
          settleWaiter(queue, id, { kind: "queued", eventId: id });
        }
      }
      notifyQueueListeners();
    }
  };

  const task = (async () => {
    let currentArgs: FlushArgs = { send, explain, isHealthy };
    try {
      while (!queue.stopped) {
        pendingFlush.delete(queue);
        const args = currentArgs;
        await withQueueLock(queue.owner, () => runPass(args));
        const next = pendingFlush.get(queue);
        if (!next) {
          break;
        }
        currentArgs = next;
      }
    } finally {
      finished = true;
      pendingFlush.delete(queue);
      flushing.delete(queue);
      const failedById = new Map(queue.failed.map((f) => [f.eventId, f]));
      settleAllWaiters(queue, (eventId) => {
        if (queue.stopped) {
          return { kind: "signedOut" };
        }
        if (queue.has(eventId)) {
          return { kind: "queued", eventId };
        }
        const failed = failedById.get(eventId);
        if (failed) {
          return failed.serverError
            ? { kind: "serverError" }
            : { kind: "refused", problem: "conflict" };
        }
        return { kind: "stored", eventId };
      });
    }
  })();

  if (!finished) {
    flushing.set(queue, task);
  }
  return task;
}

let active: WorkQueue | null = null;

/** Stops background flushing while keeping the queue bound to the signed-in person on screen. */
export function pauseQueue() {
  if (active) {
    active.stopped = true;
    active.clearAllFresh();
  }
}

/** Resumes flushing for the signed-in person when Home remains mounted (for example after a 502 on /api/account/me). */
export function resumeQueue(owner: string, name?: string): WorkQueue {
  if (active && active.owner === owner) {
    active.stopped = false;
    notifyQueueListeners();
    return active;
  }
  return useQueue(owner, name);
}

/** The person whose queue is currently active on this screen, if any. */
export function activeOwner(): string | null {
  return active?.owner ?? null;
}

export function stopQueue(expected?: WorkQueue) {
  const target = expected ?? active;
  if (target) {
    target.stopped = true;
    target.clearAllFresh();
    target.clearFullStorageIdentities();
  }
  if (!expected || active === expected) {
    active = null;
  }
}

/** Clears screen-scoped full-storage retry keys when an action screen closes. */
export function clearFullStorageRetryKeys(keys: Iterable<string>) {
  active?.clearFullStorageIdentities(keys);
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
): { owner: string; name: string | null; count: number }[] {
  const found: { owner: string; name: string | null; count: number }[] = [];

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
          name: store.getItem(nameKey(owner)),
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
export function pendingForContainer(
  containerId: string,
  cachedAt?: number,
): WorkRequest[] {
  return active?.pendingForContainer(containerId, cachedAt) ?? [];
}

/** Waiting work for one tray that may or may not already be in a cached snapshot. */
export function uncertainForContainer(
  containerId: string,
  cachedAt?: number,
): number {
  return active?.uncertainForContainer(containerId, cachedAt) ?? 0;
}

/** Waiting items affecting one tray, for whoever is signed in. */
export function waitingCountForContainer(containerId: string): number {
  return active?.waitingCountForContainer(containerId) ?? 0;
}

/** Failed items for one tray that may have reached the server, for whoever is signed in. */
export function uncertainFailedForContainer(containerId: string): number {
  return active?.uncertainFailedForContainer(containerId) ?? 0;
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
export function recordForCurrentPerson(options?: RecordWorkOptions) {
  const originating = active;
  return (item: WorkRequest, description?: string): Promise<Outcome> =>
    active === originating
      ? recordWork(item, description, options)
      : Promise.resolve({ kind: "signedOut" });
}

function enqueueAndFlush(
  originating: WorkQueue,
  bound: WorkRequest,
  description?: string,
  delayBanner = false,
  options?: RecordWorkOptions,
): Promise<Outcome> {
  const eventId = bound.body.eventId;
  try {
    originating.add(bound, description);
  } catch {
    return Promise.resolve({ kind: "storageFailed" });
  }
  if (originating.stopped) {
    notifyQueueListeners();
    return Promise.resolve({ kind: "queued", eventId });
  }
  if (delayBanner) {
    originating.markFresh(eventId, notifyQueueListeners);
  }
  notifyQueueListeners();

  const wait = new Promise<Outcome>((resolve) => {
    waitersFor(originating).set(eventId, {
      resolve,
      canShowRefusal: options?.canShowRefusal ?? (() => false),
    });
  });
  void flush(originating, submit, outcomeProblem, probeServerHealthy);
  return wait;
}

/**
 * Undoes a piece of work safely. Unsent queued work is removed locally; if it is already on its way
 * to the server (or already stored), an undo is queued behind it so the server never keeps it.
 */
export async function undoWork(
  eventId: string,
  description?: string,
  options?: UndoWorkOptions,
): Promise<Outcome> {
  const originating = active;
  const inferredContainer =
    options?.containerId ??
    (originating?.findRequest(eventId)
      ? (containerScope(originating.findRequest(eventId)!) ?? undefined)
      : undefined);

  if (originating && originating.has(eventId)) {
    if (!originating.mayHaveReachedServer(eventId)) {
      try {
        originating.clearFresh(eventId);
        originating.remove(eventId);
      } catch {
        return { kind: "storageFailed" };
      }
      notifyQueueListeners();
      return { kind: "stored", eventId };
    }

    const undoRequest: WorkRequest = {
      ...work.undo(eventId, inferredContainer),
      actor: originating.owner,
    };
    return enqueueAndFlush(
      originating,
      undoRequest,
      description,
      true,
      options,
    );
  }

  return recordWork(
    work.undo(eventId, inferredContainer),
    description,
    options,
  );
}

/**
 * Keeps work on this device before sending it, then sends waiting work in order through
 * a single sender so closing the app mid-save never loses it and new work never overtakes older work.
 */
export async function recordWork(
  item: WorkRequest,
  description?: string,
  options?: RecordWorkOptions,
): Promise<Outcome> {
  const originating = active;
  const bound: WorkRequest =
    originating && !item.actor ? { ...item, actor: originating.owner } : item;

  if (!originating) {
    return submit(bound);
  }

  const eventId = bound.body.eventId;
  try {
    originating.add(bound, description);
  } catch {
    // Device storage is full: never overtake waiting or blocked work, and never send while paused.
    if (
      originating.stopped ||
      originating.waiting > 0 ||
      originating.isBlockedByFailed(bound)
    ) {
      return { kind: "storageFailed" };
    }
    const retryKey = canonicalWorkKey(bound);
    const prior = originating.getFullStorageIdentity(retryKey);
    const toSend: WorkRequest = prior
      ? {
          ...bound,
          body: {
            ...bound.body,
            eventId: prior.eventId,
            occurredAt: prior.occurredAt,
          },
        }
      : bound;
    const direct = await submit(toSend);
    if (direct.kind === "unreachable") {
      if (consumeCertainlyNotSent(toSend.body.eventId)) {
        if (!prior) {
          originating.clearFullStorageIdentity(retryKey);
        }
        return { kind: "storageFailed" };
      }
      originating.rememberFullStorageIdentity(
        retryKey,
        toSend.body.eventId,
        toSend.body.occurredAt,
      );
      options?.onFullStorageRetryKey?.(retryKey);
      return { kind: "storageUncertain" };
    }
    if (direct.kind === "serverError") {
      originating.rememberFullStorageIdentity(
        retryKey,
        toSend.body.eventId,
        toSend.body.occurredAt,
      );
      options?.onFullStorageRetryKey?.(retryKey);
      return direct;
    }
    const definite =
      direct.kind === "stored" ||
      (direct.kind === "refused" && direct.problem !== "IdInUse") ||
      (direct.kind === "rejected" && !prior);
    if (definite) {
      originating.clearFullStorageIdentity(retryKey);
    }
    return direct;
  }

  if (originating.stopped) {
    notifyQueueListeners();
    return { kind: "queued", eventId };
  }

  originating.markFresh(eventId, notifyQueueListeners);
  notifyQueueListeners();

  const wait = new Promise<Outcome>((resolve) => {
    waitersFor(originating).set(eventId, {
      resolve,
      canShowRefusal: options?.canShowRefusal ?? (() => false),
    });
  });
  void flush(originating, submit, outcomeProblem, probeServerHealthy);
  return wait;
}
