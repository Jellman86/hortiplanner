import { costDay } from "./costs";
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
  { label: string; shortLabel: string; help: string }
> = {
  SeedBalanceUncertain: {
    label: "Packet balances",
    shortLabel: "Packet balances",
    help: "Part of a packet was sown without measuring how much was used. Confirm what is still in the packet.",
  },
  SeedPlantUnmatched: {
    label: "Unmatched seed",
    shortLabel: "Unmatched seed",
    help: "These sown seed packets have not been matched to a plant on your nursery list yet.",
  },
  SeedPassportMissing: {
    label: "Missing passports",
    shortLabel: "Passports",
    help: "These bought-in plants and regulated seeds need a received UK Plant Passport recorded for APHA traceability.",
  },
  TrayUncounted: {
    label: "Uncounted trays",
    shortLabel: "Uncounted trays",
    help: "These seedlings have been growing for over three weeks without a plant count.",
  },
  BatchProvenanceGap: {
    label: "Missing batch links",
    shortLabel: "Batch links",
    help: "These batches are missing a link to their seed stock, supplier or invoice.",
  },
  BatchCostMissing: {
    label: "Missing batch costs",
    shortLabel: "Batch costs",
    help: "These batches do not have a seed or plant cost recorded yet.",
  },
  PlantBotanicalMissing: {
    label: "Botanical names",
    shortLabel: "Botanical names",
    help: "These active growing plants need a full botanical name (genus and species, or genus followed by sp.) for Part A of a UK Plant Passport.",
  },
  PlantXylellaUnchecked: {
    label: "Xylella checks",
    shortLabel: "Xylella checks",
    help: "Confirm whether each active plant can carry Xylella fastidiosa for APHA plant health inspections and Plant Passport origin rules.",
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

  if (unit === "Packets") {
    if (Math.abs(maxRemaining - 1) < 1e-6) {
      candidates.push(
        { label: "Half left (0.5)", value: 0.5 },
        { label: "Three quarters left (0.75)", value: 0.75 },
        { label: "Quarter left (0.25)", value: 0.25 },
      );
    } else {
      const half = round3(maxRemaining / 2);
      candidates.push({
        label: `Half left (${formatNumber(half)})`,
        value: half,
      });
      if (maxRemaining > 0.5) {
        const minusHalf = round3(maxRemaining - 0.5);
        candidates.push({
          label: `${formatNumber(minusHalf)} left`,
          value: minusHalf,
        });
      }
      if (maxRemaining > 1) {
        const minusOne = round3(maxRemaining - 1);
        candidates.push({
          label: `${formatNumber(minusOne)} left`,
          value: minusOne,
        });
      }
    }
  } else if (unit === "Seeds") {
    const half = Math.round(maxRemaining / 2);
    if (half >= 1) {
      candidates.push({
        label: `Half left (${formatNumber(half)})`,
        value: half,
      });
    }
  } else {
    const half = round3(maxRemaining / 2);
    if (half > 0) {
      candidates.push({
        label: `Half left (${formatNumber(half)})`,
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
  const trimmed = raw.trim();
  if (!trimmed) {
    return { error: "Enter how much is left in the packet." };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: "Enter zero or a positive amount." };
  }

  const rounded = Math.round(parsed * 1000) / 1000;
  if (parsed > 0 && rounded === 0) {
    return { error: "Enter zero if the packet is empty, or at least 0.001." };
  }

  if (rounded === 0) {
    return { value: 0 };
  }

  if (rounded >= maxRemaining) {
    return {
      error: "The amount left must be less than what was there before sowing.",
    };
  }

  const minUsed = Math.max(1, unmeasuredCount) * 0.001;
  const used = Math.round((maxRemaining - rounded) * 1000) / 1000;
  if (used < minUsed) {
    return {
      error:
        "The amount used must leave at least 0.001 for each unmeasured sowing.",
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
      error: "Enter a whole number of seeds per packet, or leave it blank.",
    };
  }

  return { value: parsed };
}

export function provenanceGapCopy(
  reason: string | null | undefined,
  source: Schemas["BatchSource"] | null | undefined,
): string {
  switch (reason) {
    case "MissingSeedStock":
      return "Started from seed without linking a seed packet or invoice.";
    case "MissingSupplier":
      return "Bought-in plants are missing their supplier or invoice link.";
    case "MissingInvoice":
      return source === "BoughtIn"
        ? "Bought-in plants are not linked to a supplier invoice yet."
        : "Not linked to a supplier invoice yet.";
    case "MissingOrigin":
      return "Country of origin is missing for UK Plant Passports.";
    default:
      return "Missing supplier or source link.";
  }
}

export function trayStageLabel(
  stage: Schemas["ProductionStage"] | null | undefined,
): string {
  switch (stage) {
    case "Sown":
      return "Sown";
    case "Germinated":
      return "Germinated";
    case "PrickedOut":
      return "Pricked out";
    case "PottedOn":
      return "Potted on";
    case "Ready":
      return "Ready";
    case "Cuttings":
      return "Cuttings";
    case "BoughtIn":
      return "Bought in";
    default:
      return "Growing";
  }
}

export function trayListText(trays: string[]): string {
  return trays.length < 2
    ? trays.join("")
    : `${trays.slice(0, -1).join(", ")} and ${trays.at(-1)}`;
}

export function batchDetailSentence(
  startedAt: string | null | undefined,
  source: Schemas["BatchSource"] | null | undefined,
  trays: string[],
  today = new Date(),
): string {
  const where =
    trays.length === 0
      ? "isn't in a tray now"
      : `is in ${trays.length === 1 ? "tray" : "trays"} ${trayListText(trays)}`;

  if (!startedAt) {
    return trays.length === 0
      ? "It isn't in a tray now."
      : `It's in ${trays.length === 1 ? "tray" : "trays"} ${trayListText(trays)}.`;
  }

  const started =
    source === "BoughtIn"
      ? "It arrived"
      : source === "Cuttings"
        ? "Cuttings were taken"
        : "It was sown";
  return `${started} on ${costDay(startedAt, today)} and ${where}.`;
}
