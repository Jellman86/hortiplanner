// @vitest-environment jsdom
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isStaleChunkError, loadLazy, peekLazy, reopenForUpdate } from "./lazy";
import LazyScreen from "../screens/LazyScreen.svelte";
import { i18n } from "./i18n";

describe("lazy chunk loading and stale-chunk recovery (SW-16)", () => {
  let host: HTMLDivElement;
  const mounted: Record<string, unknown>[] = [];

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
  });

  afterEach(() => {
    while (mounted.length > 0) {
      unmount(mounted.pop()!);
    }
    host.remove();
    vi.restoreAllMocks();
  });

  it("recognises browser dynamic-import errors after a release", () => {
    expect(
      isStaleChunkError(
        new TypeError(
          "Failed to fetch dynamically imported module: https://nursery.example/assets/Figures-old.js",
        ),
      ),
    ).toBe(true);
    expect(
      isStaleChunkError(new Error("Importing a module script failed.")),
    ).toBe(true);
    expect(
      isStaleChunkError(new Error("Unable to preload CSS for chunk")),
    ).toBe(true);
    expect(isStaleChunkError(new Error("Something else"))).toBe(false);
  });

  it("caches a loaded module so subsequent lookups resolve immediately", async () => {
    const fakeComponent = { name: "Fake" };
    const loader = vi.fn(async () => ({ default: fakeComponent }));

    expect(peekLazy(loader)).toBeNull();
    const first = await loadLazy(loader);
    const second = await loadLazy(loader);
    expect(first).toBe(fakeComponent);
    expect(second).toBe(fakeComponent);
    expect(peekLazy(loader)).toBe(fakeComponent);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("shows a plain reload prompt only when a chunk is missing and the server has a newer version", async () => {
    const script = document.createElement("script");
    script.setAttribute("src", "/assets/index-v1.js");
    const lazyCss = document.createElement("link");
    lazyCss.rel = "stylesheet";
    lazyCss.setAttribute("href", "/assets/Overview-v1.css");
    document.head.append(script, lazyCss);
    try {
      Object.defineProperty(navigator, "onLine", {
        value: true,
        configurable: true,
      });
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(
          '<html><script type="module" src="/assets/index-v2.js"></script></html>',
          { status: 200, headers: { "Content-Type": "text/html" } },
        ),
      );
      const loader = vi.fn(async () => {
        throw new TypeError("Failed to fetch dynamically imported module");
      });

      const instance = mount(LazyScreen, {
        target: host,
        props: {
          load: loader,
          children: createRawSnippet(() => ({
            render: () => "<p>Loaded</p>",
          })),
        },
      });
      mounted.push(instance);
      flushSync();

      await Promise.resolve();
      await new Promise((r) => setTimeout(r, 0));
      flushSync();

      const alert = host.querySelector("[role='alert']");
      expect(alert?.textContent).toContain(i18n.m.common.lazy.staleChunk);
      const button = Array.from(host.querySelectorAll("button")).find((btn) =>
        btn.textContent?.includes("Reopen Hortiplanner"),
      );
      expect(button).toBeTruthy();
    } finally {
      script.remove();
      lazyCss.remove();
    }
  });

  it("shows a transient error with working Try again when online on the same version or when the server cannot be reached (fix 5 & fix 14)", async () => {
    const script = document.createElement("script");
    script.setAttribute("src", "/assets/index-v1.js");
    const lazyCss = document.createElement("link");
    lazyCss.rel = "stylesheet";
    lazyCss.setAttribute("href", "/assets/Overview-v1.css");
    document.head.append(script, lazyCss);
    try {
      Object.defineProperty(navigator, "onLine", {
        value: true,
        configurable: true,
      });

      // 1. Dynamic import error while server still serves v1 (e.g. transient 500 on a chunk) -> NOT blamed on update.
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(
          '<html><script type="module" src="/assets/index-v1.js"></script></html>',
          { status: 200, headers: { "Content-Type": "text/html" } },
        ),
      );
      let shouldFail = true;
      const loader = vi.fn(async () => {
        if (shouldFail) {
          throw new TypeError("Failed to fetch dynamically imported module");
        }
        return { default: { ok: true } };
      });
      const instance = mount(LazyScreen, {
        target: host,
        props: {
          load: loader,
          children: createRawSnippet(() => ({
            render: () => "<p>Recovered screen</p>",
          })),
        },
      });
      mounted.push(instance);
      flushSync();
      await new Promise((r) => setTimeout(r, 0));
      flushSync();

      expect(host.querySelector("[role='alert']")?.textContent).toContain(
        "This screen couldn't be opened just now.",
      );
      expect(host.textContent).not.toContain(i18n.m.common.lazy.staleChunk);

      // Clicking Try again once the server recovers loads the screen.
      shouldFail = false;
      const retryBtn = Array.from(host.querySelectorAll("button")).find((btn) =>
        btn.textContent?.includes("Try again"),
      );
      expect(retryBtn).toBeTruthy();
      retryBtn!.click();
      await new Promise((r) => setTimeout(r, 0));
      flushSync();
      expect(host.textContent).toContain("Recovered screen");

      // 2. Dynamic import error when checking the server gets no answer (lost signal while browser thinks online).
      unmount(mounted.pop()!);
      vi.spyOn(globalThis, "fetch").mockRejectedValue(
        new TypeError("Failed to fetch"),
      );
      const deadLoader = vi.fn(async () => {
        throw new TypeError("Failed to fetch dynamically imported module");
      });
      const inst2 = mount(LazyScreen, {
        target: host,
        props: {
          load: deadLoader,
          children: createRawSnippet(() => ({ render: () => "<p>OK</p>" })),
        },
      });
      mounted.push(inst2);
      flushSync();
      await new Promise((r) => setTimeout(r, 0));
      flushSync();
      expect(host.querySelector("[role='alert']")?.textContent).toContain(
        "This screen couldn't be opened just now.",
      );
      expect(host.textContent).not.toContain(i18n.m.common.lazy.staleChunk);

      // 3. Non-chunk error while online must NOT show the update prompt even if the server IS on v2 (fix 14).
      unmount(mounted.pop()!);
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(
          '<html><script type="module" src="/assets/index-v2.js"></script></html>',
          { status: 200, headers: { "Content-Type": "text/html" } },
        ),
      );
      const otherErrorLoader = vi.fn(async () => {
        throw new Error("Something unrelated broke");
      });
      const inst3 = mount(LazyScreen, {
        target: host,
        props: {
          load: otherErrorLoader,
          children: createRawSnippet(() => ({ render: () => "<p>OK</p>" })),
        },
      });
      mounted.push(inst3);
      flushSync();
      await new Promise((r) => setTimeout(r, 0));
      flushSync();
      expect(host.querySelector("[role='alert']")?.textContent).toContain(
        "This screen couldn't be opened just now.",
      );
      expect(host.textContent).not.toContain(i18n.m.common.lazy.staleChunk);
    } finally {
      script.remove();
      lazyCss.remove();
    }
  });

  it("shows a connection message with Try again when offline", async () => {
    Object.defineProperty(navigator, "onLine", {
      value: false,
      configurable: true,
    });
    const loader = vi.fn(async () => {
      throw new TypeError("Failed to fetch dynamically imported module");
    });

    const instance = mount(LazyScreen, {
      target: host,
      props: {
        load: loader,
        children: createRawSnippet(() => ({
          render: () => "<p>Loaded</p>",
        })),
      },
    });
    mounted.push(instance);
    flushSync();

    await Promise.resolve();
    await new Promise((r) => setTimeout(r, 0));
    flushSync();

    const alert = host.querySelector("[role='alert']");
    expect(alert?.textContent).toContain("needs a connection");
    const button = Array.from(host.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("Try again"),
    );
    expect(button).toBeTruthy();
  });

  it("stages the latest release before reloading and shows Try again without looping if fetching fails (fix 4)", async () => {
    const script = document.createElement("script");
    script.setAttribute("src", "/assets/index-v1.js");
    const lazyCss = document.createElement("link");
    lazyCss.rel = "stylesheet";
    lazyCss.setAttribute("href", "/assets/Overview-v1.css");
    document.head.append(script, lazyCss);
    sessionStorage.clear();

    const originalSw = Object.getOwnPropertyDescriptor(
      navigator,
      "serviceWorker",
    );
    try {
      let pendingPort: MessagePort | null = null;
      const controller = {
        postMessage: (data: unknown, transfer?: Transferable[]) => {
          const msg = data as { type?: string };
          if (msg.type === "hortiplanner:stage-latest") {
            pendingPort = (transfer?.[0] as MessagePort | undefined) ?? null;
          }
        },
      } as unknown as ServiceWorker;
      Object.defineProperty(navigator, "serviceWorker", {
        configurable: true,
        value: {
          controller,
          getRegistration: async () => ({ active: controller }),
        },
      });
      Object.defineProperty(navigator, "onLine", {
        value: true,
        configurable: true,
      });
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(
          '<html><script type="module" src="/assets/index-v2.js"></script></html>',
          { status: 200, headers: { "Content-Type": "text/html" } },
        ),
      );

      const loader = vi.fn(async () => {
        throw new TypeError("Failed to fetch dynamically imported module");
      });
      const instance = mount(LazyScreen, {
        target: host,
        props: {
          load: loader,
          children: createRawSnippet(() => ({ render: () => "<p>Loaded</p>" })),
        },
      });
      mounted.push(instance);
      flushSync();
      await new Promise((r) => setTimeout(r, 0));
      flushSync();

      // Click Reopen while stage-latest is pending -> shows fetching progress and disables button.
      const reopenBtn = host.querySelector("button")!;
      reopenBtn.click();
      flushSync();
      await Promise.resolve();
      expect(host.textContent).toContain(i18n.m.common.lazy.fetchingUpdate);
      expect(reopenBtn.disabled).toBe(true);

      // Fail staging -> shows plain error with Try again, does not reload.
      pendingPort!.postMessage({ ok: false });
      await new Promise((r) => setTimeout(r, 0));
      flushSync();
      expect(host.textContent).toContain(i18n.m.common.lazy.reopenFailed);
      expect(host.querySelector("button")?.textContent).toContain("Try again");
      expect(host.querySelector("button")?.disabled).toBe(false);

      // Loop guard: if staging returns the same entry assets, reopenForUpdate refuses to reload.
      const reload = vi.fn();
      const samePromise = reopenForUpdate({ reload });
      await new Promise((r) => setTimeout(r, 0));
      pendingPort!.postMessage({
        ok: true,
        entryAssets: ["/assets/index-v1.js"],
      });
      expect(await samePromise).toEqual({ ok: false });
      expect(reload).not.toHaveBeenCalled();

      // When staging returns a newer version, reopenForUpdate reloads once and blocks an immediate repeat loop.
      const newerPromise = reopenForUpdate({ reload });
      await new Promise((r) => setTimeout(r, 0));
      pendingPort!.postMessage({
        ok: true,
        entryAssets: ["/assets/index-v2.js"],
      });
      expect(await newerPromise).toEqual({ ok: true });
      expect(reload).toHaveBeenCalledTimes(1);

      expect(await reopenForUpdate({ reload })).toEqual({ ok: false });
      expect(reload).toHaveBeenCalledTimes(1);
    } finally {
      script.remove();
      sessionStorage.clear();
      if (originalSw) {
        Object.defineProperty(navigator, "serviceWorker", originalSw);
      } else {
        delete (navigator as unknown as Record<string, unknown>).serviceWorker;
      }
    }
  });
});
