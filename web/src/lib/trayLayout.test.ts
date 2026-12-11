import { describe, expect, it } from "vitest";
import {
  cellsUsedLine,
  layoutForRequest,
  suggestedTrays,
  trayLayoutShort,
  trayLayoutText,
} from "./trayLayout";

describe("trayLayoutText", () => {
  it.each([
    [1.5, 104, "In 1½ module trays of 104 cells"],
    [3, null, "In 3 seed trays"],
    [1, null, "In 1 seed tray"],
    [0.5, 60, "In half a module tray of 60 cells"],
    [1, 60, "In 1 module tray of 60 cells"],
    [2.5, null, "In 2½ seed trays"],
    [null, null, null],
  ])("reads %s trays of %s cells as a sentence", (trays, cells, expected) => {
    expect(trayLayoutText(trays, cells)).toBe(expected);
  });
});

describe("trayLayoutShort", () => {
  it.each([
    [1.5, 104, "1½ module trays of 104"],
    ["1", "60", "1 module tray of 60"],
    [0.5, null, "Half a seed tray"],
    [3, null, "3 seed trays"],
    [null, null, null],
  ])("reads %s trays of %s cells in a list", (trays, cells, expected) => {
    expect(trayLayoutShort(trays, cells)).toBe(expected);
  });
});

describe("cells used", () => {
  it.each([
    [2.5, 104, 210, "210 cells used in 2½ module trays of 104"],
    [0.5, 104, 52, "52 cells used in half a module tray of 104"],
    [0.5, 104, 1, "1 cell used in half a module tray of 104"],
    ["1", "60", "60", "60 cells used in 1 module tray of 60"],
    [2.5, 104, null, "In 2½ module trays of 104 cells"],
    [3, null, 200, "In 3 seed trays"],
  ])(
    "leads %s trays of %s cells with %s cells used, as the server does",
    (trays, cells, used, expected) => {
      expect(
        trayLayoutText(
          trays == null ? null : Number(trays),
          cells == null ? null : Number(cells),
          used,
        ),
      ).toBe(expected);
    },
  );

  it("says it the same way in a list", () => {
    expect(trayLayoutShort(2.5, 104, 210)).toBe(
      "210 cells used in 2½ module trays of 104",
    );
    expect(trayLayoutShort(0.5, 104, 52)).toBe(
      "52 cells used in half a module tray of 104",
    );
    expect(trayLayoutShort(0.5, null, 52)).toBe("Half a seed tray");
    expect(trayLayoutShort(25, 104, 2100)).toBe(
      "2,100 cells used in 25 module trays of 104",
    );
  });

  it.each([
    [210, 2.5, 104, "210 cells used out of 260 in 2½ trays.", true],
    [1, 0.5, 104, "1 cell used out of 52 in half a tray.", true],
    [104, 1, 104, "104 cells used out of 104 in 1 tray.", true],
    [
      1200,
      2,
      104,
      "1,200 plants won't fit in 2 trays of 104 cells. Add trays, or check the count.",
      false,
    ],
  ])(
    "while choosing, puts %s plants in %s trays of %s",
    (plants, trays, cells, text, fits) => {
      expect(cellsUsedLine(plants, trays, cells)).toEqual({ text, fits });
    },
  );

  it("says nothing for seed trays or without a count", () => {
    expect(cellsUsedLine(200, 2, null)).toBeNull();
    expect(cellsUsedLine(null, 2, 104)).toBeNull();
    expect(cellsUsedLine(0, 2, 104)).toBeNull();
  });
});

describe("suggestedTrays", () => {
  it.each([
    [200, 104, 2],
    [150, 104, 1.5],
    [30, 60, 0.5],
    [null, 60, 1],
    [200, null, 1],
  ])(
    "puts %s plants in %s-cell trays as %s trays",
    (plants, cells, expected) => {
      expect(suggestedTrays(plants, cells)).toBe(expected);
    },
  );
});

describe("layoutForRequest", () => {
  it("sends nothing unless the plants go into a tray", () => {
    expect(layoutForRequest("PotGroup", 2, 60)).toEqual({});
  });

  it("sends seed trays without cells", () => {
    expect(layoutForRequest("Tray", 1.5, null)).toEqual({ trays: 1.5 });
  });

  it("sends module trays with their cells", () => {
    expect(layoutForRequest("Tray", 2, 104)).toEqual({
      trays: 2,
      cellsPerTray: 104,
    });
  });
});
