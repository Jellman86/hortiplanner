import { describe, expect, it } from "vitest";
import { aboutTray } from "./assistant.svelte";
import { filtersShowing, mergePage } from "./pageContext.svelte";

describe("mergePage", () => {
  it("is nowhere in particular until a screen says", () => {
    expect(mergePage([])).toEqual({ page: "", about: null, showing: null });
  });

  it("lets a screen inside another say more, keeping what it doesn't change", () => {
    expect(
      mergePage([
        { page: "Production" },
        { showing: "Filtered to growing" },
        { page: "Tray C000012", about: aboutTray("C000012") },
      ]),
    ).toEqual({
      page: "Tray C000012",
      about: aboutTray("C000012"),
      showing: "Filtered to growing",
    });
  });

  it("lets a screen clear what the one around it said", () => {
    expect(
      mergePage([
        { page: "Plants", about: aboutTray("C000012"), showing: "Searching" },
        { about: null, showing: null },
      ]),
    ).toEqual({ page: "Plants", about: null, showing: null });
  });
});

describe("filtersShowing", () => {
  it("says nothing when nothing is filtered", () => {
    expect(filtersShowing([])).toBe(null);
    expect(filtersShowing([null, false, "", undefined])).toBe(null);
  });

  it("says what it's filtered to", () => {
    expect(filtersShowing(["in stock"])).toBe("Filtered to in stock");
    expect(
      filtersShowing(["on plant health hold", "in Greenhouse 2"], "salvia"),
    ).toBe(
      "Filtered to on plant health hold, in Greenhouse 2, searching 'salvia'",
    );
  });

  it("says what's searched for alone", () => {
    expect(filtersShowing([], "  salvia ")).toBe("Searching 'salvia'");
  });

  it("is never longer than the server takes", () => {
    expect(filtersShowing(["x".repeat(500)])!.length).toBe(400);
  });
});
