// Lets the app open with no signal. Recording is handled by the work queue, so the API is never cached here.
// Opening a page returns the active cached release straight away and checks for a new release in the background.
// Each release is staged in its own cache and only promoted once the HTML and every needed asset are stored,
// so an interrupted update never leaves the offline shell pointing at missing hashed files.
const metaCacheName = "hortiplanner-meta";
const guidesCacheName = "hortiplanner-guides";
const activeReleaseUrl = "/__hortiplanner_active_release__";
const previousReleaseUrl = "/__hortiplanner_previous_release__";
const languageMetaUrl = "/__hortiplanner_language__";
const localeManifestUrl = "/locale-manifest.json";
const releasePrefix = "hortiplanner-rel-";
const stagingPrefix = "hortiplanner-stage-";
// Written last into a release's cache, so a copy that was cut short is never taken for a whole release.
const completeUrl = "/__hortiplanner_release_complete__";
// One update per release at a time, however many pages open meanwhile.
const inFlight = new Map();

const pageTimeoutMs = 4000;
const assetTimeoutMs = 10000;
// Every file of a new release is asked for at once, so on a weak signal most of this is spent waiting its turn.
const stageFileTimeoutMs = 60000;

const coreStaticAssets = ["/manifest.webmanifest"];
// Cached in the background after activation so first open isn't held up by reference photos.
const guideAssets = [
  "/guides/xylella/oleander-leaf-scorch.jpg",
  "/guides/xylella/olive-dieback.jpg",
  "/guides/xylella/meadow-froghopper.jpg",
];

async function isComplete(name) {
  if (!(await caches.has(name))) {
    return false;
  }
  const cache = await caches.open(name);
  return (await cache.match(completeUrl)) !== undefined;
}

function offlineResponse() {
  return new Response("Offline", {
    status: 503,
    statusText: "Service Unavailable",
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function extractEntryAssets(html) {
  const assets = new Set();
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    assets.add(match[1]);
  }
  return [...assets].sort();
}

function extractAssets(html, extraAssets = []) {
  const assets = new Set(coreStaticAssets);
  for (const asset of extractEntryAssets(html)) {
    assets.add(asset);
  }
  for (const asset of extraAssets) {
    if (typeof asset === "string" && asset.startsWith("/assets/")) {
      assets.add(asset);
    }
  }
  return [...assets].sort();
}

async function storedEntryAssetsFor(releaseName) {
  if (!releaseName || !(await caches.has(releaseName))) {
    return [];
  }
  const cache = await caches.open(releaseName);
  const cached = await cache.match("/index.html");
  if (!cached) {
    return [];
  }
  return extractEntryAssets(await cached.clone().text());
}

function releaseNameFor(assets) {
  let hash = 2166136261;
  const key = assets.join("|");
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${releasePrefix}${(hash >>> 0).toString(16)}`;
}

async function activeReleaseName() {
  const meta = await caches.open(metaCacheName);
  const stored = await meta.match(activeReleaseUrl);
  if (stored) {
    const name = (await stored.clone().text()).trim();
    if (name && (await isComplete(name))) {
      return name;
    }
  }

  for (const name of await caches.keys()) {
    if (name.startsWith(releasePrefix) && (await isComplete(name))) {
      return name;
    }
  }
  return null;
}

async function previousReleaseName(active) {
  const meta = await caches.open(metaCacheName);
  const stored = await meta.match(previousReleaseUrl);
  if (stored) {
    const name = (await stored.clone().text()).trim();
    if (name && name !== active && (await isComplete(name))) {
      return name;
    }
  }
  return null;
}

async function savedLocale() {
  const meta = await caches.open(metaCacheName);
  const stored = await meta.match(languageMetaUrl);
  if (!stored) {
    return null;
  }
  const code = (await stored.clone().text()).trim().toLowerCase();
  return /^[a-z]{2}$/.test(code) ? code : null;
}

async function saveLocale(code) {
  if (typeof code !== "string" || !/^[a-z]{2}$/.test(code)) {
    return;
  }
  const meta = await caches.open(metaCacheName);
  await meta.put(languageMetaUrl, new Response(code));
}

function localeChunksFrom(manifest, code) {
  if (!manifest || !code || code === "en") {
    return [];
  }
  const list = manifest[code];
  if (!Array.isArray(list)) {
    return [];
  }
  return list.filter(
    (item) => typeof item === "string" && item.startsWith("/assets/"),
  );
}

async function fetchLocaleManifest() {
  try {
    return await fetchWithinTime(
      localeManifestUrl,
      { cache: "no-cache" },
      stageFileTimeoutMs,
      (res) => {
        if (!res.ok) {
          return null;
        }
        return res.json().catch(() => null);
      },
    );
  } catch {
    return null;
  }
}

async function cacheChosenLocaleInRelease(releaseName, locale) {
  if (!releaseName || !locale || locale === "en") {
    return;
  }
  const cache = await caches.open(releaseName);
  let manifest = null;
  const cachedManifest = await cache.match(localeManifestUrl);
  if (cachedManifest) {
    manifest = await cachedManifest
      .clone()
      .json()
      .catch(() => null);
  }
  if (!manifest) {
    manifest = await fetchLocaleManifest();
    if (manifest) {
      await cache
        .put(
          localeManifestUrl,
          new Response(JSON.stringify(manifest), {
            headers: { "Content-Type": "application/json" },
          }),
        )
        .catch(() => {});
    }
  }
  const chunks = localeChunksFrom(manifest, locale);
  await Promise.all(
    chunks.map(async (chunk) => {
      if (await cache.match(chunk)) {
        return;
      }
      await fetchWithinTime(
        chunk,
        { cache: "default" },
        stageFileTimeoutMs,
        (res) => (res.ok ? cache.put(chunk, res) : undefined),
      ).catch(() => {});
    }),
  );
}

async function pruneOldCaches(keepNames) {
  const keep = new Set(keepNames.filter(Boolean));
  const names = await caches.keys();
  await Promise.all(
    names
      .filter(
        (name) =>
          name !== metaCacheName &&
          name !== guidesCacheName &&
          !keep.has(name) &&
          !name.startsWith(stagingPrefix),
      )
      .map((name) => caches.delete(name)),
  );
}

async function promoteRelease(targetName, previousActive, notifyIfChanged) {
  const meta = await caches.open(metaCacheName);
  let keepPrevious;
  if (previousActive && previousActive !== targetName) {
    keepPrevious = previousActive;
    await meta.put(previousReleaseUrl, new Response(previousActive));
  } else {
    keepPrevious = await previousReleaseName(targetName);
  }
  await meta.put(activeReleaseUrl, new Response(targetName));
  await pruneOldCaches([targetName, keepPrevious]);
  if (notifyIfChanged && previousActive && previousActive !== targetName) {
    await notifyClientsUpdateReady(targetName);
  }
}

/** Fetches a file and hands it to `use`, giving up if the whole file hasn't arrived and been used in time. */
async function fetchWithinTime(url, options, ms, use) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      signal: controller.signal,
    });
    return await use(response);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchOfflineManifest() {
  const parsed = await fetchWithinTime(
    "/sw-assets.json",
    { cache: "no-cache" },
    stageFileTimeoutMs,
    (res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch /sw-assets.json: ${res.status}`);
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("json")) {
        throw new Error("Offline asset list was not JSON");
      }
      return res.json();
    },
  );
  if (!Array.isArray(parsed)) {
    throw new Error("Offline asset list was not an array");
  }
  const valid = parsed.filter(
    (item) => typeof item === "string" && item.startsWith("/assets/"),
  );
  if (valid.length === 0) {
    throw new Error("Offline asset list was empty");
  }
  return valid;
}

async function notifyClientsUpdateReady(releaseName) {
  if (!self.clients || typeof self.clients.matchAll !== "function") {
    return;
  }
  try {
    const entryAssets = await storedEntryAssetsFor(releaseName);
    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    });
    for (const client of windows) {
      client.postMessage({
        type: "hortiplanner:update-ready",
        release: releaseName,
        entryAssets,
      });
    }
  } catch {
    // Ignore client messaging failures; the next open will still load the new release.
  }
}

/** Stages a complete HTML + assets release atomically before promoting it as active. */
async function stageRelease(htmlResponse, options = {}) {
  const notifyIfChanged = Boolean(options.notifyIfChanged);
  const html = await htmlResponse.clone().text();
  const extraAssets = await fetchOfflineManifest();
  const assets = extractAssets(html, extraAssets);
  const targetName = releaseNameFor(assets);

  if (!inFlight.has(targetName)) {
    inFlight.set(
      targetName,
      stageReleaseNamed(
        htmlResponse,
        assets,
        targetName,
        notifyIfChanged,
      ).finally(() => inFlight.delete(targetName)),
    );
  }
  return inFlight.get(targetName);
}

async function stageReleaseNamed(
  htmlResponse,
  assets,
  targetName,
  notifyIfChanged,
) {
  const previousActive = await activeReleaseName();
  const locale = await savedLocale();
  if (await isComplete(targetName)) {
    await cacheChosenLocaleInRelease(targetName, locale).catch(() => {});
    await promoteRelease(targetName, previousActive, notifyIfChanged);
    return targetName;
  }

  // A copy cut short last time is thrown away and made again.
  await caches.delete(targetName);

  const stageName = `${stagingPrefix}${targetName.slice(releasePrefix.length)}-${Date.now()}`;
  const stage = await caches.open(stageName);

  try {
    await stage.put("/index.html", htmlResponse.clone());
    await Promise.all(
      assets.map(async (asset) => {
        // Hashed /assets/* files are immutable, so default cache mode reuses the browser HTTP cache without
        // downloading the same file twice on a fresh open.
        const cacheMode = asset.startsWith("/assets/") ? "default" : "no-cache";
        await fetchWithinTime(
          asset,
          { cache: cacheMode },
          stageFileTimeoutMs,
          (res) => {
            if (!res.ok) {
              throw new Error(`Failed to cache ${asset}: ${res.status}`);
            }
            return stage.put(asset, res);
          },
        );
      }),
    );

    if (locale && locale !== "en") {
      const localeManifest = await fetchLocaleManifest();
      if (localeManifest) {
        await stage.put(
          localeManifestUrl,
          new Response(JSON.stringify(localeManifest), {
            headers: { "Content-Type": "application/json" },
          }),
        );
        const localeChunks = localeChunksFrom(localeManifest, locale);
        await Promise.all(
          localeChunks.map(async (chunk) => {
            await fetchWithinTime(
              chunk,
              { cache: "default" },
              stageFileTimeoutMs,
              (res) => {
                if (!res.ok) {
                  throw new Error(`Failed to cache ${chunk}: ${res.status}`);
                }
                return stage.put(chunk, res);
              },
            );
          }),
        );
      }
    }

    const target = await caches.open(targetName);
    const keys = await stage.keys();
    try {
      await Promise.all(
        keys.map(async (req) => {
          const res = await stage.match(req);
          if (res) {
            await target.put(req, res);
          }
        }),
      );
      await target.put(completeUrl, new Response("complete"));
    } catch (error) {
      await caches.delete(targetName);
      throw error;
    }

    await promoteRelease(targetName, previousActive, notifyIfChanged);
    return targetName;
  } finally {
    await caches.delete(stageName);
  }
}

async function warmGuidesCache() {
  try {
    const cache = await caches.open(guidesCacheName);
    await Promise.all(
      guideAssets.map(async (asset) => {
        if (await cache.match(asset)) {
          return;
        }
        try {
          await fetchWithinTime(
            asset,
            { cache: "default" },
            stageFileTimeoutMs,
            (res) => (res.ok ? cache.put(asset, res) : undefined),
          );
        } catch {
          // Guide photos are best-effort; retry on a later open.
        }
      }),
    );
  } catch {
    // Ignore cache storage errors for optional reference photos.
  }
}

async function fetchLatestPage() {
  return fetchWithinTime(
    "/index.html",
    { cache: "no-cache" },
    stageFileTimeoutMs,
    async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch /index.html: ${res.status}`);
      }
      return new Response(await res.text(), {
        status: res.status,
        statusText: res.statusText,
        headers: res.headers,
      });
    },
  );
}

async function precache() {
  await stageRelease(await fetchLatestPage(), { notifyIfChanged: false });
}

async function cachedIndex() {
  const active = await activeReleaseName();
  if (active) {
    const cache = await caches.open(active);
    const cached = await cache.match("/index.html");
    if (cached) {
      return cached;
    }
  }
  return caches.match("/index.html");
}

function safeReferrer(referrer) {
  if (!referrer || referrer === "about:client") {
    return referrer;
  }
  try {
    return new URL(referrer).origin === self.location.origin
      ? referrer
      : undefined;
  } catch {
    return undefined;
  }
}

function fetchWithTimeout(request, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  const referrer = safeReferrer(request.referrer);
  return fetch(request.url, {
    method: request.method,
    headers: request.headers,
    cache: request.cache === "only-if-cached" ? "default" : request.cache,
    credentials: request.credentials || "same-origin",
    redirect: request.redirect,
    ...(referrer !== undefined ? { referrer } : {}),
    referrerPolicy: request.referrerPolicy,
    integrity: request.integrity,
    signal: controller.signal,
  }).finally(() => clearTimeout(timer));
}

async function revalidateRelease() {
  const release = await stageRelease(await fetchLatestPage(), {
    notifyIfChanged: true,
  });
  const entryAssets = await storedEntryAssetsFor(release);
  return { release, entryAssets };
}

async function openPage(request, keepAlive) {
  const cached = await cachedIndex();
  if (cached) {
    // Stale-while-revalidate: open immediately from the complete cached release and stage any newer release
    // quietly in the background without blocking or cutting across open work.
    keepAlive(revalidateRelease().catch(() => {}));
    return cached;
  }

  try {
    const response = await fetchWithTimeout(request, pageTimeoutMs);

    if (response.ok) {
      keepAlive(
        stageRelease(response.clone(), { notifyIfChanged: false }).catch(
          () => {},
        ),
      );
      return response;
    }

    if (response.status >= 500) {
      const fallback = await cachedIndex();
      if (fallback) {
        return fallback;
      }
    }

    return response;
  } catch {
    return (await cachedIndex()) ?? offlineResponse();
  }
}

async function fromCacheFirst(request) {
  const url = new URL(request.url);
  const active = await activeReleaseName();
  if (active) {
    const cache = await caches.open(active);
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
  }

  const previous = await previousReleaseName(active);
  if (previous) {
    const prevCache = await caches.open(previous);
    const cachedPrev = await prevCache.match(request);
    if (cachedPrev) {
      return cachedPrev;
    }
  }

  if (url.pathname.startsWith("/guides/")) {
    const guides = await caches.open(guidesCacheName);
    const cachedGuide = await guides.match(request);
    if (cachedGuide) {
      return cachedGuide;
    }
  }

  try {
    const response = await fetchWithTimeout(request, assetTimeoutMs);

    if (response.ok) {
      if (url.pathname.startsWith("/guides/")) {
        const guides = await caches.open(guidesCacheName);
        await guides.put(request, response.clone()).catch(() => {});
      } else if (active && url.pathname.startsWith("/assets/")) {
        const cache = await caches.open(active);
        await cache.put(request, response.clone()).catch(() => {});
      }
    }

    return response;
  } catch {
    return offlineResponse();
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

async function cleanOnActivate() {
  const active = await activeReleaseName();
  const previous = await previousReleaseName(active);
  const keep = new Set([active, previous].filter(Boolean));
  const names = await caches.keys();
  await Promise.all(
    names
      .filter(
        (name) =>
          name !== metaCacheName && name !== guidesCacheName && !keep.has(name),
      )
      .map((name) => caches.delete(name)),
  );
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    cleanOnActivate()
      .then(() => self.clients.claim())
      .then(() => {
        void warmGuidesCache();
      }),
  );
});

function replyToMessage(event, payload) {
  const port = event.ports && event.ports[0];
  if (port && typeof port.postMessage === "function") {
    port.postMessage(payload);
    return;
  }
  if (event.source && typeof event.source.postMessage === "function") {
    event.source.postMessage(payload);
  }
}

function entryAssetsDiffer(running, candidate) {
  if (running.length === 0 || candidate.length === 0) {
    return false;
  }
  const runningSet = new Set(running);
  const candidateSet = new Set(candidate);
  for (const asset of candidateSet) {
    if (!runningSet.has(asset)) {
      return true;
    }
  }
  // Ignore extra stylesheets injected dynamically by Vite for lazy screens.
  for (const asset of runningSet) {
    if (!asset.endsWith(".css") && !candidateSet.has(asset)) {
      return true;
    }
  }
  return false;
}

async function handleCheckUpdate(data) {
  const active = await activeReleaseName();
  const storedEntryAssets = active ? await storedEntryAssetsFor(active) : [];
  const runningEntryAssets = Array.isArray(data?.entryAssets)
    ? [...new Set(data.entryAssets.filter((x) => typeof x === "string"))].sort()
    : [];
  const updateReady = entryAssetsDiffer(runningEntryAssets, storedEntryAssets);
  return {
    updateReady,
    release: active,
    entryAssets: storedEntryAssets,
  };
}

self.addEventListener("message", (event) => {
  // Only Hortiplanner's own pages can reach its service worker, but say so rather than rely on it.
  if (event.origin && event.origin !== self.location.origin) {
    return;
  }
  const data = event.data;
  if (!data || typeof data.type !== "string") {
    return;
  }
  if (data.type === "SET_LANGUAGE") {
    const code =
      typeof data.locale === "string" ? data.locale.trim().toLowerCase() : "";
    if (/^[a-z]{2}$/.test(code)) {
      const task = saveLocale(code).then(async () => {
        const active = await activeReleaseName();
        if (active) {
          await cacheChosenLocaleInRelease(active, code);
        }
      });
      if (typeof event.waitUntil === "function") {
        event.waitUntil(task);
      }
    }
    return;
  }
  if (data.type === "hortiplanner:check-update") {
    const task = handleCheckUpdate(data)
      .then((result) => replyToMessage(event, result))
      .catch(() =>
        replyToMessage(event, {
          updateReady: false,
          release: null,
          entryAssets: [],
        }),
      );
    if (typeof event.waitUntil === "function") {
      event.waitUntil(task);
    }
    return;
  }
  if (data.type === "hortiplanner:stage-latest") {
    const task = revalidateRelease()
      .then((staged) =>
        replyToMessage(event, {
          ok: true,
          release: staged.release,
          entryAssets: staged.entryAssets,
        }),
      )
      .catch((err) =>
        replyToMessage(event, {
          ok: false,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    if (typeof event.waitUntil === "function") {
      event.waitUntil(task);
    }
  }
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname === "/signin-oidc" ||
    url.pathname === "/THIRD-PARTY-NOTICES.txt"
  ) {
    return;
  }

  // Never serve cached HTML or asset lists for explicit JS version checks.
  if (
    event.request.mode !== "navigate" &&
    (url.pathname === "/index.html" ||
      url.pathname === "/sw-assets.json" ||
      url.searchParams.has("hortiplanner_version_check"))
  ) {
    return;
  }

  const keepAlive = (promise) => {
    if (typeof event.waitUntil === "function") {
      event.waitUntil(promise);
    }
  };

  event.respondWith(
    event.request.mode === "navigate"
      ? openPage(event.request, keepAlive)
      : fromCacheFirst(event.request),
  );
});
