import { costDay } from "./costs";
import { formatList, i18n } from "./i18n";
import { formatNumber } from "./seedStock";
import type { Schemas } from "./types";

export type ResolveCategory = Schemas["ResolveCategory"];
export type ResolveQueueCounts = Schemas["ResolveQueueCounts"];
export type ResolveQueueItem = Schemas["ResolveQueueItem"];
export type ResolveQueueResponse = Schemas["ResolveQueueResponse"];
export type ResolveUnmeasuredBatch = Schemas["ResolveUnmeasuredBatch"];
export type ResolveFilter = "all" | ResolveCategory;

export const resolveCategories: readonly ResolveCategory[] = [
  "SeedBalanceUncertain",
  "SeedPlantUnmatched",
  "SeedPassportMissing",
  "TrayUncounted",
  "BatchProvenanceGap",
  "BatchCostMissing",
  "PlantBotanicalMissing",
  "PlantXylellaUnchecked",
] as const;

export const resolveCategoryMeta: Record<
  ResolveCategory,
  { readonly label: string; readonly shortLabel: string; readonly help: string }
> = {
  SeedBalanceUncertain: {
    get label() {
      return i18n.m.compliance.resolve.categories.SeedBalanceUncertain.label;
    },
    get shortLabel() {
      return i18n.m.compliance.resolve.categories.SeedBalanceUncertain
        .shortLabel;
    },
    get help() {
      return i18n.m.compliance.resolve.categories.SeedBalanceUncertain.help;
    },
  },
  SeedPlantUnmatched: {
    get label() {
      return i18n.m.compliance.resolve.categories.SeedPlantUnmatched.label;
    },
    get shortLabel() {
      return i18n.m.compliance.resolve.categories.SeedPlantUnmatched.shortLabel;
    },
    get help() {
      return i18n.m.compliance.resolve.categories.SeedPlantUnmatched.help;
    },
  },
  SeedPassportMissing: {
    get label() {
      return i18n.m.compliance.resolve.categories.SeedPassportMissing.label;
    },
    get shortLabel() {
      return i18n.m.compliance.resolve.categories.SeedPassportMissing
        .shortLabel;
    },
    get help() {
      return i18n.m.compliance.resolve.categories.SeedPassportMissing.help;
    },
  },
  TrayUncounted: {
    get label() {
      return i18n.m.compliance.resolve.categories.TrayUncounted.label;
    },
    get shortLabel() {
      return i18n.m.compliance.resolve.categories.TrayUncounted.shortLabel;
    },
    get help() {
      return i18n.m.compliance.resolve.categories.TrayUncounted.help;
    },
  },
  BatchProvenanceGap: {
    get label() {
      return i18n.m.compliance.resolve.categories.BatchProvenanceGap.label;
    },
    get shortLabel() {
      return i18n.m.compliance.resolve.categories.BatchProvenanceGap.shortLabel;
    },
    get help() {
      return i18n.m.compliance.resolve.categories.BatchProvenanceGap.help;
    },
  },
  BatchCostMissing: {
    get label() {
      return i18n.m.compliance.resolve.categories.BatchCostMissing.label;
    },
    get shortLabel() {
      return i18n.m.compliance.resolve.categories.BatchCostMissing.shortLabel;
    },
    get help() {
      return i18n.m.compliance.resolve.categories.BatchCostMissing.help;
    },
  },
  PlantBotanicalMissing: {
    get label() {
      return i18n.m.compliance.resolve.categories.PlantBotanicalMissing.label;
    },
    get shortLabel() {
      return i18n.m.compliance.resolve.categories.PlantBotanicalMissing
        .shortLabel;
    },
    get help() {
      return i18n.m.compliance.resolve.categories.PlantBotanicalMissing.help;
    },
  },
  PlantXylellaUnchecked: {
    get label() {
      return i18n.m.compliance.resolve.categories.PlantXylellaUnchecked.label;
    },
    get shortLabel() {
      return i18n.m.compliance.resolve.categories.PlantXylellaUnchecked
        .shortLabel;
    },
    get help() {
      return i18n.m.compliance.resolve.categories.PlantXylellaUnchecked.help;
    },
  },
};

export interface NormalizedResolveCounts {
  seedBalanceUncertain: number;
  seedPlantUnmatched: number;
  seedPassportMissing: number;
  trayUncounted: number;
  batchProvenanceGap: number;
  batchCostMissing: number;
  plantBotanicalMissing: number;
  plantXylellaUnchecked: number;
}

export interface NormalizedResolveQueue {
  totalCount: number;
  counts: NormalizedResolveCounts;
  items: ResolveQueueItem[];
}

export function emptyResolveQueue(): NormalizedResolveQueue {
  return {
    totalCount: 0,
    counts: {
      seedBalanceUncertain: 0,
      seedPlantUnmatched: 0,
      seedPassportMissing: 0,
      trayUncounted: 0,
      batchProvenanceGap: 0,
      batchCostMissing: 0,
      plantBotanicalMissing: 0,
      plantXylellaUnchecked: 0,
    },
    items: [],
  };
}

function isResolveCategory(value: unknown): value is ResolveCategory {
  return (
    typeof value === "string" &&
    (resolveCategories as readonly string[]).includes(value)
  );
}

/**
 * Normalizes `/api/resolve` responses so mocked tests returning `[]` or partial shapes
 * safely become an empty queue without showing an error state.
 */
export function normalizeResolveQueue(raw: unknown): NormalizedResolveQueue {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return emptyResolveQueue();
  }

  const candidate = raw as { items?: unknown };
  if (!Array.isArray(candidate.items)) {
    return emptyResolveQueue();
  }

  const items = candidate.items.filter(
    (entry): entry is ResolveQueueItem =>
      Boolean(entry) &&
      typeof entry === "object" &&
      isResolveCategory((entry as { category?: unknown }).category),
  );

  const counts = {
    seedBalanceUncertain: 0,
    seedPlantUnmatched: 0,
    seedPassportMissing: 0,
    trayUncounted: 0,
    batchProvenanceGap: 0,
    batchCostMissing: 0,
    plantBotanicalMissing: 0,
    plantXylellaUnchecked: 0,
  };

  for (const item of items) {
    switch (item.category) {
      case "SeedBalanceUncertain":
        counts.seedBalanceUncertain += 1;
        break;
      case "SeedPlantUnmatched":
        counts.seedPlantUnmatched += 1;
        break;
      case "SeedPassportMissing":
        counts.seedPassportMissing += 1;
        break;
      case "TrayUncounted":
        counts.trayUncounted += 1;
        break;
      case "BatchProvenanceGap":
        counts.batchProvenanceGap += 1;
        break;
      case "BatchCostMissing":
        counts.batchCostMissing += 1;
        break;
      case "PlantBotanicalMissing":
        counts.plantBotanicalMissing += 1;
        break;
      case "PlantXylellaUnchecked":
        counts.plantXylellaUnchecked += 1;
        break;
    }
  }

  return {
    totalCount: items.length,
    counts,
    items,
  };
}

export function categoryCount(
  counts: ResolveQueueCounts | NormalizedResolveCounts,
  category: ResolveCategory,
): number {
  switch (category) {
    case "SeedBalanceUncertain":
      return Number(counts.seedBalanceUncertain);
    case "SeedPlantUnmatched":
      return Number(counts.seedPlantUnmatched);
    case "SeedPassportMissing":
      return Number(counts.seedPassportMissing);
    case "TrayUncounted":
      return Number(counts.trayUncounted);
    case "BatchProvenanceGap":
      return Number(counts.batchProvenanceGap);
    case "BatchCostMissing":
      return Number(counts.batchCostMissing);
    case "PlantBotanicalMissing":
      return Number(counts.plantBotanicalMissing ?? 0);
    case "PlantXylellaUnchecked":
      return Number(counts.plantXylellaUnchecked ?? 0);
  }
}

export function activeCategories(
  queue: NormalizedResolveQueue | ResolveQueueResponse,
): Array<{
  category: ResolveCategory;
  label: string;
  shortLabel: string;
  count: number;
}> {
  const result: Array<{
    category: ResolveCategory;
    label: string;
    shortLabel: string;
    count: number;
  }> = [];

  for (const category of resolveCategories) {
    const count = categoryCount(queue.counts, category);
    if (count > 0) {
      result.push({
        category,
        label: resolveCategoryMeta[category].label,
        shortLabel: resolveCategoryMeta[category].shortLabel,
        count,
      });
    }
  }

  return result;
}

export function filterResolveItems(
  items: ResolveQueueItem[],
  filter: ResolveFilter,
): ResolveQueueItem[] {
  return filter === "all"
    ? items
    : items.filter((item) => item.category === filter);
}

export interface BalancePreset {
  label: string;
  value: number;
}

export function asSeedUnit(
  unit: string | null | undefined,
): Schemas["SeedStockUnit"] {
  return unit === "Seeds" || unit === "Grams" ? unit : "Packets";
}

export function balancePresets(
  item: {
    unit?: string | null;
    initialAmount?: number | string | null;
    remainingAmount?: number | string | null;
    usedAmount?: number | string | null;
  },
  unmeasuredCount = 1,
): BalancePreset[] {
  const unit = asSeedUnit(item.unit);
  const maxRemaining = Math.max(
    0,
    Number(
      item.remainingAmount ??
        Math.max(
          0,
          Number(item.initialAmount ?? 0) - Number(item.usedAmount ?? 0),
        ),
    ),
  );
  if (maxRemaining <= 0) {
    return [];
  }

  const minUsed = Math.max(1, unmeasuredCount) * 0.001;
  const round3 = (v: number) => Math.round(v * 1000) / 1000;
  const candidates: BalancePreset[] = [];

  const presets = i18n.m.compliance.resolve.presets;
  if (unit === "Packets") {
    if (Math.abs(maxRemaining - 1) < 1e-6) {
      candidates.push(
        { label: presets.halfFixed, value: 0.5 },
        { label: presets.threeQuartersFixed, value: 0.75 },
        { label: presets.quarterFixed, value: 0.25 },
      );
    } else {
      const half = round3(maxRemaining / 2);
      candidates.push({
        label: i18n.t(presets.half, { amount: formatNumber(half) }),
        value: half,
      });
      if (maxRemaining > 0.5) {
        const minusHalf = round3(maxRemaining - 0.5);
        candidates.push({
          label: i18n.t(presets.amountLeft, {
            amount: formatNumber(minusHalf),
          }),
          value: minusHalf,
        });
      }
      if (maxRemaining > 1) {
        const minusOne = round3(maxRemaining - 1);
        candidates.push({
          label: i18n.t(presets.amountLeft, { amount: formatNumber(minusOne) }),
          value: minusOne,
        });
      }
    }
  } else if (unit === "Seeds") {
    const half = Math.round(maxRemaining / 2);
    if (half >= 1) {
      candidates.push({
        label: i18n.t(presets.half, { amount: formatNumber(half) }),
        value: half,
      });
    }
  } else {
    const half = round3(maxRemaining / 2);
    if (half > 0) {
      candidates.push({
        label: i18n.t(presets.half, { amount: formatNumber(half) }),
        value: half,
      });
    }
  }

  const seen = new Set<number>();
  return candidates.filter((candidate) => {
    const rounded = round3(candidate.value);
    const used = round3(maxRemaining - rounded);
    if (
      rounded <= 0 ||
      rounded >= maxRemaining ||
      used < minUsed ||
      seen.has(rounded)
    ) {
      return false;
    }
    seen.add(rounded);
    return true;
  });
}

export function parseRemainingAmount(
  raw: string,
  maxRemaining: number,
  unmeasuredCount = 1,
): { value: number } | { error: string } {
  const v = i18n.m.compliance.resolve.validation;
  const trimmed = raw.trim();
  if (!trimmed) {
    return { error: v.enterRemaining };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: v.enterPositive };
  }

  const rounded = Math.round(parsed * 1000) / 1000;
  if (parsed > 0 && rounded === 0) {
    return { error: v.enterMinimum };
  }

  if (rounded === 0) {
    return { value: 0 };
  }

  if (rounded >= maxRemaining) {
    return {
      error: v.mustBeLess,
    };
  }

  const minUsed = Math.max(1, unmeasuredCount) * 0.001;
  const used = Math.round((maxRemaining - rounded) * 1000) / 1000;
  if (used < minUsed) {
    return {
      error: v.minUsedEach,
    };
  }

  return { value: rounded };
}

export function parseSeedsPerPacket(
  raw: string,
): { value: number | null } | { error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: null };
  }

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1_000_000) {
    return {
      error: i18n.m.compliance.resolve.validation.seedsPerPacket,
    };
  }

  return { value: parsed };
}

export function provenanceGapCopy(
  reason: string | null | undefined,
  source: Schemas["BatchSource"] | null | undefined,
): string {
  const copy = i18n.m.compliance.resolve.provenanceGap;
  switch (reason) {
    case "MissingSeedStock":
      return copy.missingSeedStock;
    case "MissingSupplier":
      return copy.missingSupplier;
    case "MissingInvoice":
      return source === "BoughtIn"
        ? copy.missingInvoiceBoughtIn
        : copy.missingInvoiceOther;
    case "MissingOrigin":
      return copy.missingOrigin;
    default:
      return copy.fallback;
  }
}

export function trayStageLabel(
  stage: Schemas["ProductionStage"] | null | undefined,
): string {
  const stages = i18n.m.compliance.resolve.stages;
  switch (stage) {
    case "Sown":
      return stages.Sown;
    case "Germinated":
      return stages.Germinated;
    case "PrickedOut":
      return stages.PrickedOut;
    case "PottedOn":
      return stages.PottedOn;
    case "Ready":
      return stages.Ready;
    case "Cuttings":
      return stages.Cuttings;
    case "BoughtIn":
      return stages.BoughtIn;
    default:
      return stages.Growing;
  }
}

export function trayListText(trays: string[]): string {
  return formatList(trays, i18n.locale);
}

/**
 * Outgoing email template copied to send to a UK supplier requesting UK Plant Passport details.
 * Kept in UK English as a document leaving the app for a UK supplier.
 */
export function supplierPassportRequestText(item: {
  supplierName?: string | null;
  plantName?: string | null;
  description?: string | null;
  sourceReference?: string | null;
}): string {
  const who = item.supplierName?.trim() || "Supplier";
  const what = item.plantName || item.description || "our recent plants";
  const ref = item.sourceReference ? ` (lot ${item.sourceReference})` : "";
  return `Hi ${who}, could you please send us the UK plant passport details (Parts A, B, C and D) for ${what}${ref}? We need them for our plant health register.`;
}

export function batchDetailSentence(
  startedAt: string | null | undefined,
  source: Schemas["BatchSource"] | null | undefined,
  trays: string[],
  today = new Date(),
): string {
  const copy = i18n.m.compliance.resolve.batchDetail;
  const traysText = trayListText(trays);

  if (!startedAt) {
    if (trays.length === 0) return copy.noStartNoTray;
    return i18n.t(
      trays.length === 1 ? copy.noStartOneTray : copy.noStartManyTrays,
      { trays: traysText },
    );
  }

  const day = costDay(startedAt, today);
  if (source === "BoughtIn") {
    if (trays.length === 0) return i18n.t(copy.boughtInNoTray, { day });
    return i18n.t(
      trays.length === 1 ? copy.boughtInOneTray : copy.boughtInManyTrays,
      { day, trays: traysText },
    );
  }

  if (source === "Cuttings") {
    if (trays.length === 0) return i18n.t(copy.cuttingsNoTray, { day });
    return i18n.t(
      trays.length === 1 ? copy.cuttingsOneTray : copy.cuttingsManyTrays,
      { day, trays: traysText },
    );
  }

  if (trays.length === 0) return i18n.t(copy.sownNoTray, { day });
  return i18n.t(trays.length === 1 ? copy.sownOneTray : copy.sownManyTrays, {
    day,
    trays: traysText,
  });
}
