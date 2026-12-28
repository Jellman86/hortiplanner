import { formatNumber, i18n } from "./i18n";
import type { Schemas } from "./types";

export type ProductionRow = Schemas["ProductionRow"];
export type Stage = Schemas["ProductionStage"];

export const stages: {
  stage: Stage;
  readonly label: string;
  always: boolean;
}[] = [
  {
    stage: "Sown",
    get label() {
      return i18n.m.tray.stages.Sown;
    },
    always: true,
  },
  {
    stage: "Cuttings",
    get label() {
      return i18n.m.tray.stages.Cuttings;
    },
    always: false,
  },
  {
    stage: "BoughtIn",
    get label() {
      return i18n.m.tray.stages.BoughtIn;
    },
    always: false,
  },
  {
    stage: "Germinated",
    get label() {
      return i18n.m.tray.stages.Germinated;
    },
    always: true,
  },
  {
    stage: "PrickedOut",
    get label() {
      return i18n.m.tray.stages.PrickedOut;
    },
    always: true,
  },
  {
    stage: "PottedOn",
    get label() {
      return i18n.m.tray.stages.PottedOn;
    },
    always: true,
  },
  {
    stage: "Ready",
    get label() {
      return i18n.m.tray.stages.Ready;
    },
    always: true,
  },
];

export function stageLabel(stage: Stage | null | undefined): string {
  return (
    stages.find((item) => item.stage === stage)?.label ??
    i18n.m.tray.stages.notRecorded
  );
}

export interface ProductionFilters {
  text: string;
  /** The chosen place and every place inside it, by id, or null for everywhere. */
  within: ReadonlySet<string> | null;
  supplier: string;
  purpose?: "" | Schemas["BatchPurpose"];
}

/** Everything the search box looks through. */
function searchable(row: ProductionRow): string {
  return [
    row.commonName,
    row.variety,
    row.botanicalName,
    row.labelCode,
    row.traceabilityCode,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function filterRows(
  rows: ProductionRow[],
  filters: ProductionFilters,
): ProductionRow[] {
  const text = filters.text.trim().toLowerCase();

  return rows.filter(
    (row) =>
      (!text || searchable(row).includes(text)) &&
      (!filters.within ||
        (!!row.locationId && filters.within.has(row.locationId))) &&
      (!filters.supplier || row.supplierName === filters.supplier) &&
      (!filters.purpose || (row.purpose ?? "ForSale") === filters.purpose),
  );
}

/** How many plants are at each stage. */
export function plantsByStage(rows: ProductionRow[]): Map<Stage, number> {
  const counts = new Map<Stage, number>();

  for (const row of rows) {
    if (row.stage) {
      counts.set(
        row.stage,
        (counts.get(row.stage) ?? 0) + Number(row.quantity),
      );
    }
  }

  return counts;
}

export function totalPlants(rows: ProductionRow[]): number {
  return rows.reduce((total, row) => total + Number(row.quantity), 0);
}

/** Trays of seed nobody has counted yet, in all and at each stage: their plants aren't in the totals, so they're shown apart. */
export function uncountedTrays(rows: ProductionRow[]): {
  all: number;
  byStage: Map<Stage, number>;
} {
  const byStage = new Map<Stage, number>();
  // A tray counts once, however many batches share it, and is at one stage.
  const uncounted = new Map(
    rows
      .filter((row) => row.notCounted)
      .map((row) => [row.containerId, row.stage]),
  );

  for (const stage of uncounted.values()) {
    if (stage) {
      byStage.set(stage, (byStage.get(stage) ?? 0) + 1);
    }
  }

  return { all: uncounted.size, byStage };
}

/** A stage's total for its chip: the plants counted, and any trays of seed with only a measure of what went in. */
export function chipTotal(plants: number, uncounted: number): string {
  const counted = formatNumber(plants, i18n.locale);

  if (uncounted === 0) {
    return counted;
  }

  const trays = i18n.plural(i18n.m.tray.chipTrays, uncounted);
  return plants > 0 ? `${counted} + ${trays}` : trays;
}

/** Longest at their stage first, since those are likely to need doing next. */
export function oldestFirst(rows: ProductionRow[]): ProductionRow[] {
  return [...rows].sort((a, b) =>
    (a.stageSince ?? "9999").localeCompare(b.stageSince ?? "9999"),
  );
}

export function timeAtStage(
  since: string | null | undefined,
  now: Date,
): string {
  if (!since) {
    return "";
  }

  // Whole days on the calendar, so work done yesterday evening doesn't say today this morning.
  const day = (date: Date) =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((day(now) - day(new Date(since))) / 86_400_000);

  return days < 1
    ? i18n.m.tray.timeAtStage.today
    : i18n.plural(i18n.m.tray.timeAtStage.days, days);
}

/** The distinct values of one column, for a drop-down. */
export function choicesOf(values: (string | null | undefined)[]): string[] {
  return [...new Set(values.filter((value) => !!value) as string[])].sort(
    (a, b) => a.localeCompare(b, i18n.bcp47),
  );
}
