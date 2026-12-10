import { describe, expect, it } from "vitest";
import { trayLayoutText } from "./trayLayout";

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
