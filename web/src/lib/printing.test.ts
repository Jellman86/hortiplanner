import { describe, expect, it } from "vitest";
import {
  darknessFromRoll,
  shortLabelMm,
  describeLiveStatus,
  describeOffset,
  describePrints,
  describeStock,
  labelOf,
  maxDarknessFor,
  maxVerticalOffsetMm,
  numberOrNull,
  presetsToAdd,
  printableKinds,
  printerPresets,
  printerRequest,
  sampleFitForStock,
  samplesFor,
  stockPresets,
  stockMismatchWarning,
  type LabelStockDetails,
  type PrinterDetails,
  type PrinterStatusResponse,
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
    expect(sampleFitForStock("PackagePassport", wideRoll).tier).toBe("best");
    expect(sampleFitForStock("PackagePassport", stickIn).tier).toBe(
      "wide-recommended",
    );

    const first = (labels: PrinterDetails["labels"], roll: LabelStockDetails) =>
      samplesFor({ labels, loadedStock: roll }, printableKinds)[0].kind;
    // Of the kinds that fit the roll best, one this printer is used for comes first.
    expect(first(["PlantLabel", "BenchCard"], wideRoll)).toBe("BenchCard");
    expect(first(["PlaceLabel"], wideRoll)).toBe("PlaceLabel");
    expect(first(["BenchCard", "ContainerLabel"], stickIn)).toBe(
      "ContainerLabel",
    );
    expect(
      samplesFor({ labels: [], loadedStock: null }, printableKinds),
    ).toHaveLength(6);
  });

  it("says what a printer is for and where its printing has moved to", () => {
    expect(
      describePrints({ labels: ["PlaceLabel", "PlantLabel"] }, printableKinds),
    ).toBe("Prints plant labels and place labels.");
    expect(describePrints({ labels: [] }, printableKinds)).toBe(
      "No labels are sent to this printer yet.",
    );
    expect(describeOffset(0, 0)).toBe("Printing hasn't been moved.");
    expect(describeOffset(1.5, -0.5)).toBe(
      "Printing is moved 1.5 mm right and 0.5 mm up.",
    );
    expect(describeOffset(-2, 0)).toBe("Printing is moved 2 mm left.");
  });

  it("sends a printer back as it was, with empty settings left to the printer", () => {
    const printer: PrinterDetails = {
      id: "p1",
      name: "Zebra ZT230",
      address: "192.168.110.50",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 203,
      labels: ["PlantLabel"],
      loadedStockId: null,
      loadedStock: null,
      printMethod: null,
      mediaType: "Gap",
      gapMm: 2,
      darkness: 0,
      speedIps: null,
      offsetXMm: 1.5,
      offsetYMm: 0,
      rotation: 90,
      maxWidthMm: 104,
    };
    const request = printerRequest(printer);
    expect(request).not.toHaveProperty("id");
    expect(request).not.toHaveProperty("loadedStock");
    expect(request).toMatchObject({
      darkness: 0,
      speedIps: null,
      offsetXMm: 1.5,
      rotation: 90,
      maxWidthMm: 104,
      afterPrinting: null,
    });
    expect(numberOrNull("")).toBeNull();
    expect(numberOrNull(0)).toBe(0);
    expect(maxDarknessFor("Tspl")).toBe(15);
    expect(maxDarknessFor("Zpl")).toBe(30);
  });

  it("provides the Brother TJ-4020TN ZPL 203 dpi preset with expected defaults", () => {
    const preset = printerPresets.find(
      (item) => item.id === "brother-tj4020tn-203",
    );
    expect(preset).toBeDefined();
    expect(preset?.label).toBe("Brother TJ-4020TN (203 dpi, Ethernet, ZPL)");
    expect(preset?.note).toContain("Ethernet");
    expect(preset?.note).toContain("50 mm");
    expect(preset?.defaults).toEqual({
      name: "Brother TJ-4020TN",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 203,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      darkness: 18,
      speedIps: 4,
      maxWidthMm: 104,
      labels: ["PlantLabel", "ContainerLabel", "PlantPassport"],
    });
  });

  it("keeps a roll as dark on a TSPL printer as on a Zebra", () => {
    expect([0, 16, 17, 30].map((n) => darknessFromRoll("Tspl", n))).toEqual([
      0, 8, 9, 15,
    ]);
    expect(darknessFromRoll("Zpl", 17)).toBe(17);
  });

  it("warns about labels too short for some printers to pull back", () => {
    const loaded = (widthMm: number, heightMm: number, mediaType = "Gap") =>
      ({
        widthMm,
        heightMm,
        mediaType,
      }) as LabelStockDetails;
    expect(shortLabelMm({ loadedStock: loaded(51, 25), rotation: 0 })).toBe(25);
    // Turned a quarter, the label feeds by its long side.
    expect(shortLabelMm({ loadedStock: loaded(98, 25), rotation: 90 })).toBe(
      null,
    );
    expect(shortLabelMm({ loadedStock: loaded(100, 149), rotation: 0 })).toBe(
      null,
    );
    expect(
      shortLabelMm({ loadedStock: loaded(51, 25, "Continuous"), rotation: 0 }),
    ).toBe(null);
    expect(shortLabelMm({ loadedStock: null, rotation: 0 })).toBe(null);
  });

  it("offers only the ready-made rolls that aren't added yet", () => {
    expect(presetsToAdd([])).toEqual(stockPresets);
    const added = [{ name: ` ${stockPresets[0].stock.name.toUpperCase()} ` }];
    expect(presetsToAdd(added)).toEqual(stockPresets.slice(1));
    expect(presetsToAdd(stockPresets.map((preset) => preset.stock))).toEqual(
      [],
    );
  });

  it("summarises Zebra live host status flags in plain English", () => {
    const ready: PrinterStatusResponse = {
      online: true,
      latencyMs: 4,
      resolvedAddress: "192.168.110.50",
      twoWaySupported: true,
      identity: {
        model: "ZT230-203dpi ZPL",
        firmware: "V72.20.21Z",
        dotsPerInch: 203,
        memory: "2104KB",
      },
      liveStatus: {
        paperOut: false,
        paused: false,
        headOpen: false,
        ribbonOut: false,
        bufferFull: false,
        headTooHot: false,
        headTooCold: false,
        thermalTransferMode: true,
        formatsInBuffer: 0,
        labelLengthDots: 200,
        jammed: false,
        printing: false,
        otherFault: false,
      },
    };
    expect(describeLiveStatus(ready).level).toBe("ready");
    expect(describeLiveStatus(ready).summary).toBe(
      "It's ready to print, with labels and ribbon loaded.",
    );

    const ribbonFault: PrinterStatusResponse = {
      ...ready,
      liveStatus: { ...ready.liveStatus!, ribbonOut: true, paused: true },
    };
    expect(describeLiveStatus(ribbonFault).level).toBe("problem");
    expect(describeLiveStatus(ribbonFault).alerts).toEqual([
      "It has run out of ribbon.",
      "It's paused.",
    ]);

    const waiting: PrinterStatusResponse = {
      ...ready,
      liveStatus: { ...ready.liveStatus!, formatsInBuffer: 1 },
    };
    expect(describeLiveStatus(waiting)).toMatchObject({
      level: "warn",
      summary: "1 label is waiting to print.",
    });

    const jammed: PrinterStatusResponse = {
      ...ready,
      liveStatus: { ...ready.liveStatus!, jammed: true },
    };
    expect(describeLiveStatus(jammed)).toMatchObject({
      level: "problem",
      summary: "Its labels have jammed.",
    });
    // A TSPL printer doesn't say whether it uses a ribbon.
    const printing: PrinterStatusResponse = {
      ...ready,
      liveStatus: {
        ...ready.liveStatus!,
        printing: true,
        thermalTransferMode: null,
      },
    };
    expect(describeLiveStatus(printing).summary).toBe("It's printing now.");

    const oneWay: PrinterStatusResponse = {
      ...ready,
      twoWaySupported: false,
      identity: null,
      liveStatus: null,
    };
    expect(describeLiveStatus(oneWay).level).toBe("ready");
    expect(describeLiveStatus(oneWay).summary).toContain(
      "It's switched on and answering.",
    );
  });
});
