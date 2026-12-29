// @vitest-environment jsdom
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LazyScreen from "../screens/LazyScreen.svelte";
import {
  appUpdate,
  checkStoredReleaseUpdate,
  markUpdateReady,
  noteAutoFocusedScanBox,
  resetAppUpdateForTests,
  startAppUpdateWatch,
  updateReadyMessage,
} from "./appUpdate.svelte";
import { currentPageEntryAssets } from "./lazy";

describe("appUpdate startup check and early message capture (fix 3)", () => {
  const originalSw = Object.getOwnPropertyDescriptor(
    navigator,
    "serviceWorker",
  );
  let scriptEl: HTMLScriptElement;

  beforeEach(() => {
    resetAppUpdateForTests();
    scriptEl = document.createElement("script");
    scriptEl.setAttribute("src", "/assets/index-v1.js");
    document.head.appendChild(scriptEl);
  });

  afterEach(() => {
    resetAppUpdateForTests();
    scriptEl.remove();
    if (originalSw) {
      Object.defineProperty(navigator, "serviceWorker", originalSw);
    } else {
      delete (navigator as unknown as Record<string, unknown>).serviceWorker;
    }
    vi.restoreAllMocks();
  });

  function installMockSw(
    onPostMessage: (data: unknown, port: MessagePort) => void,
  ) {
    const target = new EventTarget();
    const controller = {
      postMessage: (data: unknown, transfer?: Transferable[]) => {
        const port = transfer?.[0] as MessagePort | undefined;
        if (port) {
          onPostMessage(data, port);
        }
      },
    } as unknown as ServiceWorker;
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: {
        controller,
        addEventListener: target.addEventListener.bind(target),
        removeEventListener: target.removeEventListener.bind(target),
        dispatchEvent: target.dispatchEvent.bind(target),
        getRegistration: async () => ({ active: controller }),
      },
    });
    return target;
  }

  it("discovers a newer stored release on startup even when the push message was missed", async () => {
    installMockSw((data, port) => {
      const msg = data as { type?: string; entryAssets?: string[] };
      if (msg.type === "hortiplanner:check-update") {
        expect(msg.entryAssets).toEqual(["/assets/index-v1.js"]);
        port.postMessage({
          updateReady: true,
          release: "hortiplanner-rel-v2",
          entryAssets: ["/assets/index-v2.js"],
        });
      }
    });

    expect(currentPageEntryAssets()).toEqual(["/assets/index-v1.js"]);
    expect(appUpdate.ready).toBe(false);

    const found = await checkStoredReleaseUpdate();
    expect(found).toBe(true);
    expect(appUpdate.ready).toBe(true);
  });

  it("ignores a push message that matches the version already running in this tab", async () => {
    const target = installMockSw((data, port) => {
      const msg = data as { type?: string };
      if (msg.type === "hortiplanner:check-update") {
        port.postMessage({
          updateReady: false,
          entryAssets: ["/assets/index-v1.js"],
        });
      }
    });

    startAppUpdateWatch();
    await Promise.resolve();

    target.dispatchEvent(
      new MessageEvent("message", {
        data: {
          type: "hortiplanner:update-ready",
          release: "hortiplanner-rel-v1",
          entryAssets: ["/assets/index-v1.js"],
        },
      }),
    );
    expect(appUpdate.ready).toBe(false);

    // Extra lazy-screen CSS injected into <head> at runtime must not trigger a false mismatch.
    const lazyCss = document.createElement("link");
    lazyCss.rel = "stylesheet";
    lazyCss.setAttribute("href", "/assets/Overview-chunk.css");
    document.head.appendChild(lazyCss);
    try {
      target.dispatchEvent(
        new MessageEvent("message", {
          data: {
            type: "hortiplanner:update-ready",
            release: "hortiplanner-rel-v1",
            entryAssets: ["/assets/index-v1.js"],
          },
        }),
      );
      expect(appUpdate.ready).toBe(false);
    } finally {
      lazyCss.remove();
    }

    target.dispatchEvent(
      new MessageEvent("message", {
        data: {
          type: "hortiplanner:update-ready",
          release: "hortiplanner-rel-v2",
          entryAssets: ["/assets/index-v2.js"],
        },
      }),
    );
    expect(appUpdate.ready).toBe(true);
  });

  it("suppresses the top update-ready banner while a screen is showing its reopen prompt (fix 6)", async () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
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
      markUpdateReady();

      const instance = mount(LazyScreen, {
        target: host,
        props: {
          load: async () => {
            throw new TypeError("Failed to fetch dynamically imported module");
          },
          children: createRawSnippet(() => ({ render: () => "<p>OK</p>" })),
        },
      });
      flushSync();
      await new Promise((r) => setTimeout(r, 0));
      flushSync();

      expect(appUpdate.reopenPromptVisible).toBe(true);

      unmount(instance);
      flushSync();
      expect(appUpdate.reopenPromptVisible).toBe(false);
    } finally {
      host.remove();
    }
  });

  it("holds the update-ready banner while a field has focus and mentions saving work and unsaved photos (fix 7)", async () => {
    const input = document.createElement("input");
    const scanInput = document.createElement("input");
    document.body.append(input, scanInput);
    try {
      startAppUpdateWatch();
      input.focus();
      markUpdateReady();
      // Held while a field has focus so the page isn't pushed down while typing.
      expect(appUpdate.showBanner).toBe(false);

      // Blurring the field reveals the banner asynchronously (safe during Svelte DOM unmounts).
      input.blur();
      await Promise.resolve();
      expect(appUpdate.showBanner).toBe(true);

      // Once visible, focusing another field keeps it steady instead of jumping the page up.
      input.focus();
      await Promise.resolve();
      expect(appUpdate.showBanner).toBe(true);

      // Untouched auto-focused scan box on desktop does not block the banner, until someone types in it.
      resetAppUpdateForTests();
      startAppUpdateWatch();
      noteAutoFocusedScanBox(scanInput);
      scanInput.focus();
      markUpdateReady();
      expect(appUpdate.showBanner).toBe(true);

      resetAppUpdateForTests();
      startAppUpdateWatch();
      noteAutoFocusedScanBox(scanInput);
      scanInput.focus();
      scanInput.value = "C00";
      scanInput.dispatchEvent(new Event("input", { bubbles: true }));
      markUpdateReady();
      expect(appUpdate.showBanner).toBe(false);
      scanInput.blur();
      await Promise.resolve();
      expect(appUpdate.showBanner).toBe(true);

      // Wording tells people to save what they're doing and warns about unsaved photos.
      expect(updateReadyMessage(0, 0)).toContain(
        "Save what you're doing before you reload.",
      );
      expect(updateReadyMessage(2, 0)).toContain(
        "waiting on this device stays saved",
      );
      expect(updateReadyMessage(0, 1)).toContain("1 photo waiting to be saved");
      expect(updateReadyMessage(1, 3)).toContain(
        "3 photos waiting to be saved",
      );
    } finally {
      input.remove();
      scanInput.remove();
    }
  });
});
