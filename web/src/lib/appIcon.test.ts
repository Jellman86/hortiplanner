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
  const headLinks: Array<{
    rel: string;
    type?: string;
    attrs: Record<string, string>;
    href: string;
    setAttribute: (name: string, value: string) => void;
    remove: () => void;
  }> = [];

  function makeLink(rel: string, href = "") {
    const attrs: Record<string, string> = { href };
    const node = {
      rel,
      type: "",
      attrs,
      get href() {
        return attrs.href ?? "";
      },
      set href(value: string) {
        attrs.href = value;
      },
      setAttribute(name: string, value: string) {
        attrs[name] = value;
      },
      remove() {
        const index = headLinks.indexOf(node);
        if (index >= 0) {
          headLinks.splice(index, 1);
        }
      },
    };
    return node;
  }

  beforeEach(() => {
    store.clear();
    headLinks.length = 0;
    headLinks.push(
      makeLink("icon", "/icons/ledger.png"),
      makeLink("shortcut icon", "/icons/ledger.png"),
      makeLink("apple-touch-icon", "/icons/ledger.png"),
    );
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      clear: () => store.clear(),
    });
    vi.stubGlobal("document", {
      head: {
        appendChild: (node: (typeof headLinks)[number]) => {
          headLinks.push(node);
          return node;
        },
      },
      createElement: () => makeLink(""),
      querySelectorAll: (selector: string) => {
        const match = /^link\[rel="([^"]+)"\]$/.exec(selector);
        return match ? headLinks.filter((item) => item.rel === match[1]) : [];
      },
      querySelector: (selector: string) => {
        const match = /^link\[rel="([^"]+)"\]$/.exec(selector);
        return match
          ? (headLinks.find((item) => item.rel === match[1]) ?? null)
          : null;
      },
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

  it("persists a chosen icon and replaces favicon, shortcut icon and touch icon links", () => {
    const initialIcon = headLinks.find((item) => item.rel === "icon");
    chooseAppIcon("potting");

    expect(appIcon.id).toBe("potting");
    expect(currentAppIconSrc()).toBe("/icons/potting.png");
    expect(store.get(appIconKey)).toBe("potting");

    const updatedIcon = headLinks.find((item) => item.rel === "icon");
    const shortcutIcon = headLinks.find((item) => item.rel === "shortcut icon");
    const touchIcon = headLinks.find((item) => item.rel === "apple-touch-icon");
    expect(updatedIcon).not.toBe(initialIcon);
    expect(updatedIcon?.href).toBe("/icons/potting.png");
    expect(shortcutIcon?.href).toBe("/icons/potting.png");
    expect(touchIcon?.href).toBe("/icons/potting.png");
  });
});
