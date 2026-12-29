import { i18n } from "./i18n";
import { retainIdentity, type Outcome, type WorkRequest } from "./work";

interface StoredIdentity {
  eventId: string;
  occurredAt: string;
  attempted: boolean;
  savedAt: number;
}

export interface PreparePendingOptions {
  /**
   * When true (such as an active StartBatch draft), keep inMemory across edits
   * on that screen even when details change to a different key.
   * Otherwise inMemory is used only when storage could not be written.
   */
  keepDraft?: boolean;
}

export interface RecentBatchMatch {
  eventId: string;
  labelCode?: string;
  batchId?: string;
  containerId?: string;
  quantity?: number;
}

export type RecentBatchLookup =
  | { status: "found"; batch: RecentBatchMatch }
  | { status: "notFound" }
  | { status: "error" };

export type RecentEntry = {
  id: string;
  labelCode?: string | null;
  containerId?: string | null;
  lines?: readonly {
    batchId?: string | null;
    quantityChange?: number | string | null;
  }[];
};

const keyPrefix = "hortiplanner.pendingBatches.";
/** Prune abandoned pending batch identities after a day so fresh work tomorrow starts cleanly. */
const maxAgeMs = 24 * 60 * 60_000;

/** In-memory fallback used ONLY when localStorage could not be written. */
const storageFallbackEntries = new Map<string, StoredIdentity>();

function storageKey(owner: string): string {
  return `${keyPrefix}${owner}`;
}

function fallbackKey(owner: string | null, key: string): string {
  return `${owner ?? ""}\0${key}`;
}

function isFresh(entry: StoredIdentity): boolean {
  return entry.savedAt >= Date.now() - maxAgeMs;
}

function storageIsReadable(owner: string | null): boolean {
  if (!owner) {
    return false;
  }
  try {
    localStorage.getItem(storageKey(owner));
    return true;
  } catch {
    return false;
  }
}

function readAll(owner: string | null): Record<string, StoredIdentity> {
  if (!owner) {
    return {};
  }
  try {
    const raw = localStorage.getItem(storageKey(owner));
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const valid: Record<string, StoredIdentity> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (
        v &&
        typeof v === "object" &&
        typeof (v as StoredIdentity).eventId === "string" &&
        typeof (v as StoredIdentity).occurredAt === "string" &&
        typeof (v as StoredIdentity).savedAt === "number" &&
        isFresh(v as StoredIdentity)
      ) {
        valid[k] = v as StoredIdentity;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function writeAll(
  owner: string | null,
  entries: Record<string, StoredIdentity>,
): boolean {
  if (!owner) {
    return false;
  }
  try {
    if (Object.keys(entries).length === 0) {
      localStorage.removeItem(storageKey(owner));
    } else {
      localStorage.setItem(storageKey(owner), JSON.stringify(entries));
    }
    return true;
  } catch {
    // Full or unavailable storage: caller falls back to in-memory identity for this screen.
    return false;
  }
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

function canonicalBatchDetails(request: WorkRequest): string {
  const details = { ...(request.body as Record<string, unknown>) };
  delete details.eventId;
  delete details.occurredAt;
  return JSON.stringify(canonicalValue(details));
}

/** Deterministic key for a StartBatch submission so reloads and re-entries keep the same eventId. */
export function stableBatchKey(
  request: WorkRequest,
  startedOn?: string,
): string {
  return `start:${request.url}:${startedOn ?? ""}:${canonicalBatchDetails(request)}`;
}

/**
 * Deterministic key for a "Do it again" batch repeat so pressing Do it again on either
 * the original card or a newly committed copy resolves the same unresolved eventId.
 */
export function stableRepeatKey(request: WorkRequest): string {
  return `repeat:${request.url}:${canonicalBatchDetails(request)}`;
}

/** Looks up a batch event in Recent, distinguishing found, not found, and lookup failure. */
export async function findRecentBatchByEvent(
  eventId: string,
  loadRecent: () => Promise<readonly RecentEntry[] | null | undefined>,
): Promise<RecentBatchLookup> {
  try {
    const actions = await loadRecent();
    if (!actions) {
      return { status: "error" };
    }
    const found = actions.find((entry) => entry.id === eventId);
    if (!found) {
      return { status: "notFound" };
    }
    const rawQty = found.lines?.[0]?.quantityChange;
    const parsedQty = rawQty != null ? Number(rawQty) : NaN;
    return {
      status: "found",
      batch: {
        eventId,
        labelCode: found.labelCode ?? undefined,
        batchId: found.lines?.[0]?.batchId ?? undefined,
        containerId: found.containerId ?? undefined,
        quantity:
          Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : undefined,
      },
    };
  } catch {
    return { status: "error" };
  }
}

/** Localised notice when an edited batch draft was already saved in its earlier form. */
export function alreadySavedBatchMessage(batch: RecentBatchMatch): string {
  const m = i18n.m.work.startBatch;
  if (batch.quantity && batch.quantity > 0) {
    return i18n.plural(m.alreadySavedWithCount, batch.quantity);
  }
  return m.alreadySavedPlain;
}

/**
 * After an uncertain batch reply (500 or unreachable), checks Recent to see if the server
 * already stored that eventId so the screen can confirm success in place of an error.
 */
export async function confirmFromRecent(
  eventId: string,
  loadRecent: () => Promise<readonly RecentEntry[] | null | undefined>,
): Promise<Extract<Outcome, { kind: "stored" }> | null> {
  const lookup = await findRecentBatchByEvent(eventId, loadRecent);
  if (lookup.status !== "found") {
    return null;
  }
  return {
    kind: "stored",
    eventId,
    labelCode: lookup.batch.labelCode,
    batchId: lookup.batch.batchId,
    containerId: lookup.batch.containerId,
  };
}

/** Reads any unexpired pending identity for this key without mutating storage. */
export function peekPendingIdentity(
  owner: string | null,
  key: string,
): { eventId: string; occurredAt: string; savedAt: number } | null {
  const stored = readAll(owner)[key];
  if (stored) {
    return {
      eventId: stored.eventId,
      occurredAt: stored.occurredAt,
      savedAt: stored.savedAt,
    };
  }
  const fb = storageFallbackEntries.get(fallbackKey(owner, key));
  if (fb) {
    if (isFresh(fb)) {
      return {
        eventId: fb.eventId,
        occurredAt: fb.occurredAt,
        savedAt: fb.savedAt,
      };
    }
    storageFallbackEntries.delete(fallbackKey(owner, key));
  }
  return null;
}

/** Clears every stored and fallback key holding this eventId so later separate batches start fresh. */
export function clearPendingEventId(owner: string | null, eventId: string) {
  const entries = readAll(owner);
  let changed = false;
  for (const [k, v] of Object.entries(entries)) {
    if (v.eventId === eventId) {
      delete entries[k];
      changed = true;
    }
  }
  if (changed) {
    writeAll(owner, entries);
  }
  const prefix = `${owner ?? ""}\0`;
  for (const [fk, v] of [...storageFallbackEntries.entries()]) {
    if (fk.startsWith(prefix) && v.eventId === eventId) {
      storageFallbackEntries.delete(fk);
    }
  }
}

/**
 * Reuses any stored identity for this batch request and persists it BEFORE sending,
 * so a 500, leaving the screen mid-save, or a reload never generates a second eventId.
 * Retrying preserves the original savedAt timestamp so stale entries still expire after 24 hours.
 */
export function preparePendingRequest(
  owner: string | null,
  key: string,
  base: WorkRequest,
  inMemory: WorkRequest | null = null,
  options?: PreparePendingOptions,
): { request: WorkRequest; wasAttempted: boolean } {
  const entries = readAll(owner);
  const stored = entries[key];
  const fbKey = fallbackKey(owner, key);
  const rawFallback = storageFallbackEntries.get(fbKey);
  const fallback =
    rawFallback && isFresh(rawFallback) ? rawFallback : undefined;
  if (rawFallback && !fallback) {
    storageFallbackEntries.delete(fbKey);
  }

  let previous: WorkRequest | null = null;
  let firstSavedAt: number | undefined;
  let wasAttempted = false;

  if (stored) {
    previous = {
      url: base.url,
      body: { eventId: stored.eventId, occurredAt: stored.occurredAt },
    };
    firstSavedAt = stored.savedAt;
    wasAttempted = Boolean(stored.attempted);
  } else if (options?.keepDraft && inMemory) {
    previous = inMemory;
    wasAttempted = true;
    const existingByEvent = Object.values(entries).find(
      (entry) => entry.eventId === inMemory.body.eventId,
    );
    firstSavedAt = existingByEvent?.savedAt;
  } else if (fallback) {
    previous = {
      url: base.url,
      body: { eventId: fallback.eventId, occurredAt: fallback.occurredAt },
    };
    firstSavedAt = fallback.savedAt;
    wasAttempted = Boolean(fallback.attempted);
  } else if (inMemory && !storageIsReadable(owner)) {
    previous = inMemory;
    wasAttempted = true;
  }

  const request = retainIdentity(base, previous);
  const record: StoredIdentity = {
    eventId: request.body.eventId,
    occurredAt: request.body.occurredAt,
    attempted: true,
    savedAt: firstSavedAt ?? Date.now(),
  };

  entries[key] = record;
  if (writeAll(owner, entries)) {
    storageFallbackEntries.delete(fbKey);
  } else {
    storageFallbackEntries.set(fbKey, record);
  }

  return { request, wasAttempted };
}

/**
 * Clears every persisted key holding this batch identity ONLY once the server has given
 * a definite answer (stored, a domain refusal other than IdInUse, or a first-attempt 400).
 * Returns true if cleared, false if the identity must be kept for safe retries.
 */
export function finishPendingRequest(
  owner: string | null,
  key: string,
  outcome: Outcome,
  wasAttempted: boolean,
  eventId?: string,
): boolean {
  const definite =
    outcome.kind === "stored" ||
    (outcome.kind === "refused" && outcome.problem !== "IdInUse") ||
    (outcome.kind === "rejected" && !wasAttempted);

  if (!definite) {
    return false;
  }

  const entries = readAll(owner);
  const targetEventId =
    eventId ??
    (outcome.kind === "stored" ? outcome.eventId : undefined) ??
    entries[key]?.eventId ??
    storageFallbackEntries.get(fallbackKey(owner, key))?.eventId;

  let changed = false;
  if (key in entries) {
    delete entries[key];
    changed = true;
  }
  if (targetEventId) {
    for (const [k, v] of Object.entries(entries)) {
      if (v.eventId === targetEventId) {
        delete entries[k];
        changed = true;
      }
    }
  }
  if (changed) {
    writeAll(owner, entries);
  }

  storageFallbackEntries.delete(fallbackKey(owner, key));
  if (targetEventId) {
    const prefix = `${owner ?? ""}\0`;
    for (const [fk, v] of [...storageFallbackEntries.entries()]) {
      if (fk.startsWith(prefix) && v.eventId === targetEventId) {
        storageFallbackEntries.delete(fk);
      }
    }
  }
  return true;
}
