import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  appIcon,
  appIconKey,
  appIcons,
  appIconUrl,
  chooseAppIcon,
  currentAppIconSrc,
  initAppIcon,
  parseAppIcon,
} from "./appIcon.svelte";

describe("appIcon", () => {
  const store = new Map<string, string>();
  const link = { href: "/logo-96.png" };

  beforeEach(() => {
    store.clear();
    link.href = "/logo-96.png";
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      clear: () => store.clear(),
    });
    vi.stubGlobal("document", {
      querySelector: (selector: string) =>
        selector === 'link[rel="icon"]' ? link : null,
    });
    initAppIcon();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("defaults to the linen ledger icon when nothing is saved or storage is unknown", () => {
    expect(parseAppIcon(null)).toBe("ledger");
    expect(parseAppIcon("unknown-icon")).toBe("ledger");
    expect(appIcon.id).toBe("ledger");
    expect(currentAppIconSrc()).toBe("/icons/ledger.png");
  });

  it("exposes all ten curated icon options with unique ids and paths", () => {
    expect(appIcons).toHaveLength(10);
    expect(new Set(appIcons.map((item) => item.id)).size).toBe(10);
    expect(new Set(appIcons.map((item) => item.src)).size).toBe(10);
    for (const item of appIcons) {
      expect(appIconUrl(item.id)).toBe(item.src);
    }
  });

  it("persists a chosen icon and updates the browser tab favicon", () => {
    chooseAppIcon("potting");

    expect(appIcon.id).toBe("potting");
    expect(currentAppIconSrc()).toBe("/icons/potting.png");
    expect(store.get(appIconKey)).toBe("potting");
    expect(link.href).toBe("/icons/potting.png");
  });
});
