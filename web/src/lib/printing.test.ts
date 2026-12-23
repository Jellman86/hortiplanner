import { describe, expect, it } from "vitest";
import {
  describeStock,
  labelOf,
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
  });
});
