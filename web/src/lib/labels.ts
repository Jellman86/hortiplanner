import type { Schemas } from "./types";
import { formatList, i18n } from "./i18n";

export type LabelKind = Schemas["LabelKind"];
export type LabelStyle = Schemas["LabelStyle"];

type Switch = keyof Pick<
  LabelStyle,
  "showLogo" | "showNurseryName" | "showBotanical" | "showPrice" | "showCare"
>;

export type LabelSize = {
  width: number;
  height: number;
  note?: string;
  defaultMargins?: {
    left?: number;
    right?: number;
    top?: number;
    bottom?: number;
  };
};

export type LabelFieldKey =
  "plant" | "botanical" | "care" | "price" | "nursery";

export const defaultFieldOrder: LabelFieldKey[] = [
  "plant",
  "botanical",
  "care",
  "price",
  "nursery",
];

export const fieldLabels: Record<LabelFieldKey, string> = {
  get plant() {
    return i18n.m.settings.labels.plantName;
  },
  get botanical() {
    return i18n.m.settings.labels.latinName;
  },
  get care() {
    return i18n.m.settings.labels.careNotesSunWaterHardiness;
  },
  get price() {
    return i18n.m.settings.labels.price;
  },
  get nursery() {
    return i18n.m.settings.labels.nurseryName;
  },
};

/**
 * Each kind of label, what it's for, the roll sizes that suit it and the switches that make sense
 * on it. Plant passports keep a fixed APHA layout so mandatory parts A to E can never be reordered
 * or merged with marketing copy.
 */
export const kindsOfLabel: {
  kind: LabelKind;
  label: string;
  use: string;
  sizes: LabelSize[];
  switches: { key: Switch; label: string }[];
  reorderableFields?: LabelFieldKey[];
  allowsSafeMargins?: boolean;
  lockedNotice?: string;
}[] = [
  {
    kind: "PlantLabel",
    get label() {
      return i18n.m.settings.labels.plantLabel;
    },
    get use() {
      return i18n.m.settings.labels.sticksOnThePotOrPokes;
    },
    sizes: [
      {
        width: 51,
        height: 34,
        get note() {
          return i18n.m.settings.labels.bluepointPotSticker;
        },
      },
      {
        width: 98,
        height: 25,
        get note() {
          return i18n.m.settings.labels.bluepointStickInTag;
        },
        defaultMargins: { right: 25 },
      },
      { width: 50, height: 25 },
      { width: 57, height: 32 },
      { width: 76, height: 51 },
      { width: 100, height: 50 },
    ],
    switches: [
      {
        key: "showBotanical",
        get label() {
          return i18n.m.settings.labels.latinName;
        },
      },
      {
        key: "showPrice",
        get label() {
          return i18n.m.settings.labels.price;
        },
      },
      {
        key: "showCare",
        get label() {
          return i18n.m.settings.labels.careSunWaterHardiness;
        },
      },
      {
        key: "showLogo",
        get label() {
          return i18n.m.settings.labels.logo;
        },
      },
      {
        key: "showNurseryName",
        get label() {
          return i18n.m.settings.labels.nurseryName;
        },
      },
    ],
    reorderableFields: ["plant", "botanical", "care", "price", "nursery"],
  },
  {
    kind: "BenchCard",
    get label() {
      return i18n.m.settings.labels.benchCard;
    },
    get use() {
      return i18n.m.settings.labels.standsOnTheSalesBenchTo;
    },
    sizes: [
      { width: 100, height: 150 },
      {
        width: 100,
        height: 149,
        get note() {
          return i18n.m.settings.labels.bluepointWideSticker;
        },
      },
      { width: 100, height: 100 },
      { width: 100, height: 75 },
      { width: 100, height: 50 },
    ],
    switches: [
      {
        key: "showBotanical",
        get label() {
          return i18n.m.settings.labels.latinName;
        },
      },
      {
        key: "showPrice",
        get label() {
          return i18n.m.settings.labels.prices;
        },
      },
      {
        key: "showCare",
        get label() {
          return i18n.m.settings.labels.careSunWaterHardiness;
        },
      },
      {
        key: "showLogo",
        get label() {
          return i18n.m.settings.labels.logo;
        },
      },
      {
        key: "showNurseryName",
        get label() {
          return i18n.m.settings.labels.nurseryName;
        },
      },
    ],
    reorderableFields: ["plant", "botanical", "care"],
  },
  {
    kind: "ContainerLabel",
    get label() {
      return i18n.m.settings.labels.trayLabel;
    },
    get use() {
      return i18n.m.settings.labels.goesOnATrayOrPot;
    },
    sizes: [
      {
        width: 51,
        height: 34,
        get note() {
          return i18n.m.settings.labels.bluepointPotSticker;
        },
      },
      { width: 50, height: 25 },
      { width: 57, height: 32 },
      { width: 76, height: 51 },
      { width: 100, height: 50 },
    ],
    switches: [
      {
        key: "showBotanical",
        get label() {
          return i18n.m.settings.labels.latinName;
        },
      },
      {
        key: "showLogo",
        get label() {
          return i18n.m.settings.labels.logo;
        },
      },
      {
        key: "showNurseryName",
        get label() {
          return i18n.m.settings.labels.nurseryName;
        },
      },
    ],
  },
  {
    kind: "PlaceLabel",
    get label() {
      return i18n.m.settings.labels.placeLabel;
    },
    get use() {
      return i18n.m.settings.labels.goesOnABenchTunnelOr;
    },
    sizes: [
      { width: 100, height: 150 },
      {
        width: 100,
        height: 149,
        get note() {
          return i18n.m.settings.labels.bluepointWideSticker;
        },
      },
      { width: 100, height: 50 },
      { width: 76, height: 51 },
      { width: 51, height: 34 },
      { width: 50, height: 25 },
    ],
    switches: [
      {
        key: "showLogo",
        get label() {
          return i18n.m.settings.labels.logo;
        },
      },
      {
        key: "showNurseryName",
        get label() {
          return i18n.m.settings.labels.nurseryName;
        },
      },
    ],
  },
  {
    kind: "PlantPassport",
    get label() {
      return i18n.m.settings.labels.plantPassport;
    },
    get use() {
      return i18n.m.settings.labels.theSingleBatchUkPlantPassport;
    },
    sizes: [
      {
        width: 51,
        height: 34,
        get note() {
          return i18n.m.settings.labels.bluepointPotSticker;
        },
      },
      { width: 50, height: 25 },
      { width: 57, height: 32 },
      { width: 76, height: 51 },
    ],
    switches: [],
    get lockedNotice() {
      return i18n.m.settings.labels.theUkPlantPassportLayoutIs;
    },
  },
  {
    kind: "PackagePassport",
    get label() {
      return i18n.m.settings.printing.packagePassport;
    },
    get use() {
      return i18n.m.settings.labels.printsOnAConsignmentBoxOr;
    },
    sizes: [
      { width: 100, height: 150 },
      {
        width: 100,
        height: 149,
        get note() {
          return i18n.m.settings.labels.bluepointWideSticker;
        },
      },
      { width: 100, height: 100 },
    ],
    switches: [],
    allowsSafeMargins: false,
    get lockedNotice() {
      return i18n.m.settings.labels.thePackagePassportLayoutIsFixed;
    },
  },
];

/** The text sizes, in the words the owner sees. */
export const textSizes: { layout: LabelStyle["layout"]; label: string }[] = [
  {
    layout: "Compact",
    get label() {
      return i18n.m.settings.labels.small;
    },
  },
  {
    layout: "Standard",
    get label() {
      return i18n.m.settings.labels.medium;
    },
  },
  {
    layout: "Large",
    get label() {
      return i18n.m.settings.labels.large;
    },
  },
];

export const smallestSize = 15;
export const largestSize = 300;
export const smallestPrintable = 15;

/** A desktop or 4-inch industrial label printer prints about this wide and no wider. */
export const widestPrint = 104;

export function sizeLabel(size: LabelSize): string {
  return i18n.t(i18n.m.settings.labels.mm, {
    width: size.width,
    height: size.height,
  });
}

export function normalizeFieldOrder(
  order?: readonly string[] | null,
): LabelFieldKey[] {
  const seen = new Set<LabelFieldKey>();
  const result: LabelFieldKey[] = [];

  for (const key of order ?? []) {
    if (
      defaultFieldOrder.includes(key as LabelFieldKey) &&
      !seen.has(key as LabelFieldKey)
    ) {
      seen.add(key as LabelFieldKey);
      result.push(key as LabelFieldKey);
    }
  }

  for (const fallback of defaultFieldOrder) {
    if (!seen.has(fallback)) {
      result.push(fallback);
    }
  }

  return result;
}

export function moveField(
  order: readonly LabelFieldKey[],
  key: LabelFieldKey,
  delta: -1 | 1,
): LabelFieldKey[] {
  const list = [...order];
  const index = list.indexOf(key);
  const next = index + delta;
  if (index < 0 || next < 0 || next >= list.length) {
    return list;
  }

  [list[index], list[next]] = [list[next], list[index]];
  return list;
}

export function reorderField(
  order: readonly LabelFieldKey[],
  fromKey: LabelFieldKey,
  toKey: LabelFieldKey,
): LabelFieldKey[] {
  if (fromKey === toKey) {
    return [...order];
  }

  const list = [...order];
  const from = list.indexOf(fromKey);
  const to = list.indexOf(toKey);
  if (from < 0 || to < 0) {
    return list;
  }

  list.splice(from, 1);
  list.splice(to, 0, fromKey);
  return list;
}

/** What is wrong with a size or safe margins, or worth knowing about it, in words for the owner. */
export function sizeAdvice(
  size: LabelSize,
  margins?: { left?: number; right?: number; top?: number; bottom?: number },
): {
  problem: string;
  warning: string;
} {
  const outside = (value: number) =>
    !Number.isFinite(value) || value < smallestSize || value > largestSize;

  if (outside(size.width) || outside(size.height)) {
    return {
      problem: i18n.t(i18n.m.settings.labels.widthAndHeightMustEachBe, {
        smallestSize,
        largestSize,
      }),
      warning: "",
    };
  }

  const left = margins?.left ?? 0;
  const right = margins?.right ?? 0;
  const top = margins?.top ?? 0;
  const bottom = margins?.bottom ?? 0;

  if (
    left < 0 ||
    right < 0 ||
    top < 0 ||
    bottom < 0 ||
    size.width - left - right < smallestPrintable ||
    size.height - top - bottom < smallestPrintable
  ) {
    return {
      problem: i18n.t(i18n.m.settings.labels.theBlankEdgesMustLeaveAt, {
        smallestPrintable,
      }),
      warning: "",
    };
  }

  return {
    problem: "",
    warning:
      size.width > widestPrint
        ? i18n.t(i18n.m.settings.labels.most4InchLabelPrintersPrint, {
            widestPrint,
            width: size.width,
          })
        : "",
  };
}

/** The edges left blank, on one line, such as "Left blank: 25 mm on the right." */
export function describeMargins(margins: {
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
}): string {
  const blank = [
    (margins.left ?? 0) > 0 &&
      i18n.t(i18n.m.settings.labels.mmOnTheLeft, { left: margins.left }),
    (margins.right ?? 0) > 0 &&
      i18n.t(i18n.m.settings.labels.mmOnTheRight, { right: margins.right }),
    (margins.top ?? 0) > 0 &&
      i18n.t(i18n.m.settings.labels.mmAtTheTop, { top: margins.top }),
    (margins.bottom ?? 0) > 0 &&
      i18n.t(i18n.m.settings.labels.mmAtTheBottom, { bottom: margins.bottom }),
  ].filter((edge) => edge !== false);
  return blank.length > 0
    ? i18n.t(i18n.m.settings.labels.leftBlank, {
        blank: formatList(blank, i18n.locale),
      })
    : i18n.m.settings.labels.noEdgesAreLeftBlank;
}

export type VisualStockForm = "SelfAdhesive" | "StickIn" | "LoopLock" | "Card";

export function inferStockForm(
  kind: LabelKind,
  size: LabelSize,
  margins: { left?: number; right?: number; top?: number; bottom?: number },
  linkedForm?: VisualStockForm | null,
): VisualStockForm {
  if (linkedForm) {
    return linkedForm;
  }
  if (
    kind === "BenchCard" ||
    (size.height >= 100 && size.height > size.width)
  ) {
    return "Card";
  }
  if (
    size.width >= 75 &&
    size.height <= 35 &&
    ((margins.left ?? 0) >= 10 || (margins.right ?? 0) >= 10)
  ) {
    return "StickIn";
  }
  return "SelfAdhesive";
}

export function labelDensityAdvice(
  size: LabelSize,
  margins: { left?: number; right?: number; top?: number; bottom?: number },
  enabledCount: number,
  layout: LabelStyle["layout"],
): {
  printableWidthMm: number;
  printableHeightMm: number;
  level: "good" | "tight";
  message: string;
} {
  const printableWidthMm = Math.max(
    0,
    size.width - (margins.left ?? 0) - (margins.right ?? 0),
  );
  const printableHeightMm = Math.max(
    0,
    size.height - (margins.top ?? 0) - (margins.bottom ?? 0),
  );
  const tightHeight =
    (printableHeightMm <= 26 &&
      (enabledCount >= 5 || (enabledCount >= 4 && layout === "Large"))) ||
    (printableHeightMm <= 20 && enabledCount >= 4);

  if (tightHeight) {
    return {
      printableWidthMm,
      printableHeightMm,
      level: "tight",
      message: i18n.t(i18n.m.settings.labels.mmIsTightForLinesLong, {
        printableWidthMm,
        printableHeightMm,
        enabledCount,
      }),
    };
  }

  return {
    printableWidthMm,
    printableHeightMm,
    level: "good",
    message: i18n.plural(
      i18n.m.settings.labels.mmLeavesPlentyOfRoomFor,
      enabledCount,
      { printableWidthMm, printableHeightMm },
    ),
  };
}

/** Adds how many copies to print to a label's address. */
export function withCopies(href: string, copies: number): string {
  return copies > 1
    ? `${href}${href.includes("?") ? "&" : "?"}copies=${copies}`
    : href;
}
