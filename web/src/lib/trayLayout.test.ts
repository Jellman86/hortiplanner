import { describe, expect, it } from "vitest";
import {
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
