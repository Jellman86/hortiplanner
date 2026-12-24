import { describe, expect, it } from "vitest";
import {
  defaultFieldOrder,
  describeMargins,
  inferStockForm,
  kindsOfLabel,
  labelDensityAdvice,
  moveField,
  normalizeFieldOrder,
  reorderField,
  sizeAdvice,
  sizeLabel,
  widestPrint,
  withCopies,
} from "./labels";

describe("printing labels", () => {
  it("asks for copies only when there's more than one", () => {
    expect(withCopies("/api/labels/plants/p", 1)).toBe("/api/labels/plants/p");
    expect(withCopies("/api/labels/plants/p", 5)).toBe(
      "/api/labels/plants/p?copies=5",
    );
    expect(withCopies("/api/labels/plants/p?potSizeId=z", 2)).toBe(
      "/api/labels/plants/p?potSizeId=z&copies=2",
    );
  });

  it("names sizes width first", () => {
    expect(sizeLabel({ width: 70, height: 25 })).toBe("70 × 25 mm");
  });

  it("sums up the blank edges on one line", () => {
    expect(describeMargins({})).toBe("No edges are left blank.");
    expect(describeMargins({ right: 25 })).toBe(
      "Left blank: 25 mm on the right.",
    );
    expect(describeMargins({ left: 2, right: 25, top: 1 })).toBe(
      "Left blank: 2 mm on the left, 25 mm on the right and 1 mm at the top.",
    );
  });

  it("only offers roll sizes the printer can print", () => {
    for (const kind of kindsOfLabel) {
      expect(kind.sizes.length).toBeGreaterThan(0);

      for (const size of kind.sizes) {
        expect(size.width).toBeLessThanOrEqual(widestPrint);
        expect(sizeAdvice(size)).toEqual({ problem: "", warning: "" });
      }
    }
  });

  it("keeps plant and package passport layouts locked to APHA rules", () => {
    const plantLabel = kindsOfLabel.find((item) => item.kind === "PlantLabel");
    const benchCard = kindsOfLabel.find((item) => item.kind === "BenchCard");
    const plantPassport = kindsOfLabel.find(
      (item) => item.kind === "PlantPassport",
    );
    const packagePassport = kindsOfLabel.find(
      (item) => item.kind === "PackagePassport",
    );
    expect(plantLabel?.reorderableFields).toEqual([
      "plant",
      "botanical",
      "care",
      "price",
      "nursery",
    ]);
    expect(benchCard?.reorderableFields).toEqual([
      "plant",
      "botanical",
      "care",
    ]);
    expect(plantPassport?.reorderableFields).toBeUndefined();
    expect(plantPassport?.lockedNotice).toContain("APHA");
    expect(packagePassport?.reorderableFields).toBeUndefined();
    expect(packagePassport?.allowsSafeMargins).toBe(false);
    expect(packagePassport?.lockedNotice).toContain("APHA");
  });

  it("includes default 25 mm tip safe margin on the Bluepoint stick-in preset", () => {
    const plantLabel = kindsOfLabel.find((item) => item.kind === "PlantLabel");
    const stickIn = plantLabel?.sizes.find(
      (item) => item.width === 98 && item.height === 25,
    );
    expect(stickIn?.defaultMargins).toEqual({ right: 25 });
  });

  it("refuses sizes or safe margins that leave too little printable area and warns above 104 mm", () => {
    expect(sizeAdvice({ width: 10, height: 25 }).problem).toContain(
      "between 15 and 300 mm",
    );
    expect(sizeAdvice({ width: 50, height: Number.NaN }).problem).not.toBe("");
    expect(sizeAdvice({ width: 98, height: 25 }, { right: 25 })).toEqual({
      problem: "",
      warning: "",
    });
    expect(
      sizeAdvice({ width: 30, height: 25 }, { left: 10, right: 10 }).problem,
    ).toContain("15 × 15 mm");
    expect(sizeAdvice({ width: 105, height: 148 }).warning).toContain("104 mm");
    expect(sizeAdvice({ width: 105, height: 148 }).problem).toBe("");
  });

  it("normalises, moves and reorders draggable label fields safely", () => {
    expect(normalizeFieldOrder(null)).toEqual(defaultFieldOrder);
    expect(normalizeFieldOrder(["price", "plant", "unknown"])).toEqual([
      "price",
      "plant",
      "botanical",
      "care",
      "nursery",
    ]);
    expect(moveField(defaultFieldOrder, "price", -1)).toEqual([
      "plant",
      "botanical",
      "price",
      "care",
      "nursery",
    ]);
    expect(moveField(defaultFieldOrder, "plant", -1)).toEqual(
      defaultFieldOrder,
    );
    expect(reorderField(defaultFieldOrder, "price", "plant")).toEqual([
      "price",
      "plant",
      "botanical",
      "care",
      "nursery",
    ]);
  });

  it("infers physical stock form and reports printable-area density honestly", () => {
    expect(
      inferStockForm("PlantLabel", { width: 98, height: 25 }, { right: 25 }),
    ).toBe("StickIn");
    expect(inferStockForm("PlantLabel", { width: 51, height: 34 }, {})).toBe(
      "SelfAdhesive",
    );
    expect(inferStockForm("BenchCard", { width: 100, height: 149 }, {})).toBe(
      "Card",
    );
    expect(
      inferStockForm("PlantLabel", { width: 98, height: 25 }, {}, "LoopLock"),
    ).toBe("LoopLock");

    const tight = labelDensityAdvice(
      { width: 98, height: 25 },
      { right: 25 },
      5,
      "Standard",
    );
    expect(tight.printableWidthMm).toBe(73);
    expect(tight.printableHeightMm).toBe(25);
    expect(tight.level).toBe("tight");

    const comfortable = labelDensityAdvice(
      { width: 51, height: 34 },
      {},
      4,
      "Standard",
    );
    expect(comfortable.level).toBe("good");
  });
});
