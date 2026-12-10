import { afterEach, describe, expect, it, vi } from "vitest";
import {
  parseProductionLayout,
  readProductionLayout,
  shownLayout,
  wideEnoughForLayouts,
  writeProductionLayout,
} from "./productionLayout";

describe("production layout", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("starts on the list and only accepts the layouts there are", () => {
    expect(parseProductionLayout(null)).toBe("list");
    expect(parseProductionLayout("table")).toBe("table");
    expect(parseProductionLayout("cards")).toBe("cards");
    expect(parseProductionLayout("grid")).toBe("list");
  });

  it("shows the list when there isn't room for cards or a table", () => {
    expect(shownLayout("table", wideEnoughForLayouts - 1)).toBe("list");
    expect(shownLayout("cards", wideEnoughForLayouts)).toBe("cards");
  });

  it("remembers the choice on this device, and copes when storage is refused", () => {
    const kept = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => kept.set(key, value),
    });
    writeProductionLayout("table");
    expect(readProductionLayout()).toBe("table");

    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(readProductionLayout()).toBe("list");
    expect(() => writeProductionLayout("cards")).not.toThrow();
  });
});
