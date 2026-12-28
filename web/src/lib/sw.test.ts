import swSource from "../../public/sw.js?raw";
import { collectOfflineAssets, offlineScreens } from "./offlineAssets";
import { afterEach, describe, expect, it, vi } from "vitest";

interface RecordedFetch {
  input: unknown;
  init: RequestInit | undefined;
}

function loadServiceWorker(
  fetchImpl: (input: unknown, init?: RequestInit) => Promise<Response>,
) {
  const listeners = new Map<string, (event: unknown) => void>();
  const store = new Map<string, Map<string, Response>>();
  const postedMessages: unknown[] = [];

  const caches = {
    has: async (name: string) => store.has(name),
    keys: async () => [...store.keys()],
    delete: async (name: string) => store.delete(name),
    open: async (name: string) => {
      let bucket = store.get(name);
      if (!bucket) {
        bucket = new Map();
        store.set(name, bucket);
      }
      return {
        put: async (req: Request | string, res: Response) => {
          const key = typeof req === "string" ? req : new URL(req.url).pathname;
          // Like the real thing: nothing is stored until the whole body has arrived.
          const body = await res.arrayBuffer();
          bucket!.set(
            key,
            new Response(body, {
              status: res.status,
              statusText: res.statusText,
              headers: res.headers,
            }),
          );
        },
        match: async (req: Request | string) => {
          const key = typeof req === "string" ? req : new URL(req.url).pathname;
          return bucket!.get(key)?.clone();
        },
        keys: async () => [...bucket!.keys()],
      };
    },
    match: async (req: Request | string) => {
      const key = typeof req === "string" ? req : new URL(req.url).pathname;
      for (const bucket of store.values()) {
        const hit = bucket.get(key);
        if (hit) return hit.clone();
      }
      return undefined;
    },
  };

  const self = {
    location: { origin: "https://nursery.example" },
    addEventListener: (type: string, handler: (event: unknown) => void) => {
      listeners.set(type, handler);
    },
    skipWaiting: async () => {},
    clients: {
      claim: async () => {},
      matchAll: async () => [
        {
          postMessage: (msg: unknown) => {
            postedMessages.push(msg);
          },
        },
      ],
    },
  };

  const register = new Function("self", "caches", "fetch", swSource) as (
    swSelf: typeof self,
    swCaches: typeof caches,
    swFetch: typeof fetchImpl,
  ) => void;
  register(self, caches, fetchImpl);

  return {
    store,
    postedMessages,
    async dispatchLifecycle(type: "install" | "activate"): Promise<void> {
      const handler = listeners.get(type);
      if (!handler) throw new Error(`${type} listener not registered`);
      const waits: Promise<unknown>[] = [];
      handler({
        waitUntil(p: Promise<unknown>) {
          waits.push(p);
        },
      });
      await Promise.all(waits);
    },
    async dispatchFetch(request: {
      url: string;
      method: string;
      mode: string;
      cache: RequestCache;
      credentials: RequestCredentials;
      headers: Headers;
      redirect: RequestRedirect;
      referrer: string;
      referrerPolicy: ReferrerPolicy;
      integrity: string;
    }): Promise<{ response: Response; background: Promise<void> }> {
      const handler = listeners.get("fetch");
      if (!handler) throw new Error("fetch listener not registered");
      let responsePromise: Promise<Response> | null = null;
      const waits: Promise<unknown>[] = [];
      handler({
        request,
        respondWith(p: Promise<Response>) {
          responsePromise = p;
        },
        waitUntil(p: Promise<unknown>) {
          waits.push(p);
        },
      });
      if (!responsePromise) {
        throw new Error("respondWith was not called");
      }
      const response = await responsePromise;
      return {
        response,
        background: Promise.all(waits).then(() => {}),
      };
    },
    async dispatchMessage(
      data: unknown,
      origin = "https://nursery.example",
    ): Promise<unknown> {
      const handler = listeners.get("message");
      if (!handler) throw new Error("message listener not registered");
      const waits: Promise<unknown>[] = [];
      let reply: unknown = undefined;
      const port = {
        postMessage(msg: unknown) {
          reply = msg;
        },
      };
      handler({
        data,
        origin,
        ports: [port],
        source: port,
        waitUntil(p: Promise<unknown>) {
          waits.push(p);
        },
      });
      await Promise.all(waits);
      return reply;
    },
  };
}

describe("service worker fetchWithTimeout (item 5)", () => {
  it("preserves request cache mode and headers on navigation and asset fetches", async () => {
    const calls: RecordedFetch[] = [];
    const sw = loadServiceWorker(async (input, init) => {
      calls.push({ input, init });
      return new Response("<html><body>ok</body></html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      });
    });

    const navHeaders = new Headers({
      Accept: "text/html",
      "If-None-Match": '"v1"',
      "X-Custom-Check": "yes",
    });
    const { response: navResponse } = await sw.dispatchFetch({
      url: "https://nursery.example/",
      method: "GET",
      mode: "navigate",
      cache: "reload",
      credentials: "same-origin",
      headers: navHeaders,
      redirect: "manual",
      referrer: "",
      referrerPolicy: "strict-origin-when-cross-origin",
      integrity: "",
    });
    expect(navResponse.status).toBe(200);

    const navCall = calls[0];
    expect(navCall.init?.cache).toBe("reload");
    const sentNavHeaders = new Headers(navCall.init?.headers);
    expect(sentNavHeaders.get("If-None-Match")).toBe('"v1"');
    expect(sentNavHeaders.get("X-Custom-Check")).toBe("yes");
    expect(navCall.init?.signal).toBeInstanceOf(AbortSignal);

    // Same for a cache-miss asset fetch.
    const assetHeaders = new Headers({ Accept: "text/javascript" });
    await sw.dispatchFetch({
      url: "https://nursery.example/assets/chunk.js",
      method: "GET",
      mode: "cors",
      cache: "no-cache",
      credentials: "same-origin",
      headers: assetHeaders,
      redirect: "follow",
      referrer: "https://nursery.example/",
      referrerPolicy: "",
      integrity: "sha256-abc",
    });
    const assetCall = calls.find((c) =>
      String(c.input).includes("/assets/chunk.js"),
    );
    expect(assetCall?.init?.cache).toBe("no-cache");
    expect(new Headers(assetCall?.init?.headers).get("Accept")).toBe(
      "text/javascript",
    );
    expect(assetCall?.init?.integrity).toBe("sha256-abc");
    expect(assetCall?.init?.referrer).toBe("https://nursery.example/");

    // Cross-origin navigation referrer is omitted so fetch() never throws a TypeError.
    await sw.dispatchFetch({
      url: "https://nursery.example/invite/abc",
      method: "GET",
      mode: "navigate",
      cache: "default",
      credentials: "same-origin",
      headers: new Headers({ Accept: "text/html" }),
      redirect: "manual",
      referrer: "https://mail.other.example/",
      referrerPolicy: "strict-origin-when-cross-origin",
      integrity: "",
    });
    const inviteCall = calls.find((c) =>
      String(c.input).includes("/invite/abc"),
    );
    expect(inviteCall?.init?.referrer).toBeUndefined();
  });
});

describe("service worker stale-while-revalidate and asset staging (SW-05 & SW-15)", () => {
  it("stages entry and offline chunks using default HTTP cache mode without precaching guide photos during install", async () => {
    const calls: RecordedFetch[] = [];
    const htmlV1 =
      '<html><head><script src="/assets/index-v1.js"></script><link rel="stylesheet" href="/assets/index-v1.css"></head></html>';
    const sw = loadServiceWorker(async (input, init) => {
      calls.push({ input, init });
      const url = String(input);
      if (url === "/index.html") {
        return new Response(htmlV1, {
          status: 200,
          headers: { "Content-Type": "text/html" },
        });
      }
      if (url === "/sw-assets.json") {
        return new Response(JSON.stringify(["/assets/ContainerView-v1.js"]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("ok", { status: 200 });
    });

    await sw.dispatchLifecycle("install");

    const jsCall = calls.find((c) => c.input === "/assets/index-v1.js");
    const trayCall = calls.find(
      (c) => c.input === "/assets/ContainerView-v1.js",
    );
    const manifestCall = calls.find((c) => c.input === "/manifest.webmanifest");
    expect(jsCall?.init?.cache).toBe("default");
    expect(trayCall?.init?.cache).toBe("default");
    expect(manifestCall?.init?.cache).toBe("no-cache");
    // Guide photos must not block install.
    expect(
      calls.some((c) => String(c.input).startsWith("/guides/xylella/")),
    ).toBe(false);
  });

  it("opens immediately from cache, stages a new release in the background and notifies windows", async () => {
    let release = "v1";
    const sw = loadServiceWorker(async (input) => {
      const url = String(input);
      if (url === "/index.html") {
        return new Response(
          `<html><script src="/assets/index-${release}.js"></script></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (url === "/sw-assets.json") {
        return new Response(
          JSON.stringify([`/assets/ContainerView-${release}.js`]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(`asset-${release}`, { status: 200 });
    });

    await sw.dispatchLifecycle("install");
    expect(sw.postedMessages).toHaveLength(0);

    // Ship v2 on the server, then open the app.
    release = "v2";
    const navRequest = {
      url: "https://nursery.example/",
      method: "GET",
      mode: "navigate",
      cache: "default" as RequestCache,
      credentials: "same-origin" as RequestCredentials,
      headers: new Headers({ Accept: "text/html" }),
      redirect: "manual" as RequestRedirect,
      referrer: "",
      referrerPolicy: "strict-origin-when-cross-origin" as ReferrerPolicy,
      integrity: "",
    };

    const first = await sw.dispatchFetch(navRequest);
    // Opens immediately with cached v1 without waiting for v2 to download.
    expect(await first.response.text()).toContain("index-v1.js");

    // Once background staging completes, clients receive the update-ready message.
    await first.background;
    expect(sw.postedMessages).toContainEqual(
      expect.objectContaining({ type: "hortiplanner:update-ready" }),
    );

    // Next open serves v2 straight from cache.
    const second = await sw.dispatchFetch(navRequest);
    expect(await second.response.text()).toContain("index-v2.js");
  });
});

describe("service worker update failure handling and timeouts (fix 1)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const navRequest = {
    url: "https://nursery.example/",
    method: "GET",
    mode: "navigate",
    cache: "default" as RequestCache,
    credentials: "same-origin" as RequestCredentials,
    headers: new Headers({ Accept: "text/html" }),
    redirect: "manual" as RequestRedirect,
    referrer: "",
    referrerPolicy: "strict-origin-when-cross-origin" as ReferrerPolicy,
    integrity: "",
  };

  it("aborts an update and keeps the working release when /sw-assets.json fails or is unreadable", async () => {
    let release = "v1";
    let manifestMode: "ok" | "500" | "html" | "bad-json" = "ok";

    const sw = loadServiceWorker(async (input) => {
      const url = String(input);
      if (url === "/index.html") {
        return new Response(
          `<html><script src="/assets/index-${release}.js"></script></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (url === "/sw-assets.json") {
        if (manifestMode === "500") {
          return new Response("Server error", { status: 500 });
        }
        if (manifestMode === "html") {
          return new Response("<html>not json</html>", {
            status: 200,
            headers: { "Content-Type": "text/html" },
          });
        }
        if (manifestMode === "bad-json") {
          return new Response("{broken", {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(
          JSON.stringify([`/assets/ContainerView-${release}.js`]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(`asset-${release}`, { status: 200 });
    });

    await sw.dispatchLifecycle("install");
    const v1CacheName = [...sw.store.keys()].find((k) =>
      k.startsWith("hortiplanner-rel-"),
    );
    expect(v1CacheName).toBeTruthy();

    release = "v2";
    for (const bad of ["500", "html", "bad-json"] as const) {
      manifestMode = bad;
      const opened = await sw.dispatchFetch(navRequest);
      expect(await opened.response.text()).toContain("index-v1.js");
      await opened.background;

      expect(sw.postedMessages).toHaveLength(0);
      expect(sw.store.has(v1CacheName!)).toBe(true);
      expect(
        sw.store.get(v1CacheName!)?.has("/assets/ContainerView-v1.js"),
      ).toBe(true);
    }

    // Once /sw-assets.json works again, the next opening stages v2 cleanly.
    manifestMode = "ok";
    const recovered = await sw.dispatchFetch(navRequest);
    await recovered.background;
    expect(sw.postedMessages).toContainEqual(
      expect.objectContaining({ type: "hortiplanner:update-ready" }),
    );
    const onV2 = await sw.dispatchFetch(navRequest);
    expect(await onV2.response.text()).toContain("index-v2.js");
  });

  it("rejects first install when /sw-assets.json fails so a shell-only copy is never marked complete", async () => {
    const sw = loadServiceWorker(async (input) => {
      const url = String(input);
      if (url === "/index.html") {
        return new Response(
          '<html><script src="/assets/index-v1.js"></script></html>',
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (url === "/sw-assets.json") {
        return new Response("Unavailable", { status: 503 });
      }
      return new Response("ok", { status: 200 });
    });

    await expect(sw.dispatchLifecycle("install")).rejects.toThrow();
    const releaseCaches = [...sw.store.keys()].filter((k) =>
      k.startsWith("hortiplanner-rel-"),
    );
    expect(releaseCaches).toHaveLength(0);
  });

  it("applies timeouts to /sw-assets.json and every staged file", async () => {
    vi.useFakeTimers();
    let hangManifest = false;
    let hangAsset = false;
    let release = "v1";

    const abortableNever = (signal?: AbortSignal | null) =>
      new Promise<Response>((_, reject) => {
        if (!signal) {
          return;
        }
        const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
        if (signal.aborted) {
          onAbort();
        } else {
          signal.addEventListener("abort", onAbort, { once: true });
        }
      });

    const sw = loadServiceWorker(async (input, init) => {
      const url = String(input);
      if (url === "/index.html") {
        return new Response(
          `<html><script src="/assets/index-${release}.js"></script></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (url === "/sw-assets.json") {
        if (hangManifest) {
          return abortableNever(init?.signal);
        }
        return new Response(
          JSON.stringify([`/assets/ContainerView-${release}.js`]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (hangAsset && url.includes("ContainerView-")) {
        return abortableNever(init?.signal);
      }
      return new Response(`asset-${release}`, { status: 200 });
    });

    await sw.dispatchLifecycle("install");
    const v1Cache = [...sw.store.keys()].find((k) =>
      k.startsWith("hortiplanner-rel-"),
    )!;

    // Hanging manifest times out and keeps v1.
    release = "v2";
    hangManifest = true;
    const req1 = await sw.dispatchFetch(navRequest);
    await vi.advanceTimersByTimeAsync(65_000);
    await req1.background;
    expect(sw.postedMessages).toHaveLength(0);
    expect(sw.store.has(v1Cache)).toBe(true);

    // Hanging file fetch times out and keeps v1.
    hangManifest = false;
    hangAsset = true;
    const req2 = await sw.dispatchFetch(navRequest);
    await vi.advanceTimersByTimeAsync(65_000);
    await req2.background;
    expect(sw.postedMessages).toHaveLength(0);
    expect(sw.store.has(v1Cache)).toBe(true);
  });

  /** Serves v1, then v2 with every /assets/* file sent by `sendFile` and the list sent by `sendList`. */
  function weakSignalWorker(options: {
    sendFile?: (signal?: AbortSignal | null) => Promise<Response>;
    sendList?: (body: string, signal?: AbortSignal | null) => Response;
  }) {
    let release = "v1";
    const sw = loadServiceWorker(async (input, init) => {
      const url = String(input);
      if (url === "/index.html") {
        return new Response(
          `<html><script src="/assets/index-${release}.js"></script></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (url === "/sw-assets.json") {
        const list = JSON.stringify([`/assets/ContainerView-${release}.js`]);
        return release === "v2" && options.sendList
          ? options.sendList(list, init?.signal)
          : new Response(list, {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
      }
      return release === "v2" && options.sendFile
        ? options.sendFile(init?.signal)
        : new Response(`asset-${release}`, { status: 200 });
    });
    return { sw, startV2: () => (release = "v2") };
  }

  /** A download that starts and then stops part way, as when a phone loses its signal. */
  function stalledBody(signal?: AbortSignal | null) {
    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode("half"));
        signal?.addEventListener("abort", () =>
          controller.error(new DOMException("Aborted", "AbortError")),
        );
      },
    });
  }

  it("still stores a new version when a weak signal takes 40 seconds over its files", async () => {
    vi.useFakeTimers();
    const { sw, startV2 } = weakSignalWorker({
      sendFile: (signal) =>
        new Promise<Response>((resolve, reject) => {
          const timer = setTimeout(
            () => resolve(new Response("asset-v2", { status: 200 })),
            40_000,
          );
          signal?.addEventListener("abort", () => {
            clearTimeout(timer);
            reject(new DOMException("Aborted", "AbortError"));
          });
        }),
    });
    await sw.dispatchLifecycle("install");

    startV2();
    const opened = await sw.dispatchFetch(navRequest);
    await vi.advanceTimersByTimeAsync(45_000);
    await opened.background;

    expect(sw.postedMessages).toHaveLength(1);
  });

  it.each([
    [
      "a file",
      {
        sendFile: async (signal?: AbortSignal | null) =>
          new Response(stalledBody(signal), { status: 200 }),
      },
    ],
    [
      "the list of files",
      {
        sendList: (_: string, signal?: AbortSignal | null) =>
          new Response(stalledBody(signal), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
      },
    ],
  ])(
    "gives up on %s that stops part way, so the next open can try again",
    async (_, options) => {
      vi.useFakeTimers();
      const { sw, startV2 } = weakSignalWorker(options);
      await sw.dispatchLifecycle("install");
      const before = [...sw.store.keys()].sort();

      startV2();
      const opened = await sw.dispatchFetch(navRequest);
      let ended = false;
      void opened.background.then(() => (ended = true));
      await vi.advanceTimersByTimeAsync(65_000);

      expect(ended).toBe(true);
      expect(sw.postedMessages).toHaveLength(0);
      expect([...sw.store.keys()].sort()).toEqual(before);
    },
  );
});

describe("service worker previous-release retention (fix 2)", () => {
  const navRequest = {
    url: "https://nursery.example/",
    method: "GET",
    mode: "navigate",
    cache: "default" as RequestCache,
    credentials: "same-origin" as RequestCredentials,
    headers: new Headers({ Accept: "text/html" }),
    redirect: "manual" as RequestRedirect,
    referrer: "",
    referrerPolicy: "strict-origin-when-cross-origin" as ReferrerPolicy,
    integrity: "",
  };

  const assetRequest = (path: string) => ({
    url: `https://nursery.example${path}`,
    method: "GET",
    mode: "cors",
    cache: "default" as RequestCache,
    credentials: "same-origin" as RequestCredentials,
    headers: new Headers({ Accept: "text/javascript" }),
    redirect: "follow" as RequestRedirect,
    referrer: "https://nursery.example/",
    referrerPolicy: "" as ReferrerPolicy,
    integrity: "",
  });

  it("keeps the previous complete release for open tabs until a third release replaces it, including on activate", async () => {
    let release = "v1";
    const sw = loadServiceWorker(async (input) => {
      const url = String(input);
      const path = url.startsWith("http") ? new URL(url).pathname : url;
      if (path === "/index.html") {
        return new Response(
          `<html><script src="/assets/index-${release}.js"></script></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (path === "/sw-assets.json") {
        return new Response(
          JSON.stringify([`/assets/ContainerView-${release}.js`]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (path === "/manifest.webmanifest") {
        return new Response("{}", { status: 200 });
      }
      if (path.includes(`-${release}.js`)) {
        return new Response(`code:${path}`, { status: 200 });
      }
      return new Response("Not found", { status: 404 });
    });

    await sw.dispatchLifecycle("install");
    const v1Cache = [...sw.store.keys()].find((k) =>
      k.startsWith("hortiplanner-rel-"),
    )!;

    // Simulate opening a lazy screen (Manage) while on v1 so it is cached into v1.
    const visitedV1 = await sw.dispatchFetch(
      assetRequest("/assets/Manage-v1.js"),
    );
    expect(visitedV1.response.status).toBe(200);

    // Ship v2 (v1 files now 404 on the server) and stage v2 in the background.
    release = "v2";
    const open1 = await sw.dispatchFetch(navRequest);
    expect(await open1.response.text()).toContain("index-v1.js");
    await open1.background;

    const releaseCachesAfterV2 = [...sw.store.keys()].filter((k) =>
      k.startsWith("hortiplanner-rel-"),
    );
    expect(releaseCachesAfterV2).toHaveLength(2);
    expect(releaseCachesAfterV2).toContain(v1Cache);
    const v2Cache = releaseCachesAfterV2.find((k) => k !== v1Cache)!;

    // An open v1 tab can still fetch both offline and previously opened v1 screens from the previous release cache.
    const trayFromV1 = await sw.dispatchFetch(
      assetRequest("/assets/ContainerView-v1.js"),
    );
    expect(trayFromV1.response.status).toBe(200);
    expect(await trayFromV1.response.text()).toBe(
      "code:/assets/ContainerView-v1.js",
    );

    const manageFromV1 = await sw.dispatchFetch(
      assetRequest("/assets/Manage-v1.js"),
    );
    expect(manageFromV1.response.status).toBe(200);
    expect(await manageFromV1.response.text()).toBe(
      "code:/assets/Manage-v1.js",
    );

    // cleanOnActivate must also keep both active (v2) and previous (v1).
    await sw.dispatchLifecycle("activate");
    expect(sw.store.has(v2Cache)).toBe(true);
    expect(sw.store.has(v1Cache)).toBe(true);

    // Ship v3: v3 becomes active, v2 becomes previous, and v1 is finally deleted.
    release = "v3";
    const open2 = await sw.dispatchFetch(navRequest);
    await open2.background;

    const releaseCachesAfterV3 = [...sw.store.keys()].filter((k) =>
      k.startsWith("hortiplanner-rel-"),
    );
    expect(releaseCachesAfterV3).toHaveLength(2);
    expect(releaseCachesAfterV3).toContain(v2Cache);
    expect(releaseCachesAfterV3).not.toContain(v1Cache);

    await sw.dispatchLifecycle("activate");
    expect(sw.store.has(v2Cache)).toBe(true);
    expect(sw.store.has(v1Cache)).toBe(false);
  });
});

describe("service worker stored release check (fix 3)", () => {
  const navRequest = {
    url: "https://nursery.example/",
    method: "GET",
    mode: "navigate",
    cache: "default" as RequestCache,
    credentials: "same-origin" as RequestCredentials,
    headers: new Headers({ Accept: "text/html" }),
    redirect: "manual" as RequestRedirect,
    referrer: "",
    referrerPolicy: "strict-origin-when-cross-origin" as ReferrerPolicy,
    integrity: "",
  };

  it("tells a page on startup whether the stored release is newer than what it is running", async () => {
    let release = "v1";
    const sw = loadServiceWorker(async (input) => {
      const url = String(input);
      if (url === "/index.html") {
        return new Response(
          `<html><head><link rel="stylesheet" href="/assets/index-${release}.css"><script type="module" src="/assets/index-${release}.js"></script></head></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (url === "/sw-assets.json") {
        return new Response(
          JSON.stringify([`/assets/ContainerView-${release}.js`]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response("ok", { status: 200 });
    });

    await sw.dispatchLifecycle("install");

    // Page running v1 (even with dynamically loaded lazy-screen CSS in <head>) while v1 is stored -> no update.
    const same = (await sw.dispatchMessage({
      type: "hortiplanner:check-update",
      entryAssets: [
        "/assets/Overview-v1.css",
        "/assets/index-v1.css",
        "/assets/index-v1.js",
      ],
    })) as { updateReady: boolean };
    expect(same.updateReady).toBe(false);

    // v2 stages in the background.
    release = "v2";
    const open = await sw.dispatchFetch(navRequest);
    await open.background;

    // A slow-loading v1 tab that missed the push message asks on startup and learns v2 is ready.
    const stale = (await sw.dispatchMessage({
      type: "hortiplanner:check-update",
      entryAssets: ["/assets/index-v1.css", "/assets/index-v1.js"],
    })) as { updateReady: boolean; entryAssets: string[] };
    expect(stale.updateReady).toBe(true);
    expect(stale.entryAssets).toEqual([
      "/assets/index-v2.css",
      "/assets/index-v2.js",
    ]);

    // A tab already running v2 learns no update is pending.
    const current = (await sw.dispatchMessage({
      type: "hortiplanner:check-update",
      entryAssets: ["/assets/index-v2.css", "/assets/index-v2.js"],
    })) as { updateReady: boolean };
    expect(current.updateReady).toBe(false);

    // Another site gets no answer.
    expect(
      await sw.dispatchMessage(
        { type: "hortiplanner:check-update", entryAssets: [] },
        "https://elsewhere.example",
      ),
    ).toBeUndefined();
  });
});

describe("service worker stage-latest for Reopen (fix 4)", () => {
  it("stages the newest release before reloading and reports failure cleanly without promoting a broken copy", async () => {
    let release = "v1";
    let failV2 = false;
    const sw = loadServiceWorker(async (input) => {
      const url = String(input);
      if (url === "/index.html") {
        return new Response(
          `<html><script type="module" src="/assets/index-${release}.js"></script></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } },
        );
      }
      if (url === "/sw-assets.json") {
        if (failV2) {
          return new Response("Error", { status: 500 });
        }
        return new Response(
          JSON.stringify([`/assets/ContainerView-${release}.js`]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response("ok", { status: 200 });
    });

    await sw.dispatchLifecycle("install");

    // Ship v2 with a transient failure: stage-latest reports ok: false and keeps v1 active.
    release = "v2";
    failV2 = true;
    const failed = (await sw.dispatchMessage({
      type: "hortiplanner:stage-latest",
    })) as { ok: boolean };
    expect(failed.ok).toBe(false);

    // Once v2 is healthy, stage-latest promotes v2 and returns its entry assets.
    failV2 = false;
    const staged = (await sw.dispatchMessage({
      type: "hortiplanner:stage-latest",
    })) as { ok: boolean; entryAssets: string[] };
    expect(staged.ok).toBe(true);
    expect(staged.entryAssets).toEqual(["/assets/index-v2.js"]);
  });
});

describe("offline asset manifest includes daily start forms (fix 8)", () => {
  it("lists ContainerView, PlaceView, MoveMany, Camera, StartBatch and HealthCheckWizard and matches shared chunks via moduleIds", () => {
    for (const screen of [
      "/src/screens/work/ContainerView.svelte",
      "/src/screens/work/PlaceView.svelte",
      "/src/screens/work/MoveMany.svelte",
      "/src/screens/work/Camera.svelte",
      "/src/screens/work/StartBatch.svelte",
      "/src/screens/work/HealthCheckWizard.svelte",
    ]) {
      expect(offlineScreens).toContain(screen);
    }

    const collected = collectOfflineAssets({
      "assets/StartBatch-abc.js": {
        type: "chunk",
        fileName: "assets/StartBatch-abc.js",
        facadeModuleId: null,
        moduleIds: ["/repo/web/src/screens/work/StartBatch.svelte"],
        imports: ["assets/shared-123.js", "assets/leaflet-src-zzz.js"],
        viteMetadata: {
          importedCss: new Set([
            "assets/StartBatch-abc.css",
            "assets/leaflet-zzz.css",
          ]),
        },
      },
      "assets/HealthCheckWizard-def.js": {
        type: "chunk",
        fileName: "assets/HealthCheckWizard-def.js",
        facadeModuleId: "/repo/web/src/screens/work/HealthCheckWizard.svelte",
        moduleIds: ["/repo/web/src/screens/work/HealthCheckWizard.svelte"],
        imports: [],
      },
      "assets/shared-123.js": {
        type: "chunk",
        fileName: "assets/shared-123.js",
        facadeModuleId: null,
        moduleIds: ["/repo/web/src/lib/shared.ts"],
        imports: [],
      },
      "assets/leaflet-src-zzz.js": {
        type: "chunk",
        fileName: "assets/leaflet-src-zzz.js",
        facadeModuleId: null,
        moduleIds: ["/repo/node_modules/leaflet/index.js"],
        imports: [],
      },
      "assets/Figures-999.js": {
        type: "chunk",
        fileName: "assets/Figures-999.js",
        facadeModuleId: "/repo/web/src/screens/manage/Figures.svelte",
        moduleIds: ["/repo/web/src/screens/manage/Figures.svelte"],
        imports: [],
      },
    });

    expect(collected).toEqual([
      "/assets/HealthCheckWizard-def.js",
      "/assets/StartBatch-abc.css",
      "/assets/StartBatch-abc.js",
      "/assets/shared-123.js",
    ]);
  });
});
