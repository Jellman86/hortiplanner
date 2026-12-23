import { describe, expect, it } from "vitest";
import {
  describeStock,
  labelOf,
  maxVerticalOffsetMm,
  sampleFitForStock,
  stockMismatchWarning,
  type LabelStockDetails,
  type PrinterDetails,
} from "./printing";

describe("printing", () => {
  it("knows which label a link prints", () => {
    expect(labelOf("/api/labels/containers/C000001")).toEqual({
      kind: "ContainerLabel",
      target: "C000001",
      potSizeId: null,
    });
    expect(labelOf("/api/labels/plants/abc?potSizeId=def")).toEqual({
      kind: "PlantLabel",
      target: "abc",
      potSizeId: "def",
    });
    expect(labelOf("/api/labels/bench-cards/abc")?.kind).toBe("BenchCard");
    expect(labelOf("/api/labels/places/abc")?.kind).toBe("PlaceLabel");
    expect(labelOf("/api/invoices/abc/pdf")).toBeNull();
  });

  it("describes stick-in stock with its safe soil-tip margin", () => {
    const stickIn: LabelStockDetails = {
      id: "s1",
      name: "Bluepoint 98 × 25 mm stick-in tags",
      form: "StickIn",
      widthMm: 98,
      heightMm: 25,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      ribbonNote: "110 mm × 300 m full resin",
      unprintableLeftMm: 0,
      unprintableRightMm: 25,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 20,
      speedIps: 3,
      notes: null,
    };

    expect(describeStock(stickIn)).toBe(
      "98 × 25 mm · Stick-in soil tag · 25 mm tip safe zone",
    );
  });

  it("warns when the printer's loaded roll does not match the label size", () => {
    const potRoll: LabelStockDetails = {
      id: "s2",
      name: "Bluepoint 51 × 34 mm pot stickers",
      form: "SelfAdhesive",
      widthMm: 51,
      heightMm: 34,
      mediaType: "Gap",
      gapMm: 2,
      printMethod: "ThermalTransfer",
      coreMm: 45,
      ribbonNote: null,
      unprintableLeftMm: 0,
      unprintableRightMm: 0,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 18,
      speedIps: 4,
      notes: null,
    };

    const printer: PrinterDetails = {
      id: "p1",
      name: "Zebra ZT230",
      address: "192.168.110.50",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 203,
      labels: ["PlantLabel", "BenchCard"],
      loadedStockId: potRoll.id,
      loadedStock: potRoll,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      darkness: 18,
      speedIps: 4,
      offsetXMm: 0,
      offsetYMm: 0,
      rotation: 0,
      maxWidthMm: 104,
    };

    expect(stockMismatchWarning(printer, { widthMm: 51, heightMm: 34 })).toBe(
      "",
    );
    expect(stockMismatchWarning(printer, { widthMm: 50, heightMm: 32 })).toBe(
      "",
    );
    expect(
      stockMismatchWarning(printer, { widthMm: 100, heightMm: 150 }),
    ).toContain("Bluepoint 51 × 34 mm pot stickers");

    const rotatedPrinter: PrinterDetails = { ...printer, rotation: 90 };
    expect(
      stockMismatchWarning(rotatedPrinter, { widthMm: 34, heightMm: 51 }),
    ).toBe("");

    const stickInRoll: LabelStockDetails = {
      ...potRoll,
      id: "s3",
      name: "Bluepoint 98 × 25 mm stick-in tags",
      form: "StickIn",
      widthMm: 98,
      heightMm: 25,
      unprintableRightMm: 25,
    };
    const stickInPrinter: PrinterDetails = {
      ...printer,
      loadedStockId: stickInRoll.id,
      loadedStock: stickInRoll,
    };
    expect(
      stockMismatchWarning(stickInPrinter, {
        widthMm: 98,
        heightMm: 25,
        unprintableRightMm: 0,
      }),
    ).toContain("25 mm safe zone");
    expect(
      stockMismatchWarning(stickInPrinter, {
        widthMm: 98,
        heightMm: 25,
        unprintableRightMm: 25,
      }),
    ).toBe("");
  });

  it("returns DPI-aware ZPL vertical offset limits and 25 mm for TSPL", () => {
    expect(maxVerticalOffsetMm("Zpl", 203)).toBe(15);
    expect(maxVerticalOffsetMm("Zpl", 300)).toBe(10);
    expect(maxVerticalOffsetMm("Zpl", 600)).toBe(5);
    expect(maxVerticalOffsetMm("Tspl", 300)).toBe(25);
  });

  it("ranks sample prints to match the loaded stock roll", () => {
    const stickIn: LabelStockDetails = {
      id: "s1",
      name: "Bluepoint 98 × 25 mm stick-in tags",
      form: "StickIn",
      widthMm: 98,
      heightMm: 25,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      ribbonNote: null,
      unprintableLeftMm: 0,
      unprintableRightMm: 25,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 20,
      speedIps: 3,
      notes: null,
    };
    const potSticker: LabelStockDetails = {
      ...stickIn,
      id: "s2",
      name: "Bluepoint 51 × 34 mm pot stickers",
      form: "SelfAdhesive",
      widthMm: 51,
      heightMm: 34,
      unprintableRightMm: 0,
    };
    const wideRoll: LabelStockDetails = {
      ...potSticker,
      id: "s3",
      name: "100 × 149 mm bench & package labels",
      widthMm: 100,
      heightMm: 149,
    };

    expect(sampleFitForStock("PlantLabel", stickIn).tier).toBe("best");
    expect(sampleFitForStock("BenchCard", stickIn).tier).toBe(
      "wide-recommended",
    );
    expect(sampleFitForStock("PlantPassport", potSticker).tier).toBe("best");
    expect(sampleFitForStock("BenchCard", wideRoll).tier).toBe("best");
    expect(sampleFitForStock("PlaceLabel", wideRoll).tier).toBe("best");
  });
});
