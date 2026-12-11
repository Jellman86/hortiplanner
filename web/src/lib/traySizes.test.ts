import { describe, expect, it } from "vitest";
import {
  missingFromSize,
  newTraySize,
  plantsIn,
  traySizeWords,
  withAnotherSize,
} from "./traySizes";

const modules = (
  quantity: number,
  cellsPerTray: number | null,
  trays = 1,
  traysChosen = false,
) => newTraySize({ modules: true, quantity, cellsPerTray, trays, traysChosen });

describe("another size of tray", () => {
  it("starts with the plants that have no tray yet", () => {
    const sizes = withAnotherSize([modules(80, 104)], 0, 104);
    expect(sizes.map((size) => size.quantity)).toEqual([80, 24]);
    expect(sizes[1]).toMatchObject({ modules: true, cellsPerTray: null });
  });

  it("takes what the full trays can't hold when the first size had them all", () => {
    const sizes = withAnotherSize([modules(232, 104, 2.5)], 0, 232);
    expect(sizes[0]).toMatchObject({ quantity: 208, trays: 2 });
    expect(sizes[1]?.quantity).toBe(24);
  });

  it("keeps the number of trays someone chose", () => {
    const sizes = withAnotherSize([modules(200, 104, 1.5, true)], 0, 200);
    expect(sizes[0]).toMatchObject({ quantity: 156, trays: 1.5 });
    expect(sizes[1]?.quantity).toBe(44);
  });

  it("starts empty when every plant already fits, or nobody has counted them", () => {
    expect(withAnotherSize([modules(80, 104)], 0, 80)[1]?.quantity).toBe(0);
    expect(withAnotherSize([modules(80, 104)], 0, null)[1]?.quantity).toBe(0);
    expect(
      withAnotherSize([newTraySize({ quantity: 80 })], 0, 80)[1]?.quantity,
    ).toBe(0);
  });

  it("never loses or makes plants", () => {
    const before = [modules(50, 60), modules(150, 45, 3.5)];
    expect(plantsIn(withAnotherSize(before, 1, 200))).toBe(200);
  });
});

describe("a size in words", () => {
  it("says the trays, and what is missing or won't fit", () => {
    expect(traySizeWords(modules(80, 104))).toEqual({
      trays: "1 module tray of 104",
      warning: null,
    });
    expect(traySizeWords(modules(10, null))).toEqual({
      trays: "Module trays",
      warning: "Choose how many cells each tray has.",
    });
    expect(traySizeWords(modules(40, 30)).warning).toBe(
      "40 plants won't fit in 1 tray of 30 cells. Add trays, or check the count.",
    );
    expect(traySizeWords(newTraySize({ quantity: 9, trays: 0.5 })).trays).toBe(
      "Half a seed tray",
    );
  });

  it("needs plants", () => {
    expect(missingFromSize(modules(0, 30))).toBe(
      "Say how many plants go into these trays.",
    );
    expect(missingFromSize(modules(1, 30))).toBeNull();
  });
});
