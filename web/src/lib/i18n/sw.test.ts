import { describe, expect, it } from "vitest";
import swSource from "../../../public/sw.js?raw";

interface FakeCache {
  entries: Map<string, Response>;
  put: (req: RequestInfo | URL, res: Response) => Promise<void>;
  match: (req: RequestInfo | URL) => Promise<Response | undefined>;
  keys: () => Promise<Request[]>;
}

function createFakeCaches() {
  const stores = new Map<string, Map<string, Response>>();

  const keyOf = (req: RequestInfo | URL): string => {
    if (typeof req === "string") {
      return req.startsWith("http") ? new URL(req).pathname : req;
    }
    if (req instanceof URL) {
      return req.pathname;
    }
    return new URL(req.url).pathname;
  };

  return {
    stores,
    async open(name: string): Promise<FakeCache> {
      let entries = stores.get(name);
      if (!entries) {
        entries = new Map();
        stores.set(name, entries);
      }
      return {
        entries,
        async put(req, res) {
          entries.set(keyOf(req), res.clone());
        },
        async match(req) {
          return entries.get(keyOf(req))?.clone();
        },
        async keys() {
          return [...entries.keys()].map(
            (path) => new Request(`https://nursery.test${path}`),
          );
        },
      };
    },
    async has(name: string) {
      return stores.has(name);
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name: string) {
      return stores.delete(name);
    },
    async match(req: RequestInfo | URL) {
      for (const entries of stores.values()) {
        const hit = entries.get(keyOf(req));
        if (hit) {
          return hit.clone();
        }
      }
      return undefined;
    },
  };
}

function loadServiceWorker(
  fetchImpl: (input: RequestInfo | URL) => Promise<Response>,
) {
  const caches = createFakeCaches();
  const listeners = new Map<string, (event: unknown) => void>();

  const fakeSelf = {
    location: new URL("https://nursery.test/sw.js"),
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
    addEventListener(type: string, handler: (event: unknown) => void) {
      listeners.set(type, handler);
    },
  };

  const evaluate = new Function("self", "caches", "fetch", swSource) as (
    swSelf: typeof fakeSelf,
    swCaches: typeof caches,
    swFetch: typeof fetchImpl,
  ) => void;
  evaluate(fakeSelf, caches, fetchImpl);

  async function dispatchWait(
    type: string,
    extra: Record<string, unknown> = {},
  ) {
    const waited: Promise<unknown>[] = [];
    const handler = listeners.get(type);
    if (!handler) {
      throw new Error(`No ${type} listener registered`);
    }
    handler({
      ...extra,
      waitUntil(promise: Promise<unknown>) {
        waited.push(promise);
      },
    });
    await Promise.all(waited);
  }

  async function dispatchFetch(
    url: string,
    mode: RequestMode = "cors",
  ): Promise<{ response: Response | null; background: Promise<void> }> {
    let responsePromise: Promise<Response> | null = null;
    const waited: Promise<unknown>[] = [];
    const handler = listeners.get("fetch");
    if (!handler) {
      throw new Error("No fetch listener registered");
    }
    handler({
      request: {
        url,
        method: "GET",
        mode,
        cache: "default",
        credentials: "same-origin",
        headers: new Headers(),
        redirect: "manual",
        referrer: "",
        referrerPolicy: "strict-origin-when-cross-origin",
        integrity: "",
      },
      respondWith(promise: Promise<Response>) {
        responsePromise = promise;
      },
      waitUntil(promise: Promise<unknown>) {
        waited.push(promise);
      },
    });
    const response = responsePromise ? await responsePromise : null;
    return {
      response,
      background: Promise.all(waited).then(() => {}),
    };
  }

  return { caches, dispatchWait, dispatchFetch };
}

describe("service worker locale chunk caching across app updates", () => {
  it("downloads only the chosen language chunk and carries it across a new release offline", async () => {
    const fetched: string[] = [];
    let release = 1;

    const filesByRelease: Record<number, Record<string, string>> = {
      1: {
        "/index.html":
          '<!doctype html><script type="module" src="/assets/index-v1.js"></script>',
        "/assets/index-v1.js": "console.log('v1');",
        "/sw-assets.json": JSON.stringify(["/assets/ContainerView-v1.js"]),
        "/assets/ContainerView-v1.js": "export {};",
        "/manifest.webmanifest": "{}",
        "/locale-manifest.json": JSON.stringify({
          de: ["/assets/de-v1.js"],
          pl: ["/assets/pl-v1.js"],
        }),
        "/assets/de-v1.js": "export const de = { v: 1 };",
        "/assets/pl-v1.js": "export const pl = { v: 1 };",
        "/guides/xylella/oleander-leaf-scorch.jpg": "img",
        "/guides/xylella/olive-dieback.jpg": "img",
        "/guides/xylella/meadow-froghopper.jpg": "img",
      },
      2: {
        "/index.html":
          '<!doctype html><script type="module" src="/assets/index-v2.js"></script>',
        "/assets/index-v2.js": "console.log('v2');",
        "/sw-assets.json": JSON.stringify(["/assets/ContainerView-v2.js"]),
        "/assets/ContainerView-v2.js": "export {};",
        "/manifest.webmanifest": "{}",
        "/locale-manifest.json": JSON.stringify({
          de: ["/assets/de-v2.js"],
          pl: ["/assets/pl-v2.js"],
        }),
        "/assets/de-v2.js": "export const de = { v: 2 };",
        "/assets/pl-v2.js": "export const pl = { v: 2 };",
        "/guides/xylella/oleander-leaf-scorch.jpg": "img",
        "/guides/xylella/olive-dieback.jpg": "img",
        "/guides/xylella/meadow-froghopper.jpg": "img",
      },
    };

    let offline = false;
    const sw = loadServiceWorker(async (input) => {
      const path =
        typeof input === "string"
          ? input.startsWith("http")
            ? new URL(input).pathname
            : input
          : input instanceof URL
            ? input.pathname
            : new URL(input.url).pathname;
      if (offline) {
        throw new Error("Network offline");
      }
      fetched.push(path);
      const body = filesByRelease[release][path === "/" ? "/index.html" : path];
      if (body === undefined) {
        return new Response("Not found", { status: 404 });
      }
      const headers = path.endsWith(".json")
        ? { "Content-Type": "application/json" }
        : undefined;
      return new Response(body, { status: 200, headers });
    });

    // 1. Initial install downloads no non-English locale chunks.
    await sw.dispatchWait("install");
    expect(fetched).not.toContain("/assets/de-v1.js");
    expect(fetched).not.toContain("/assets/pl-v1.js");

    // 2. Choosing Polish caches only Polish, not German.
    await sw.dispatchWait("message", {
      data: { type: "SET_LANGUAGE", locale: "pl" },
    });
    expect(fetched).toContain("/assets/pl-v1.js");
    expect(fetched).not.toContain("/assets/de-v1.js");

    // 3. Offline before update serves the cached Polish v1 chunk.
    offline = true;
    const { response: cachedPlV1 } = await sw.dispatchFetch(
      "https://nursery.test/assets/pl-v1.js",
    );
    expect(cachedPlV1?.status).toBe(200);
    expect(await cachedPlV1?.text()).toContain("v: 1");

    // 4. Online app update to v2 stages index-v2 AND pl-v2 (never de-v2) before promoting v2.
    offline = false;
    release = 2;
    const navV2 = await sw.dispatchFetch("https://nursery.test/", "navigate");
    await navV2.background;
    expect(fetched).toContain("/assets/pl-v2.js");
    expect(fetched).not.toContain("/assets/de-v2.js");

    // 5. Going offline after the update still serves v2 Polish cleanly.
    offline = true;
    const { response: cachedPlV2 } = await sw.dispatchFetch(
      "https://nursery.test/assets/pl-v2.js",
    );
    expect(cachedPlV2?.status).toBe(200);
    expect(await cachedPlV2?.text()).toContain("v: 2");
  });
});
