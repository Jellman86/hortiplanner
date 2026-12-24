import { api } from "../api/client";
import { isOn } from "./features.svelte";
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
    "This roll is too small for this passport. Choose a larger roll.",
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

/** The kinds of label this nursery prints: the passports only while plant passports are turned on. */
export const kindsInUse = () =>
  printableKinds.filter(
    (item) =>
      (item.kind !== "PlantPassport" && item.kind !== "PackagePassport") ||
      isOn("Passports"),
  );

export const stockFormLabels: Record<LabelStockForm, string> = {
  SelfAdhesive: "Self-adhesive sticker",
  StickIn: "Stick-in soil tag",
  LoopLock: "Loop-lock tie tag",
  Card: "Bench card or tag",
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
    note: "A desktop printer that takes 300 m resin ribbons and uses TSPL.",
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
    note: "A metal printer that takes 360 m ribbons and thick stick-in tags. It speaks Zebra's language (ZPL).",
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
    note: "Connects a USB label printer through a Raspberry Pi on port 9100, 9101 or 9102.",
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
    note: "Choose the language, resolution and port yourself.",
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
    return `${printer.name} currently has ${loaded.name} (${loadedW} × ${loadedH} mm) loaded, but this label is ${styleW} × ${styleH} mm. Change the roll under Settings > Printers > Adjust and test, or open the PDF instead.`;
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
    return `${printer.name} has ${loaded.name} loaded (${loadedMargin} mm safe zone). Hortiplanner will keep that tip clear automatically. You can choose this roll under Settings > Labels to see the blank tip in the preview.`;
  }

  return "";
}

export type SampleFitTier = "best" | "ok" | "wide-recommended";

const sampleHints: Partial<Record<LabelKind, string>> = {
  PlantLabel:
    "Check that the name and price are crisp, then rub the ink with a wet thumb.",
  ContainerLabel:
    "Scan the square code with a phone or USB scanner to check that it reads.",
  BenchCard: "Check that the prices and care notes can be read a step away.",
  PlantPassport: "Check that every part from A to D is clear and complete.",
  PackagePassport:
    "Check that every plant is listed with its own passport details.",
  PlaceLabel: "Scan the square code from as far away as people will stand.",
};

/** How well a kind of label suits the loaded roll, and what to look for once a sample has printed. */
export function sampleFitForStock(
  kind: LabelKind,
  stock: LabelStockDetails | null | undefined,
): { tier: SampleFitTier; hint: string } {
  const lookFor = sampleHints[kind] ?? "";
  const everyday = kind === "PlantLabel" || kind === "ContainerLabel";
  if (!stock) {
    return { tier: everyday ? "best" : "ok", hint: lookFor };
  }

  const isWide = Number(stock.widthMm) >= 90 && Number(stock.heightMm) >= 70;
  if (isWide) {
    const suitsWide =
      kind === "BenchCard" ||
      kind === "PlaceLabel" ||
      kind === "PackagePassport";
    return { tier: suitsWide ? "best" : "ok", hint: lookFor };
  }

  if (kind === "BenchCard" || kind === "PackagePassport") {
    return {
      tier: "wide-recommended",
      hint: "This kind is made for a wider roll, such as 100 × 149 mm, so it may be too small to read here.",
    };
  }

  if (stock.form === "StickIn" && kind === "PlaceLabel") {
    return {
      tier: "wide-recommended",
      hint: "A place label is easier to scan on a wider roll, such as 100 × 149 mm.",
    };
  }

  const best =
    everyday || (kind === "PlantPassport" && stock.form !== "StickIn");
  return { tier: best ? "best" : "ok", hint: lookFor };
}

/** What a printer said about itself, in sentences for whoever is standing beside it. */
export function describeLiveStatus(status: PrinterStatusResponse): {
  level: "ready" | "warn" | "problem";
  summary: string;
  alerts: string[];
} {
  const live = status.liveStatus;
  if (!status.twoWaySupported || !live) {
    return {
      level: "ready",
      summary:
        "It's switched on and answering. It can't tell Hortiplanner about its labels or ribbon, so please check those by eye.",
      alerts: [],
    };
  }

  const alerts: string[] = [];
  if (live.paperOut) alerts.push("It has run out of labels.");
  if (live.ribbonOut) alerts.push("It has run out of ribbon.");
  if (live.headOpen) alerts.push("Its print head is open.");
  if (live.paused) alerts.push("It's paused.");
  if (live.headTooHot) alerts.push("Its print head is too hot.");
  if (live.headTooCold) alerts.push("Its print head is too cold.");
  if (live.bufferFull) alerts.push("Its memory is full.");
  const queued = Number(live.formatsInBuffer ?? 0);
  if (queued > 0) {
    alerts.push(
      queued === 1
        ? "1 label is waiting to print."
        : `${queued} labels are waiting to print.`,
    );
  }

  if (alerts.length > 0) {
    const stopped =
      live.paperOut || live.ribbonOut || live.headOpen || live.headTooHot;
    return {
      level: stopped ? "problem" : "warn",
      summary: alerts.join(" "),
      alerts,
    };
  }

  return {
    level: "ready",
    summary: live.thermalTransferMode
      ? "It's ready to print, with labels and ribbon loaded."
      : "It's ready to print, with labels loaded.",
    alerts: [],
  };
}

const listed = new Intl.ListFormat("en-GB", { type: "conjunction" });
const inWords = (kinds: readonly { label: string }[]) =>
  listed.format(kinds.map((item) => item.label.toLowerCase()));

/** What a printer is for, such as "Prints plant labels and tray labels." */
export function describePrints(
  printer: Pick<PrinterDetails, "labels">,
  kinds: readonly { kind: LabelKind; label: string }[],
): string {
  const here = kinds.filter((item) => printer.labels.includes(item.kind));
  return here.length > 0
    ? `Prints ${inWords(here)}.`
    : "No labels are sent to this printer yet.";
}

/** Everything about a printer as it stands, ready to send back with one thing changed. */
export const printerRequest = (printer: PrinterDetails): PrinterRequest => ({
  name: printer.name,
  address: printer.address,
  port: printer.port,
  language: printer.language,
  dotsPerInch: printer.dotsPerInch,
  labels: [...printer.labels],
  loadedStockId: printer.loadedStockId ?? null,
  printMethod: printer.printMethod ?? null,
  mediaType: printer.mediaType ?? null,
  gapMm: printer.gapMm ?? null,
  darkness: printer.darkness ?? null,
  speedIps: printer.speedIps ?? null,
  offsetXMm: Number(printer.offsetXMm ?? 0),
  offsetYMm: Number(printer.offsetYMm ?? 0),
  rotation: Number(printer.rotation ?? 0),
  maxWidthMm: Number(printer.maxWidthMm ?? 104),
});

/** A number box left empty means the printer's own setting. */
export const numberOrNull = (
  value: number | string | null | undefined,
): number | null =>
  value === null || value === undefined || String(value).trim() === ""
    ? null
    : Number(value);

/** The darkest a printer goes: TSPL printers stop at 15. */
export const maxDarknessFor = (language: Schemas["PrinterLanguage"]): number =>
  language === "Tspl" ? 15 : 30;

/** The labels to try on a printer, the best fit for its loaded roll first, and then what it's used for. */
export function samplesFor(
  printer: Pick<PrinterDetails, "labels" | "loadedStock">,
  kinds: readonly { kind: LabelKind; label: string }[],
) {
  const rank: Record<SampleFitTier, number> = {
    best: 0,
    ok: 1,
    "wide-recommended": 2,
  };
  return kinds
    .map((item) => ({
      ...item,
      fit: sampleFitForStock(item.kind, printer.loadedStock),
      used: printer.labels.includes(item.kind),
    }))
    .sort(
      (a, b) =>
        rank[a.fit.tier] - rank[b.fit.tier] || Number(b.used) - Number(a.used),
    );
}

/** The ready-made rolls the nursery hasn't added yet. */
export const presetsToAdd = (stocks: readonly { name: string }[]) =>
  stockPresets.filter(
    (preset) =>
      !stocks.some(
        (stock) =>
          stock.name.trim().toLowerCase() === preset.stock.name.toLowerCase(),
      ),
  );

/** Where printing has been nudged to, in words: right and down are plus. */
export function describeOffset(across: number, down: number): string {
  const moves = [
    across !== 0 && `${Math.abs(across)} mm ${across > 0 ? "right" : "left"}`,
    down !== 0 && `${Math.abs(down)} mm ${down > 0 ? "down" : "up"}`,
  ].filter((move) => move !== false);
  return moves.length > 0
    ? `Printing is moved ${moves.join(" and ")}.`
    : "Printing hasn't been moved.";
}
