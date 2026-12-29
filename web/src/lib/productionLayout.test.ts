import { afterEach, describe, expect, it, vi } from "vitest";
import {
  parseProductionLayout,
  readProductionLayout,
  shownLayout,
  writeProductionLayout,
} from "./productionLayout";

describe("production layout", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("starts on the table on wide screens and only accepts the layouts there are", () => {
    expect(parseProductionLayout(null)).toBe("table");
    expect(parseProductionLayout("table")).toBe("table");
    expect(parseProductionLayout("cards")).toBe("cards");
    expect(parseProductionLayout("list")).toBe("list");
    expect(parseProductionLayout("grid")).toBe("table");
  });

  it("shows the list when there isn't room for cards or a table", () => {
    expect(shownLayout("table", false)).toBe("list");
    expect(shownLayout("cards", true)).toBe("cards");
  });

  it("remembers the choice on this device, and copes when storage is refused", () => {
    const kept = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => kept.set(key, value),
    });
    writeProductionLayout("list");
    expect(readProductionLayout()).toBe("list");

    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(readProductionLayout()).toBe("table");
    expect(() => writeProductionLayout("cards")).not.toThrow();
  });
});
