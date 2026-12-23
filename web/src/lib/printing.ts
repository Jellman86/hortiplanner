import { api } from "../api/client";
import type { Schemas } from "./types";

export type PrinterDetails = Schemas["PrinterDetails"];
export type PrinterRequest = Schemas["PrinterRequest"];
export type LabelStockDetails = Schemas["LabelStockDetails"];
export type LabelStockRequest = Schemas["LabelStockRequest"];
export type LabelKind = Schemas["LabelKind"];
export type LabelStockForm = Schemas["LabelStockForm"];
export type PrinterMediaType = Schemas["PrinterMediaType"];
export type PrinterPrintMethod = Schemas["PrinterPrintMethod"];
export type PrinterAction = Schemas["PrinterAction"];
export type PrinterStatusResponse = Schemas["PrinterStatusResponse"];
export type ZplLiveStatus = Schemas["ZplLiveStatus"];
export type ZplHostIdentity = Schemas["ZplHostIdentity"];

/** What a label link prints, so the same label can go straight to a printer instead. */
export function labelOf(
  href: string,
  kindOverride?: LabelKind,
): { kind: LabelKind; target: string; potSizeId: string | null } | null {
  const url = new URL(href, "https://hortiplanner.invalid");
  const [, , , what, target] = url.pathname.split("/");
  const kinds: Record<string, LabelKind> = {
    containers: "ContainerLabel",
    plants: "PlantLabel",
    "bench-cards": "BenchCard",
    places: "PlaceLabel",
    passports: "PlantPassport",
  };
  const kind = kindOverride ?? (what ? kinds[what] : undefined);

  return kind && target
    ? {
        kind,
        target: decodeURIComponent(target),
        potSizeId: url.searchParams.get("potSizeId"),
      }
    : null;
}

let knownPrinters: Promise<PrinterDetails[]> | null = null;
let knownStocks: Promise<LabelStockDetails[]> | null = null;
let knownStyles: Promise<Record<string, Schemas["LabelStyle"]>> | null = null;

/** The nursery's printers, asked for once per visit. */
export function printers(): Promise<PrinterDetails[]> {
  knownPrinters ??= api
    .GET("/api/printers")
    .then(({ data }) => data ?? [])
    .catch(() => {
      knownPrinters = null;
      return [];
    });
  return knownPrinters;
}

/** After printers change, the next print button asks again. */
export function forgetPrinters() {
  knownPrinters = null;
}

/** The nursery's physical label rolls, asked for once per visit. */
export function labelStocks(): Promise<LabelStockDetails[]> {
  knownStocks ??= api
    .GET("/api/label-stocks")
    .then(({ data }) => data ?? [])
    .catch(() => {
      knownStocks = null;
      return [];
    });
  return knownStocks;
}

export function forgetLabelStocks() {
  knownStocks = null;
}

/** The nursery's saved label sizes, asked for once per visit for roll-mismatch checks. */
export function labelStyles(): Promise<Record<string, Schemas["LabelStyle"]>> {
  knownStyles ??= api
    .GET("/api/settings/labels")
    .then(({ data }) => (data ?? {}) as Record<string, Schemas["LabelStyle"]>)
    .catch(() => {
      knownStyles = null;
      return {};
    });
  return knownStyles;
}

export function forgetLabelStyles() {
  knownStyles = null;
}

export const printProblems: Record<string, string> = {
  MultiPagePassport:
    "This passport needs several pages. Open the PDF instead and print every page. Nothing was sent to the printer.",
  LabelTooSmall:
    "The label stock is too small for this passport. Choose a larger label.",
  "not-found": "Hortiplanner couldn't find a printer at that address.",
  "not-allowed":
    "That address belongs to the server itself, so it can't be a printer.",
  unreachable:
    "The printer didn't answer. Check it's switched on, on the network, and the address is right.",
};

export const languages: {
  language: Schemas["PrinterLanguage"];
  label: string;
}[] = [
  { language: "Zpl", label: "ZPL: Zebra, Citizen and printers that copy it" },
  { language: "Tspl", label: "TSPL: TSC and printers that copy it" },
];

export const printableKinds: {
  kind: LabelKind;
  label: string;
  shortLabel: string;
}[] = [
  { kind: "PlantLabel", label: "Plant labels", shortLabel: "Plant" },
  { kind: "ContainerLabel", label: "Tray labels", shortLabel: "Tray" },
  { kind: "BenchCard", label: "Bench cards", shortLabel: "Bench card" },
  { kind: "PlantPassport", label: "Plant passports", shortLabel: "Passport" },
  {
    kind: "PackagePassport",
    label: "Package passports",
    shortLabel: "Package passport",
  },
  { kind: "PlaceLabel", label: "Place labels", shortLabel: "Place" },
];

export const stockFormLabels: Record<LabelStockForm, string> = {
  SelfAdhesive: "Self-adhesive sticker",
  StickIn: "Stick-in soil tag",
  LoopLock: "Loop-lock tie tag",
  Card: "Bench card / tag",
};

export const mediaTypeLabels: Record<PrinterMediaType, string> = {
  Gap: "Gap or notch between labels",
  BlackMark: "Black mark on the backing",
  Continuous: "Continuous roll (no gaps)",
};

export const printMethodLabels: Record<PrinterPrintMethod, string> = {
  ThermalTransfer: "Thermal transfer (with resin ribbon)",
  DirectThermal: "Direct thermal (no ribbon, indoor only)",
};

export type PrinterPreset = {
  id: string;
  label: string;
  note: string;
  defaults: Partial<PrinterRequest>;
};

export const printerPresets: PrinterPreset[] = [
  {
    id: "zebra-zt230-203",
    label: "Zebra ZT230 (203 dpi, Ethernet)",
    note: "Industrial metal printer. Takes 76 mm cores, 450 m resin ribbons and stiff stick-in soil tags.",
    defaults: {
      name: "Zebra ZT230",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 203,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      darkness: 20,
      speedIps: 4,
      maxWidthMm: 104,
      labels: ["PlantLabel", "ContainerLabel", "PlantPassport"],
    },
  },
  {
    id: "zebra-zt-300",
    label: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    note: "High-resolution industrial Zebra for fine text, dense QR codes and large rolls.",
    defaults: {
      name: "Zebra ZT (300 dpi)",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 300,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      darkness: 20,
      speedIps: 4,
      maxWidthMm: 104,
      labels: ["PlantLabel", "ContainerLabel", "PlantPassport"],
    },
  },
  {
    id: "zebra-desktop-300",
    label: "Zebra GX430t / ZD421t (300 dpi)",
    note: "Compact desktop Zebra for pot stickers and plant passports.",
    defaults: {
      name: "Potting bench Zebra",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 300,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      darkness: 18,
      speedIps: 4,
      maxWidthMm: 104,
      labels: ["PlantLabel", "ContainerLabel", "PlantPassport"],
    },
  },
  {
    id: "tsc-300",
    label: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    note: "Native TSPL desktop printer supporting 300 m resin ribbons.",
    defaults: {
      name: "TSC label printer",
      port: 9100,
      language: "Tspl",
      dotsPerInch: 300,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      darkness: 10,
      speedIps: 4,
      maxWidthMm: 108,
      labels: ["PlantLabel", "ContainerLabel", "PlantPassport"],
    },
  },
  {
    id: "citizen-cls631",
    label: "Citizen CL-S631 (300 dpi, ZPL)",
    note: "All-metal mechanism, 360 m ribbons and thick stick-in tag support via ZPL emulation.",
    defaults: {
      name: "Citizen CL-S631",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 300,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      darkness: 18,
      speedIps: 4,
      maxWidthMm: 104,
      labels: ["PlantLabel", "ContainerLabel", "PlantPassport"],
    },
  },
  {
    id: "pi-bridge",
    label: "USB printer via Raspberry Pi (p910nd)",
    note: "Uses raw TCP ports 9100, 9101 or 9102 on a Raspberry Pi bridged to a USB label printer.",
    defaults: {
      name: "Bench printer (Pi)",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 203,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      maxWidthMm: 104,
      labels: ["PlantLabel", "ContainerLabel"],
    },
  },
  {
    id: "custom",
    label: "Other network label printer",
    note: "Enter your own language, resolution and port.",
    defaults: {
      name: "",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 300,
      printMethod: "ThermalTransfer",
      mediaType: "Gap",
      gapMm: 2,
      maxWidthMm: 104,
      labels: ["PlantLabel", "ContainerLabel"],
    },
  },
];

export type StockPreset = {
  id: string;
  summary: string;
  stock: LabelStockRequest;
};

export const stockPresets: StockPreset[] = [
  {
    id: "bluepoint-stickin-98x25",
    summary: "200 micron PVC soil tags, 76 mm core, 25 mm tip kept clear",
    stock: {
      name: "Bluepoint 98 × 25 mm stick-in tags",
      form: "StickIn",
      widthMm: 98,
      heightMm: 25,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      ribbonNote: "110 mm × 300 m full resin (outside wound)",
      unprintableLeftMm: 0,
      unprintableRightMm: 25,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 20,
      speedIps: 3,
      notes:
        "Leaves the pointed 25 mm soil tip blank so names and prices stay above the compost.",
    },
  },
  {
    id: "bluepoint-pot-51x34",
    summary: "Poly-Tac Wet waterproof pot & tray stickers, 45 mm core",
    stock: {
      name: "Bluepoint 51 × 34 mm pot stickers",
      form: "SelfAdhesive",
      widthMm: 51,
      heightMm: 34,
      mediaType: "Gap",
      gapMm: 2,
      printMethod: "ThermalTransfer",
      coreMm: 45,
      ribbonNote: "110 mm × 300 m full resin (outside wound)",
      unprintableLeftMm: 0,
      unprintableRightMm: 0,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 18,
      speedIps: 4,
      notes: "Waterproof gloss synthetic labels made to stick on damp pots.",
    },
  },
  {
    id: "pp-50x25",
    summary: "Standard waterproof polypropylene pot, tray and passport roll",
    stock: {
      name: "50 × 25 mm polypropylene labels",
      form: "SelfAdhesive",
      widthMm: 50,
      heightMm: 25,
      mediaType: "Gap",
      gapMm: 2,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      ribbonNote: "Full resin ribbon (outside wound)",
      unprintableLeftMm: 0,
      unprintableRightMm: 0,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 18,
      speedIps: 4,
    },
  },
  {
    id: "bluepoint-card-100x149",
    summary: "Wide waterproof synthetic stickers for bench cards and packages",
    stock: {
      name: "100 × 149 mm bench & package labels",
      form: "SelfAdhesive",
      widthMm: 100,
      heightMm: 149,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      ribbonNote: "110 mm × 300 m full resin (outside wound)",
      unprintableLeftMm: 0,
      unprintableRightMm: 0,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 18,
      speedIps: 4,
    },
  },
  {
    id: "slim-stickin-100x19",
    summary: "Slim 19 mm PVC stick-in soil tags with 25 mm tip kept clear",
    stock: {
      name: "100 × 19 mm slim stick-in tags",
      form: "StickIn",
      widthMm: 100,
      heightMm: 19,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      ribbonNote: "110 mm × 300 m full resin (outside wound)",
      unprintableLeftMm: 0,
      unprintableRightMm: 25,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 20,
      speedIps: 3,
    },
  },
];

export function maxVerticalOffsetMm(
  language: Schemas["PrinterLanguage"],
  dotsPerInch: number | string,
): number {
  if (language === "Tspl") {
    return 25;
  }
  const dpi = Number(dotsPerInch);
  if (dpi >= 600) return 5;
  if (dpi >= 300) return 10;
  return 15;
}

export function describeStock(stock: LabelStockDetails): string {
  const parts = [
    `${stock.widthMm} × ${stock.heightMm} mm`,
    stockFormLabels[stock.form],
  ];
  const deadZone =
    Number(stock.unprintableLeftMm ?? 0) +
    Number(stock.unprintableRightMm ?? 0) +
    Number(stock.unprintableTopMm ?? 0) +
    Number(stock.unprintableBottomMm ?? 0);
  if (deadZone > 0) {
    parts.push(
      stock.form === "StickIn"
        ? `${deadZone} mm tip safe zone`
        : `${deadZone} mm safe margin`,
    );
  }
  return parts.join(" · ");
}

/**
 * Warns when a printer has a tracked loaded roll whose size doesn't match the label being printed
 * (allowing 3 mm slack for nominal vs exact stock sizes such as 149 mm vs 150 mm), or notes when a
 * loaded stick-in roll has a tip safe zone that the label layout has not linked yet.
 */
export function stockMismatchWarning(
  printer: PrinterDetails,
  style:
    | {
        widthMm: number | string;
        heightMm: number | string;
        unprintableLeftMm?: number | string;
        unprintableRightMm?: number | string;
        unprintableTopMm?: number | string;
        unprintableBottomMm?: number | string;
      }
    | undefined,
): string {
  const loaded = printer.loadedStock;
  if (!loaded || !style) {
    return "";
  }

  const loadedW = Number(loaded.widthMm);
  const loadedH = Number(loaded.heightMm);
  const styleW = Number(style.widthMm);
  const styleH = Number(style.heightMm);
  const rotation = Number(printer.rotation ?? 0);

  const sameOrientation =
    Math.abs(loadedW - styleW) <= 3 && Math.abs(loadedH - styleH) <= 3;
  const rotatedOrientation =
    (rotation === 90 || rotation === 270) &&
    Math.abs(loadedW - styleH) <= 3 &&
    Math.abs(loadedH - styleW) <= 3;

  if (!sameOrientation && !rotatedOrientation) {
    return `${printer.name} currently has ${loaded.name} (${loadedW} × ${loadedH} mm) loaded, but this label is ${styleW} × ${styleH} mm. Swap the roll under Printers or open the PDF instead.`;
  }

  const loadedMargin =
    Number(loaded.unprintableLeftMm ?? 0) +
    Number(loaded.unprintableRightMm ?? 0) +
    Number(loaded.unprintableTopMm ?? 0) +
    Number(loaded.unprintableBottomMm ?? 0);
  const styleMargin =
    Number(style.unprintableLeftMm ?? 0) +
    Number(style.unprintableRightMm ?? 0) +
    Number(style.unprintableTopMm ?? 0) +
    Number(style.unprintableBottomMm ?? 0);

  if (loadedMargin > 0 && styleMargin === 0) {
    return `${printer.name} has ${loaded.name} loaded (${loadedMargin} mm safe zone). Hortiplanner will keep that tip clear automatically; link the roll under Settings > Labels to preview it.`;
  }

  return "";
}

export type SampleFitTier = "best" | "ok" | "wide-recommended";

export function sampleFitForStock(
  kind: LabelKind,
  stock: LabelStockDetails | null | undefined,
): { tier: SampleFitTier; badge: string; hint: string } {
  if (!stock) {
    switch (kind) {
      case "PlantLabel":
        return {
          tier: "best",
          badge: "Standard",
          hint: "Name, Latin name, care and price",
        };
      case "ContainerLabel":
        return {
          tier: "best",
          badge: "Standard",
          hint: "Test scanning the QR with your phone or USB scanner",
        };
      case "PlantPassport":
        return {
          tier: "ok",
          badge: "APHA",
          hint: "Bordered UK Plant Passport Parts A to D",
        };
      case "PlaceLabel":
        return {
          tier: "ok",
          badge: "Sign",
          hint: "Bench or greenhouse place sign with QR",
        };
      default:
        return {
          tier: "ok",
          badge: "Card",
          hint: "Larger sales bench layout",
        };
    }
  }

  const w = Number(stock.widthMm);
  const h = Number(stock.heightMm);
  const isWide = w >= 90 && h >= 70;
  const tipMm =
    Number(stock.unprintableLeftMm ?? 0) +
    Number(stock.unprintableRightMm ?? 0);

  if (stock.form === "StickIn") {
    switch (kind) {
      case "PlantLabel":
        return {
          tier: "best",
          badge: "Best fit",
          hint:
            tipMm > 0
              ? `Name, Latin name and price with ${tipMm} mm soil tip kept blank`
              : "Name, Latin name, care and price for soil tags",
        };
      case "ContainerLabel":
        return {
          tier: "best",
          badge: "Best fit",
          hint: "Scannable tray QR code kept clear of the pointed tip",
        };
      case "PlantPassport":
        return {
          tier: "ok",
          badge: "Fits",
          hint: "APHA Parts A to D inside the printable strip",
        };
      case "PlaceLabel":
        return {
          tier: "wide-recommended",
          badge: "Wide roll better",
          hint: "Better on a 100 × 149 mm roll",
        };
      default:
        return {
          tier: "wide-recommended",
          badge: "Wide roll better",
          hint: "Better on a 100 × 149 mm roll (prints scaled down here)",
        };
    }
  }

  if (isWide) {
    switch (kind) {
      case "BenchCard":
        return {
          tier: "best",
          badge: "Best fit",
          hint: "Full sales bench card with care notes and pot prices",
        };
      case "PlaceLabel":
        return {
          tier: "best",
          badge: "Best fit",
          hint: "Large greenhouse, tunnel or bench sign with QR",
        };
      case "PlantLabel":
        return {
          tier: "ok",
          badge: "Oversized",
          hint: "Prints larger than a standard pot sticker",
        };
      case "ContainerLabel":
        return {
          tier: "ok",
          badge: "Oversized",
          hint: "Large pallet or trolley tray QR label",
        };
      default:
        return {
          tier: "ok",
          badge: "Fits",
          hint: "Single APHA plant passport on wide stock",
        };
    }
  }

  switch (kind) {
    case "PlantLabel":
      return {
        tier: "best",
        badge: "Best fit",
        hint: "Waterproof pot sticker with name, care and price",
      };
    case "ContainerLabel":
      return {
        tier: "best",
        badge: "Best fit",
        hint: "Crisp QR code to scan with your phone or USB scanner",
      };
    case "PlantPassport":
      return {
        tier: "best",
        badge: "Best fit",
        hint: "UK Plant Passport Parts A to D sized for pots and trays",
      };
    case "PlaceLabel":
      return {
        tier: "ok",
        badge: "Compact",
        hint: "Compact shelf or bench sticker with QR",
      };
    default:
      return {
        tier: "wide-recommended",
        badge: "Wide roll better",
        hint: "Better on a 100 × 149 mm roll",
      };
  }
}

export function describeLiveStatus(status: PrinterStatusResponse): {
  level: "ready" | "warn" | "problem";
  summary: string;
  alerts: string[];
} {
  if (!status.twoWaySupported || !status.liveStatus) {
    return {
      level: "ready",
      summary: `Online (${status.resolvedAddress}, ${status.latencyMs} ms). Two-way sensor status was not returned by this connection.`,
      alerts: [],
    };
  }

  const live = status.liveStatus;
  const alerts: string[] = [];
  if (live.paperOut) alerts.push("Out of labels");
  if (live.ribbonOut) alerts.push("Out of ribbon");
  if (live.headOpen) alerts.push("Printhead latch is open");
  if (live.paused) alerts.push("Printer is paused");
  if (live.headTooHot) alerts.push("Printhead too hot");
  if (live.headTooCold) alerts.push("Printhead too cold");
  if (live.bufferFull) alerts.push("Receive buffer is full");
  const queued = Number(live.formatsInBuffer ?? 0);
  if (queued > 0) {
    alerts.push(
      queued === 1
        ? "1 label queued in printer"
        : `${queued} labels queued in printer`,
    );
  }

  const hasHardFault =
    live.paperOut || live.ribbonOut || live.headOpen || live.headTooHot;
  if (hasHardFault) {
    return {
      level: "problem",
      summary: alerts.join(" · "),
      alerts,
    };
  }

  if (alerts.length > 0) {
    return {
      level: "warn",
      summary: alerts.join(" · "),
      alerts,
    };
  }

  const mode = live.thermalTransferMode
    ? "Thermal transfer (ribbon OK)"
    : "Direct thermal";
  return {
    level: "ready",
    summary: `Ready · ${mode} · Media OK (${status.latencyMs} ms)`,
    alerts: [],
  };
}
