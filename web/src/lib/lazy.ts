import {
  getActiveServiceWorker,
  sendServiceWorkerMessage,
} from "./appUpdate.svelte";

export type LazyLoader<C> = () => Promise<{ default: C }>;

const reopenAttemptKey = "hortiplanner.reopenAttempt";
const reopenLoopWindowMs = 15_000;
const versionCheckTimeoutMs = 5_000;
// On a weak signal the files keep arriving after this, so pressing again finds them stored.
const stageLatestTimeoutMs = 30_000;

const loadedCache = new WeakMap<LazyLoader<unknown>, unknown>();

/** Returns a previously loaded component immediately so repeat visits never flash a loading state. */
export function peekLazy<C>(load: LazyLoader<C>): C | null {
  return (
    (loadedCache.get(load as LazyLoader<unknown>) as C | undefined) ?? null
  );
}

/** Loads a split screen chunk and remembers it for the rest of this session. */
export async function loadLazy<C>(load: LazyLoader<C>): Promise<C> {
  const cached = peekLazy(load);
  if (cached !== null) {
    return cached;
  }
  const mod = await load();
  loadedCache.set(load as LazyLoader<unknown>, mod.default);
  return mod.default;
}

const staleChunkPatterns = [
  /ChunkLoadError/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
  /Failed to load module script/i,
  /Unable to preload CSS/i,
  /Loading chunk [\w-]+ failed/i,
];

/** True when a dynamic import failed because a new release replaced an old hashed file. */
export function isStaleChunkError(error: unknown): boolean {
  if (!error) return false;
  const name =
    typeof error === "object" && "name" in error
      ? String((error as { name?: unknown }).name ?? "")
      : "";
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : typeof error === "object" && "message" in error
          ? String((error as { message?: unknown }).message ?? "")
          : String(error);
  const combined = `${name} ${message}`;
  return staleChunkPatterns.some((pattern) => pattern.test(combined));
}

export function reloadForUpdate(): void {
  window.location.reload();
}

/** Extracts sorted unique /assets/* script and stylesheet pathnames from an HTML string. */
export function extractEntryAssetsFromHtml(html: string): string[] {
  const assets = new Set<string>();
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    assets.add(match[1]);
  }
  return [...assets].sort();
}

/** Returns the sorted unique /assets/* script and stylesheet pathnames currently loaded in the document. */
export function currentPageEntryAssets(
  doc: Document | undefined = typeof document === "undefined"
    ? undefined
    : document,
): string[] {
  if (!doc) {
    return [];
  }
  const assets = new Set<string>();
  const origin =
    typeof location !== "undefined" ? location.origin : "http://localhost";
  for (const el of doc.querySelectorAll(
    'script[src], link[rel="stylesheet"][href]',
  )) {
    const raw =
      el.tagName === "SCRIPT"
        ? el.getAttribute("src")
        : el.getAttribute("href");
    if (!raw) {
      continue;
    }
    try {
      const parsed = new URL(raw, origin);
      if (parsed.pathname.startsWith("/assets/")) {
        assets.add(parsed.pathname);
      }
    } catch {
      // Ignore malformed URLs.
    }
  }
  return [...assets].sort();
}

export function entryAssetsDiffer(
  running: readonly string[],
  candidate: readonly string[],
): boolean {
  if (running.length === 0 || candidate.length === 0) {
    return false;
  }
  const runningSet = new Set(running);
  const candidateSet = new Set(candidate);
  // Every entry JS/CSS asset in the stored or live index.html must already be loaded in the running page.
  for (const asset of candidateSet) {
    if (!runningSet.has(asset)) {
      return true;
    }
  }
  // Every module script in the running page must still be present in the candidate index.html.
  // Extra stylesheets injected dynamically by Vite when opening lazy screens (such as Overview or StartBatch)
  // are not part of index.html and must not be mistaken for a different release.
  for (const asset of runningSet) {
    if (!asset.endsWith(".css") && !candidateSet.has(asset)) {
      return true;
    }
  }
  return false;
}

/** Fetches the server's live /index.html (bypassing browser and service-worker caches) to inspect its asset hashes. */
export async function fetchServerEntryAssets(options?: {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<string[] | null> {
  const fetchFn = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? versionCheckTimeoutMs;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn("/index.html?hortiplanner_version_check=1", {
      cache: "no-store",
      credentials: "same-origin",
      headers: { Accept: "text/html" },
      signal: controller.signal,
    });
    if (!res.ok) {
      return null;
    }
    const contentType = res.headers.get("content-type") ?? "";
    if (contentType && !contentType.includes("html")) {
      return null;
    }
    const html = await res.text();
    const assets = extractEntryAssetsFromHtml(html);
    return assets.length > 0 ? assets : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type ChunkLoadFailure = "stale" | "unavailable" | "offline";

/**
 * Tells apart a genuine app update from a lost signal or transient server fault.
 * Browser dynamic-import errors use the same words for all three, so we ask the server for its live page
 * and compare its asset hashes with the running version before claiming Hortiplanner has been updated.
 */
export async function classifyChunkLoadFailure(
  error: unknown,
  options?: { fetchImpl?: typeof fetch; timeoutMs?: number },
): Promise<ChunkLoadFailure> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "offline";
  }
  if (!isStaleChunkError(error)) {
    return "unavailable";
  }
  const running = currentPageEntryAssets();
  if (running.length === 0) {
    return "unavailable";
  }
  const live = await fetchServerEntryAssets(options);
  if (live !== null && entryAssetsDiffer(running, live)) {
    return "stale";
  }
  return "unavailable";
}

function alreadyReopenedSameVersion(runningKey: string): boolean {
  if (!runningKey || typeof sessionStorage === "undefined") {
    return false;
  }
  try {
    const raw = sessionStorage.getItem(reopenAttemptKey);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { key?: string; at?: number };
    return (
      parsed.key === runningKey &&
      typeof parsed.at === "number" &&
      Date.now() - parsed.at < reopenLoopWindowMs
    );
  } catch {
    return false;
  }
}

function recordReopenAttempt(runningKey: string): void {
  if (!runningKey || typeof sessionStorage === "undefined") {
    return;
  }
  try {
    sessionStorage.setItem(
      reopenAttemptKey,
      JSON.stringify({ key: runningKey, at: Date.now() }),
    );
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

/**
 * Stages the latest release via the service worker (or verifies the server's live page when no worker is active)
 * before reloading, so Reopen never lands back on the old cached copy or loops.
 */
export async function reopenForUpdate(options?: {
  reload?: () => void;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<{ ok: boolean }> {
  const running = currentPageEntryAssets();
  const entryScripts = running.filter((asset) => !asset.endsWith(".css"));
  const runningKey = (entryScripts.length > 0 ? entryScripts : running).join(
    "|",
  );
  if (alreadyReopenedSameVersion(runningKey)) {
    return { ok: false };
  }

  const worker = await getActiveServiceWorker();
  if (worker) {
    const reply = await sendServiceWorkerMessage<{
      ok?: boolean;
      entryAssets?: string[];
    }>(
      worker,
      { type: "hortiplanner:stage-latest" },
      options?.timeoutMs ?? stageLatestTimeoutMs,
    );
    if (!reply?.ok) {
      return { ok: false };
    }
    const staged = Array.isArray(reply.entryAssets) ? reply.entryAssets : [];
    if (
      running.length > 0 &&
      staged.length > 0 &&
      !entryAssetsDiffer(running, staged)
    ) {
      return { ok: false };
    }
  } else {
    const live = await fetchServerEntryAssets({
      fetchImpl: options?.fetchImpl,
      timeoutMs: options?.timeoutMs,
    });
    if (!live) {
      return { ok: false };
    }
    if (running.length > 0 && !entryAssetsDiffer(running, live)) {
      return { ok: false };
    }
  }

  recordReopenAttempt(runningKey);
  (options?.reload ?? reloadForUpdate)();
  return { ok: true };
}
