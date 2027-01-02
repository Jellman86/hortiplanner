import { api } from "../api/client";
import { isOn } from "./features.svelte";
import { formatList, i18n } from "./i18n";
import { settings as englishSettings } from "./i18n/locales/en/settings";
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
export type PrinterAfterPrinting = NonNullable<Schemas["PrinterAfterPrinting"]>;
export type PrinterAttention = NonNullable<Schemas["PrinterAttention"]>;
export type PrinterStatusResponse = Schemas["PrinterStatusResponse"];
export type PrinterIdentity = Schemas["PrinterIdentity"];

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
  knownPrinters ??= (async () => {
    try {
      const { data, response } = await api.GET("/api/printers");
      if (!response.ok) {
        knownPrinters = null;
        return [];
      }
      return data ?? [];
    } catch {
      knownPrinters = null;
      return [];
    }
  })();
  return knownPrinters;
}

/** After printers change, the next print button asks again. */
export function forgetPrinters() {
  knownPrinters = null;
}

/** The nursery's physical label rolls, asked for once per visit. */
export function labelStocks(): Promise<LabelStockDetails[]> {
  knownStocks ??= (async () => {
    try {
      const { data, response } = await api.GET("/api/label-stocks");
      if (!response.ok) {
        knownStocks = null;
        return [];
      }
      return data ?? [];
    } catch {
      knownStocks = null;
      return [];
    }
  })();
  return knownStocks;
}

export function forgetLabelStocks() {
  knownStocks = null;
}

/** The nursery's saved label sizes, asked for once per visit for roll-mismatch checks. */
export function labelStyles(): Promise<Record<string, Schemas["LabelStyle"]>> {
  knownStyles ??= (async () => {
    try {
      const { data, response } = await api.GET("/api/settings/labels");
      if (!response.ok) {
        knownStyles = null;
        return {};
      }
      return (data ?? {}) as Record<string, Schemas["LabelStyle"]>;
    } catch {
      knownStyles = null;
      return {};
    }
  })();
  return knownStyles;
}

export function forgetLabelStyles() {
  knownStyles = null;
}

export const printProblems: Record<string, string> = {
  get PassportNotUsed() {
    return i18n.m.nav.printButton.problems.PassportNotUsed;
  },
  get MultiPagePassport() {
    return i18n.m.nav.printButton.problems.MultiPagePassport;
  },
  get LabelTooSmall() {
    return i18n.m.nav.printButton.problems.LabelTooSmall;
  },
  get "not-found"() {
    return i18n.m.nav.printButton.problems["not-found"];
  },
  get "not-allowed"() {
    return i18n.m.nav.printButton.problems["not-allowed"];
  },
  get unreachable() {
    return i18n.m.nav.printButton.problems.unreachable;
  },
};

/** Said after printing, when the printer has the labels but can't get them out. */
export const attentionMessages: Record<PrinterAttention, string> = {
  get HeadOpen() {
    return i18n.m.nav.printButton.attention.HeadOpen;
  },
  get Jammed() {
    return i18n.m.nav.printButton.attention.Jammed;
  },
  get OutOfLabels() {
    return i18n.m.nav.printButton.attention.OutOfLabels;
  },
  get OutOfRibbon() {
    return i18n.m.nav.printButton.attention.OutOfRibbon;
  },
  get Paused() {
    return i18n.m.nav.printButton.attention.Paused;
  },
};

export const languages: {
  language: Schemas["PrinterLanguage"];
  label: string;
}[] = [
  {
    language: "Zpl",
    get label() {
      return i18n.m.settings.printing.zplZebraCitizenAndPrintersThat;
    },
  },
  {
    language: "Tspl",
    get label() {
      return i18n.m.settings.printing.tsplTscAndPrintersThatCopy;
    },
  },
];

export const printableKinds: {
  kind: LabelKind;
  label: string;
  shortLabel: string;
}[] = [
  {
    kind: "PlantLabel",
    get label() {
      return i18n.m.settings.printing.plantLabels;
    },
    get shortLabel() {
      return i18n.m.settings.printing.plant;
    },
  },
  {
    kind: "ContainerLabel",
    get label() {
      return i18n.m.settings.printing.trayLabels;
    },
    get shortLabel() {
      return i18n.m.settings.printing.tray;
    },
  },
  {
    kind: "BenchCard",
    get label() {
      return i18n.m.settings.printing.benchCards;
    },
    get shortLabel() {
      return i18n.m.settings.printing.benchCard;
    },
  },
  {
    kind: "PlantPassport",
    get label() {
      return i18n.m.settings.printing.plantPassports;
    },
    get shortLabel() {
      return i18n.m.settings.printing.passport;
    },
  },
  {
    kind: "PackagePassport",
    get label() {
      return i18n.m.settings.printing.packagePassports;
    },
    get shortLabel() {
      return i18n.m.settings.printing.packagePassport;
    },
  },
  {
    kind: "PlaceLabel",
    get label() {
      return i18n.m.settings.printing.placeLabels;
    },
    get shortLabel() {
      return i18n.m.settings.printing.place;
    },
  },
];

/** The kinds of label this nursery prints: the passports only while plant passports are turned on. */
export const kindsInUse = () =>
  printableKinds.filter(
    (item) =>
      (item.kind !== "PlantPassport" && item.kind !== "PackagePassport") ||
      isOn("Passports"),
  );

export const stockFormLabels: Record<LabelStockForm, string> = {
  get SelfAdhesive() {
    return i18n.m.settings.printing.selfAdhesiveSticker;
  },
  get StickIn() {
    return i18n.m.settings.printing.stickInSoilTag;
  },
  get LoopLock() {
    return i18n.m.settings.printing.loopLockTieTag;
  },
  get Card() {
    return i18n.m.settings.printing.benchCardOrTag;
  },
};

export const mediaTypeLabels: Record<PrinterMediaType, string> = {
  get Gap() {
    return i18n.m.settings.printing.gapOrNotchBetweenLabels;
  },
  get BlackMark() {
    return i18n.m.settings.printing.blackMarkOnTheBacking;
  },
  get Continuous() {
    return i18n.m.settings.printing.continuousRollNoGaps;
  },
};

export const printMethodLabels: Record<PrinterPrintMethod, string> = {
  get ThermalTransfer() {
    return i18n.m.settings.printing.thermalTransferResinRibbon;
  },
  get DirectThermal() {
    return i18n.m.settings.printing.directThermalNoRibbonIndoor;
  },
};

export const afterPrintingLabels: Record<PrinterAfterPrinting, string> = {
  get StopAtTearBar() {
    return i18n.m.settings.printing.stopAtTheTearBar;
  },
  get DontPullBack() {
    return i18n.m.settings.printing.dontPullTheNextLabelBack;
  },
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
    get label() {
      return i18n.m.settings.printing.zebraZt230203DpiEthernet;
    },
    get note() {
      return i18n.m.settings.printing.industrialMetalPrinterTakes76Mm;
    },
    defaults: {
      get name() {
        return i18n.m.settings.printing.zebraZt230;
      },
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
    get label() {
      return i18n.m.settings.printing.zebraZt230Zt410300DpiEthernet;
    },
    get note() {
      return i18n.m.settings.printing.highResolutionIndustrialZebraForFine;
    },
    defaults: {
      get name() {
        return i18n.m.settings.printing.zebraZt300Dpi;
      },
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
    get label() {
      return i18n.m.settings.printing.zebraGx430tZd421t300Dpi;
    },
    get note() {
      return i18n.m.settings.printing.compactDesktopZebraForPotStickers;
    },
    defaults: {
      get name() {
        return i18n.m.settings.printing.pottingBenchZebra;
      },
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
    get label() {
      return i18n.m.settings.printing.tscTe310Ttp345300Dpi;
    },
    get note() {
      return i18n.m.settings.printing.aDesktopPrinterThatTakes300;
    },
    defaults: {
      get name() {
        return i18n.m.settings.printing.tscLabelPrinter;
      },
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
    get label() {
      return i18n.m.settings.printing.citizenClS631300DpiZpl;
    },
    get note() {
      return i18n.m.settings.printing.aMetalPrinterThatTakes360;
    },
    defaults: {
      get name() {
        return i18n.m.settings.printing.citizenClS631;
      },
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
    id: "brother-tj4020tn-203",
    get label() {
      return i18n.m.settings.printing.brotherTj4020tn203DpiEthernetZpl;
    },
    get note() {
      return i18n.m.settings.printing.brotherTj4020tnNote;
    },
    defaults: {
      get name() {
        return i18n.m.settings.printing.brotherTj4020tn;
      },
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
    },
  },
  {
    id: "pi-bridge",
    get label() {
      return i18n.m.settings.printing.usbPrinterViaRaspberryPiP910nd;
    },
    get note() {
      return i18n.m.settings.printing.connectsAUsbLabelPrinterThrough;
    },
    defaults: {
      get name() {
        return i18n.m.settings.printing.benchPrinterPi;
      },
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
    get label() {
      return i18n.m.settings.printing.otherNetworkLabelPrinter;
    },
    get note() {
      return i18n.m.settings.printing.chooseTheLanguageResolutionAndPort;
    },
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
    get summary() {
      return i18n.m.settings.printing.n200MicronPvcSoilTags76;
    },
    stock: {
      get name() {
        return i18n.m.settings.printing.bluepoint9825MmStickIn;
      },
      form: "StickIn",
      widthMm: 98,
      heightMm: 25,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      get ribbonNote() {
        return i18n.m.settings.printing.n110Mm300MFullResin;
      },
      unprintableLeftMm: 0,
      unprintableRightMm: 25,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 20,
      speedIps: 3,
      get notes() {
        return i18n.m.settings.printing.leavesThePointed25MmSoil;
      },
    },
  },
  {
    id: "bluepoint-pot-51x34",
    get summary() {
      return i18n.m.settings.printing.polyTacWetWaterproofPotTray;
    },
    stock: {
      get name() {
        return i18n.m.settings.printing.bluepoint5134MmPotStickers;
      },
      form: "SelfAdhesive",
      widthMm: 51,
      heightMm: 34,
      mediaType: "Gap",
      gapMm: 2,
      printMethod: "ThermalTransfer",
      coreMm: 45,
      get ribbonNote() {
        return i18n.m.settings.printing.n110Mm300MFullResin;
      },
      unprintableLeftMm: 0,
      unprintableRightMm: 0,
      unprintableTopMm: 0,
      unprintableBottomMm: 0,
      darkness: 18,
      speedIps: 4,
      get notes() {
        return i18n.m.settings.printing.waterproofGlossSyntheticLabelsMadeTo;
      },
    },
  },
  {
    id: "pp-50x25",
    get summary() {
      return i18n.m.settings.printing.standardWaterproofPolypropylenePotTrayAnd;
    },
    stock: {
      get name() {
        return i18n.m.settings.printing.n5025MmPolypropyleneLabels;
      },
      form: "SelfAdhesive",
      widthMm: 50,
      heightMm: 25,
      mediaType: "Gap",
      gapMm: 2,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      get ribbonNote() {
        return i18n.m.settings.printing.fullResinRibbonOutsideWound;
      },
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
    get summary() {
      return i18n.m.settings.printing.wideWaterproofSyntheticStickersForBench;
    },
    stock: {
      get name() {
        return i18n.m.settings.printing.n100149MmBenchPackageLabels;
      },
      form: "SelfAdhesive",
      widthMm: 100,
      heightMm: 149,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      get ribbonNote() {
        return i18n.m.settings.printing.n110Mm300MFullResin;
      },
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
    get summary() {
      return i18n.m.settings.printing.slim19MmPvcStickIn;
    },
    stock: {
      get name() {
        return i18n.m.settings.printing.n10019MmSlimStickIn;
      },
      form: "StickIn",
      widthMm: 100,
      heightMm: 19,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      coreMm: 76,
      get ribbonNote() {
        return i18n.m.settings.printing.n110Mm300MFullResin;
      },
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
    i18n.t(i18n.m.settings.printing.mm, {
      widthMm: stock.widthMm,
      heightMm: stock.heightMm,
    }),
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
        ? i18n.t(i18n.m.settings.printing.mmTipSafeZone, { deadZone })
        : i18n.t(i18n.m.settings.printing.mmSafeMargin, { deadZone }),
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
    return i18n.t(i18n.m.settings.printing.otherRollLoaded, {
      printer: printer.name,
      roll: loaded.name,
      rollWidth: loadedW,
      rollHeight: loadedH,
      width: styleW,
      height: styleH,
    });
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
    return i18n.t(i18n.m.settings.printing.tipKeptClear, {
      printer: printer.name,
      roll: loaded.name,
      edge: loadedMargin,
    });
  }

  return "";
}

export type SampleFitTier = "best" | "ok" | "wide-recommended";

const sampleHints: Partial<Record<LabelKind, string>> = {
  get PlantLabel() {
    return i18n.m.settings.printing.checkThatTheNameAndPrice;
  },
  get ContainerLabel() {
    return i18n.m.settings.printing.scanTheSquareCodeWithA;
  },
  get BenchCard() {
    return i18n.m.settings.printing.checkThatThePricesAndCare;
  },
  get PlantPassport() {
    return i18n.m.settings.printing.checkThatEveryPartFromA;
  },
  get PackagePassport() {
    return i18n.m.settings.printing.checkThatEveryPlantIsListed;
  },
  get PlaceLabel() {
    return i18n.m.settings.printing.scanTheSquareCodeFromAs;
  },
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
      hint: i18n.m.settings.printing.thisKindIsMadeForA,
    };
  }

  if (stock.form === "StickIn" && kind === "PlaceLabel") {
    return {
      tier: "wide-recommended",
      hint: i18n.m.settings.printing.aPlaceLabelIsEasierTo,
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
      summary: i18n.m.settings.printing.itsSwitchedOnAndAnsweringIt,
      alerts: [],
    };
  }

  const alerts: string[] = [];
  if (live.jammed) alerts.push(i18n.m.settings.printing.itsLabelsHaveJammed);
  if (live.paperOut) alerts.push(i18n.m.settings.printing.itHasRunOutOfLabels);
  if (live.ribbonOut) alerts.push(i18n.m.settings.printing.itHasRunOutOfRibbon);
  if (live.headOpen) alerts.push(i18n.m.settings.printing.itsPrintHeadIsOpen);
  if (live.paused) alerts.push(i18n.m.settings.printing.itsPaused);
  if (live.headTooHot)
    alerts.push(i18n.m.settings.printing.itsPrintHeadIsTooHot);
  if (live.headTooCold)
    alerts.push(i18n.m.settings.printing.itsPrintHeadIsTooCold);
  if (live.bufferFull) alerts.push(i18n.m.settings.printing.itsMemoryIsFull);
  if (live.otherFault) alerts.push(i18n.m.settings.printing.itReportsAFault);
  const queued = Number(live.formatsInBuffer ?? 0);
  if (queued > 0) {
    alerts.push(
      i18n.plural(i18n.m.settings.printing.labelsAreWaitingToPrint, queued),
    );
  }

  if (alerts.length > 0) {
    const stopped =
      live.jammed ||
      live.paperOut ||
      live.ribbonOut ||
      live.headOpen ||
      live.headTooHot ||
      live.otherFault;
    return {
      level: stopped ? "problem" : "warn",
      summary: alerts.join(" "),
      alerts,
    };
  }

  return {
    level: "ready",
    summary: live.printing
      ? i18n.m.settings.printing.itsPrintingNow
      : live.thermalTransferMode
        ? i18n.m.settings.printing.itsReadyToPrintWithLabels
        : i18n.m.settings.printing.itsReadyToPrintWithLabels2,
    alerts: [],
  };
}

/** What a printer says it is, such as "It's a TJ-4020TN printing 203 dots an inch, with firmware 2.12.S70." */
export function describeIdentity(identity: PrinterIdentity): string {
  const { model, dotsPerInch, firmware } = identity;
  const words = i18n.m.settings.printerAdjust;
  if (dotsPerInch) {
    return firmware
      ? i18n.t(words.itsAPrintingDotsAnInch, { model, dotsPerInch, firmware })
      : i18n.t(words.itsAPrintingDotsAnInch2, { model, dotsPerInch });
  }
  return firmware
    ? i18n.t(words.itsAWithFirmware, { model, firmware })
    : i18n.t(words.itsA, { model });
}

/**
 * Under this, some printers can't pull a label back reliably after feeding it on to the tear bar. Brother asks for at
 * least 50 mm on its industrial printers. Others manage shorter ones, so it's only ever suggested.
 */
const SHORTEST_PULLED_BACK_MM = 50;

/** How long the loaded labels are, in the direction they feed, when that's short enough to be worth a warning. */
export function shortLabelMm(
  printer: Pick<PrinterDetails, "loadedStock" | "rotation">,
): number | null {
  const stock = printer.loadedStock;
  if (!stock || stock.mediaType === "Continuous") return null;
  const sideways = [90, 270].includes(Number(printer.rotation ?? 0));
  const length = Number(sideways ? stock.widthMm : stock.heightMm);
  return length < SHORTEST_PULLED_BACK_MM ? length : null;
}

const inWords = (kinds: readonly { kind: LabelKind }[]) =>
  formatList(
    kinds.map((item) => i18n.m.settings.printing.inASentence[item.kind]),
    i18n.locale,
  );

/** What a printer is for, such as "Prints plant labels and tray labels." */
export function describePrints(
  printer: Pick<PrinterDetails, "labels">,
  kinds: readonly { kind: LabelKind; label: string }[],
): string {
  const here = kinds.filter((item) => printer.labels.includes(item.kind));
  return here.length > 0
    ? i18n.t(i18n.m.settings.printing.prints, { here: inWords(here) })
    : i18n.m.settings.printing.noLabelsAreSentToThis;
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
  afterPrinting: printer.afterPrinting ?? null,
});

/** A number box left empty means the printer's own setting. */
export const numberOrNull = (
  value: number | string | null | undefined,
): number | null =>
  value === null || value === undefined || String(value).trim() === ""
    ? null
    : Number(value);

/** A roll's darkness on a printer's own scale. Rolls are kept out of 30, and TSPL printers count to 15. */
export const darknessFromRoll = (
  language: Schemas["PrinterLanguage"],
  darkness: number,
): number => (language === "Tspl" ? Math.floor((darkness + 1) / 2) : darkness);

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

/** Each ready-made roll's English name, as it's saved by anyone using Hortiplanner in English. */
const englishStockNames: Record<string, string> = {
  "bluepoint-stickin-98x25": englishSettings.printing.bluepoint9825MmStickIn,
  "bluepoint-pot-51x34": englishSettings.printing.bluepoint5134MmPotStickers,
  "pp-50x25": englishSettings.printing.n5025MmPolypropyleneLabels,
  "bluepoint-card-100x149":
    englishSettings.printing.n100149MmBenchPackageLabels,
  "slim-stickin-100x19": englishSettings.printing.n10019MmSlimStickIn,
};

/** The ready-made rolls the nursery hasn't added yet, whether they were added in English or in the language now chosen. */
export const presetsToAdd = (stocks: readonly { name: string }[]) => {
  const added = new Set(stocks.map((stock) => stock.name.trim().toLowerCase()));
  return stockPresets.filter(
    (preset) =>
      !added.has(preset.stock.name.toLowerCase()) &&
      !added.has(englishStockNames[preset.id]?.toLowerCase()),
  );
};

/** Where printing has been nudged to, in words: right and down are plus. */
export function describeOffset(across: number, down: number): string {
  const x = Math.abs(across);
  const y = Math.abs(down);

  if (x === 0 && y === 0) {
    return i18n.m.settings.printing.printingHasntBeenMoved;
  }

  if (y === 0) {
    return across > 0
      ? i18n.t(i18n.m.settings.printing.printingIsMovedMmRight, { x })
      : i18n.t(i18n.m.settings.printing.printingIsMovedMmLeft, { x });
  }

  if (x === 0) {
    return down > 0
      ? i18n.t(i18n.m.settings.printing.printingIsMovedMmDown, { y })
      : i18n.t(i18n.m.settings.printing.printingIsMovedMmUp, { y });
  }

  return across > 0
    ? down > 0
      ? i18n.t(i18n.m.settings.printing.printingIsMovedMmRightAnd, { x, y })
      : i18n.t(i18n.m.settings.printing.printingIsMovedMmRightAnd2, { x, y })
    : down > 0
      ? i18n.t(i18n.m.settings.printing.printingIsMovedMmLeftAnd, { x, y })
      : i18n.t(i18n.m.settings.printing.printingIsMovedMmLeftAnd2, { x, y });
}
