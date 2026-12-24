import type { Schemas } from "./types";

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
  plant: "Plant name",
  botanical: "Latin name",
  care: "Care notes (sun, water, hardiness)",
  price: "Price",
  nursery: "Nursery name",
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
    label: "Plant label",
    use: "Sticks on the pot or pokes into the compost for customers to read, with the name and price.",
    sizes: [
      { width: 51, height: 34, note: "Bluepoint pot sticker" },
      {
        width: 98,
        height: 25,
        note: "Bluepoint stick-in tag",
        defaultMargins: { right: 25 },
      },
      { width: 50, height: 25 },
      { width: 57, height: 32 },
      { width: 76, height: 51 },
      { width: 100, height: 50 },
    ],
    switches: [
      { key: "showBotanical", label: "Latin name" },
      { key: "showPrice", label: "Price" },
      { key: "showCare", label: "Care (sun, water, hardiness)" },
      { key: "showLogo", label: "Logo" },
      { key: "showNurseryName", label: "Nursery name" },
    ],
    reorderableFields: ["plant", "botanical", "care", "price", "nursery"],
  },
  {
    kind: "BenchCard",
    label: "Bench card",
    use: "Stands on the sales bench to be read from a step away, showing how to grow the plant and every pot price.",
    sizes: [
      { width: 100, height: 150 },
      { width: 100, height: 149, note: "Bluepoint wide sticker" },
      { width: 100, height: 100 },
      { width: 100, height: 75 },
      { width: 100, height: 50 },
    ],
    switches: [
      { key: "showBotanical", label: "Latin name" },
      { key: "showPrice", label: "Prices" },
      { key: "showCare", label: "Care (sun, water, hardiness)" },
      { key: "showLogo", label: "Logo" },
      { key: "showNurseryName", label: "Nursery name" },
    ],
    reorderableFields: ["plant", "botanical", "care"],
  },
  {
    kind: "ContainerLabel",
    label: "Tray label",
    use: "Goes on a tray or pot group so staff can scan it when recording work.",
    sizes: [
      { width: 51, height: 34, note: "Bluepoint pot sticker" },
      { width: 50, height: 25 },
      { width: 57, height: 32 },
      { width: 76, height: 51 },
      { width: 100, height: 50 },
    ],
    switches: [
      { key: "showBotanical", label: "Latin name" },
      { key: "showLogo", label: "Logo" },
      { key: "showNurseryName", label: "Nursery name" },
    ],
  },
  {
    kind: "PlaceLabel",
    label: "Place label",
    use: "Goes on a bench, tunnel or bed so staff can scan it when moving trays.",
    sizes: [
      { width: 100, height: 150 },
      { width: 100, height: 149, note: "Bluepoint wide sticker" },
      { width: 100, height: 50 },
      { width: 76, height: 51 },
      { width: 51, height: 34 },
      { width: 50, height: 25 },
    ],
    switches: [
      { key: "showLogo", label: "Logo" },
      { key: "showNurseryName", label: "Nursery name" },
    ],
  },
  {
    kind: "PlantPassport",
    label: "Plant passport",
    use: "The single-batch UK Plant Passport the nursery issues. Parts A to E sit in their own border.",
    sizes: [
      { width: 51, height: 34, note: "Bluepoint pot sticker" },
      { width: 50, height: 25 },
      { width: 57, height: 32 },
      { width: 76, height: 51 },
    ],
    switches: [],
    lockedNotice:
      "UK Plant Passport layout is fixed by APHA rules so Parts A to E stay clear and separate from marketing text.",
  },
  {
    kind: "PackagePassport",
    label: "Package passport",
    use: "The multi-line UK Plant Passport printed for a consignment box or trolley.",
    sizes: [
      { width: 100, height: 150 },
      { width: 100, height: 149, note: "Bluepoint wide sticker" },
      { width: 100, height: 100 },
    ],
    switches: [],
    allowsSafeMargins: false,
    lockedNotice:
      "Package passport layout is fixed by APHA rules. If a package needs several pages, Hortiplanner opens the full PDF so nothing is missed.",
  },
];

/** The text sizes, in the words the owner sees. */
export const textSizes: { layout: LabelStyle["layout"]; label: string }[] = [
  { layout: "Compact", label: "Small" },
  { layout: "Standard", label: "Medium" },
  { layout: "Large", label: "Large" },
];

export const smallestSize = 15;
export const largestSize = 300;
export const smallestPrintable = 15;

/** A desktop or 4-inch industrial label printer prints about this wide and no wider. */
export const widestPrint = 104;

export function sizeLabel(size: LabelSize): string {
  return `${size.width} × ${size.height} mm`;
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
      problem: `Width and height must each be between ${smallestSize} and ${largestSize} mm.`,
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
      problem: `Safe margins must leave at least ${smallestPrintable} × ${smallestPrintable} mm of printable area.`,
      warning: "",
    };
  }

  return {
    problem: "",
    warning:
      size.width > widestPrint
        ? `Most 4-inch label printers print ${widestPrint} mm wide at most, so the edges of a ${size.width} mm label would be cut off.`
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
  const edges = [
    ["on the left", margins.left ?? 0],
    ["on the right", margins.right ?? 0],
    ["at the top", margins.top ?? 0],
    ["at the bottom", margins.bottom ?? 0],
  ] as const;
  const blank = edges
    .filter(([, mm]) => mm > 0)
    .map(([edge, mm]) => `${mm} mm ${edge}`);
  return blank.length > 0
    ? `Left blank: ${new Intl.ListFormat("en-GB").format(blank)}.`
    : "No edges are left blank.";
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
      message: `${printableWidthMm} × ${printableHeightMm} mm printable is snug for ${enabledCount} lines. Long names shrink automatically, or hide a field or switch to Small text for bolder print.`,
    };
  }

  return {
    printableWidthMm,
    printableHeightMm,
    level: "good",
    message: `${printableWidthMm} × ${printableHeightMm} mm printable area · comfortable fit for ${enabledCount} ${enabledCount === 1 ? "line" : "lines"}.`,
  };
}

/** Adds how many copies to print to a label's address. */
export function withCopies(href: string, copies: number): string {
  return copies > 1
    ? `${href}${href.includes("?") ? "&" : "?"}copies=${copies}`
    : href;
}
