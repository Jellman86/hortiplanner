import { pathWords } from "./places";
import type { Stage } from "./production";
import type { Schemas } from "./types";

export type LifecycleSummary = Schemas["LifecycleSummary"];
export type LifecycleDetail = Schemas["LifecycleDetail"];
export type LifecycleStage = Schemas["LifecycleStage"];
export type LifecycleSegment = Schemas["LifecycleSegment"];
export type LifecycleTimelineItem = Schemas["LifecycleTimelineItem"];
export type LifecycleStageFilter =
  "all" | "seed" | "sown" | "germinated" | "growing" | "ready" | "sold";

export interface LifecycleRef {
  kind: "seed-stock" | "batch";
  id: string;
}

export interface MilestoneStop {
  key: LifecycleStage;
  segment: LifecycleSegment;
  label: string;
  sub: string;
  state: "done" | "now" | "gap" | "idle";
}

export function mapProductionStageToLifecycleFilter(
  stage: Stage | null | undefined,
): LifecycleStageFilter {
  switch (stage) {
    case "Sown":
      return "sown";
    case "Germinated":
      return "germinated";
    case "PrickedOut":
    case "PottedOn":
    case "BoughtIn":
    case "Cuttings":
      return "growing";
    case "Ready":
      return "ready";
    default:
      return "all";
  }
}

export function isGrowingLifecycleStage(stage: LifecycleStage): boolean {
  return (
    stage === "Sown" ||
    stage === "Germinated" ||
    stage === "Growing" ||
    stage === "Ready"
  );
}

export function asNum(value: number | string | null | undefined): number {
  if (value == null) return 0;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function lifecycleStageLabel(stage: LifecycleStage): string {
  switch (stage) {
    case "SeedStore":
      return "Seed store";
    case "Sown":
      return "Sown";
    case "Germinated":
      return "Germinated";
    case "Growing":
      return "Growing";
    case "Ready":
      return "Ready to sell";
    case "Sold":
      return "Sold";
    case "Finished":
      return "Finished";
  }
}

/** Where a stage comes in a crop's life, so a table sorts stages in that order rather than alphabetically. */
export function lifecycleStageOrder(stage: LifecycleStage): number {
  return [
    "SeedStore",
    "Sown",
    "Germinated",
    "Growing",
    "Ready",
    "Sold",
    "Finished",
  ].indexOf(stage);
}

export interface LifecycleBadge {
  label: string;
  tone: "ok" | "warn" | "plain";
}

/** The badges a crop wears in every layout: own-saved seed, purpose, provenance and passport state. */
export function lifecycleBadges(
  item: LifecycleSummary,
  purposeBadge: string | null,
  passportsOn: boolean,
): LifecycleBadge[] {
  const badges: LifecycleBadge[] = [];
  const hasBatches = asNum(item.batchCount) > 0;
  if (passportsOn && item.onPlantHealthHold)
    badges.push({ label: "On plant health hold", tone: "warn" });
  if (item.ownSavedSeed) badges.push({ label: "Own-saved seed", tone: "ok" });
  if (purposeBadge) badges.push({ label: purposeBadge, tone: "plain" });
  if (
    item.hasProvenanceGap &&
    (hasBatches || item.provenanceGapReason !== "MissingPlant")
  ) {
    badges.push({
      label: provenanceGapMessage(item.provenanceGapReason, item.source),
      tone: "warn",
    });
  } else if (item.passportReady) {
    badges.push({ label: "Passport ready", tone: "ok" });
  } else if (item.provenanceComplete) {
    badges.push({ label: "Provenance complete", tone: "ok" });
  }
  if (passportsOn && item.needsSeedPassport) {
    badges.push({ label: "Needs seed passport", tone: "warn" });
  }
  return badges;
}

/** Sorts what needs attention first: crops with a warning, then those with nothing said, then those in good order. */
export function badgeSortKey(badges: LifecycleBadge[]): string {
  const rank = badges.some((badge) => badge.tone === "warn")
    ? 0
    : badges.some((badge) => badge.tone === "ok")
      ? 2
      : 1;
  return `${rank} ${badges.map((badge) => badge.label).join(" ")}`;
}

export function provenanceGapMessage(
  reason: string | null | undefined,
  source?: Schemas["BatchSource"] | null,
): string {
  switch (reason) {
    case "MissingPlant":
      return "Match this seed stock to a plant";
    case "MissingOrigin":
      return "Add country of origin for passports";
    case "MissingInvoice":
      return source === "SeedLot"
        ? "Link invoice or confirm own seed"
        : "Link supplier invoice for provenance";
    default:
      return "Complete provenance details";
  }
}

export function formatLifecycleTitle(summary: LifecycleSummary): string {
  return summary.variety
    ? `${summary.title} '${summary.variety}'`
    : summary.title;
}

/** How many plants a crop has now, in a few words. A crop nobody has counted is never shown as none. */
export function plantsNowWords(item: LifecycleSummary): string {
  const now = asNum(item.growingNow);
  if (asNum(item.batchCount) === 0) return "Not sown yet";
  if (item.notCounted) {
    return now === 0 ? "Not counted yet" : `At least ${plants(now)}`;
  }
  return now === 0 ? "No plants left" : plants(now);
}

const plants = (count: number) =>
  `${count.toLocaleString("en-GB")} ${count === 1 ? "plant" : "plants"}`;

/** Where a crop is, with the first place in full: "Tunnel 1 › Bench A and 2 more places". */
export function cropPlaceWords(item: LifecycleSummary): string {
  const [first, ...more] = item.places ?? [];
  if (!first) return "";
  const where = pathWords(first.path || first.name);
  return more.length === 0
    ? where
    : `${where} and ${more.length} more ${more.length === 1 ? "place" : "places"}`;
}

export function elapsedDayLabel(
  startedAtIso: string,
  occurredAtIso: string,
): string {
  const start = Date.parse(startedAtIso);
  const current = Date.parse(occurredAtIso);
  if (!Number.isFinite(start) || !Number.isFinite(current)) {
    return "";
  }
  const days = Math.max(0, Math.round((current - start) / 86_400_000));
  return `Day ${days}`;
}

export function stageCounts(
  items: readonly LifecycleSummary[],
): Record<LifecycleStageFilter, number> {
  const counts: Record<LifecycleStageFilter, number> = {
    all: items.length,
    seed: 0,
    sown: 0,
    germinated: 0,
    growing: 0,
    ready: 0,
    sold: 0,
  };
  for (const item of items) {
    if (
      item.stage === "SeedStore" ||
      (asNum(item.seedRemainingAmount) > 0 && !item.seedRemainingUncertain)
    ) {
      counts.seed += 1;
    }
    if (item.stage === "Sown") counts.sown += 1;
    if (item.stage === "Germinated") counts.germinated += 1;
    if (item.stage === "Growing") counts.growing += 1;
    if (item.stage === "Ready") counts.ready += 1;
    if (asNum(item.soldTotal) > 0 || item.stage === "Sold") counts.sold += 1;
  }
  return counts;
}

export function milestoneStops(summary: LifecycleSummary): MilestoneStop[] {
  const { stage, source } = summary;
  const fromSeed = source !== "BoughtIn" && source !== "Cuttings";
  const closed = stage === "Sold" || stage === "Finished";
  const batchCount = asNum(summary.batchCount);
  const seedInitial = asNum(summary.seedInitialAmount);
  const seedRemaining = asNum(summary.seedRemainingAmount);
  const germinated = asNum(summary.germinatedTotal);
  const growing = asNum(summary.growingNow);
  const sold = asNum(summary.soldTotal);
  const lost = asNum(summary.lostTotal);

  const missingInvoice = summary.provenanceGapReason === "MissingInvoice";
  const missingPlant = summary.provenanceGapReason === "MissingPlant";
  const missingOrigin = summary.provenanceGapReason === "MissingOrigin";

  const boughtState: MilestoneStop["state"] =
    missingInvoice || (summary.kind === "batch" && missingOrigin)
      ? "gap"
      : summary.hasPurchaseLink ||
          summary.purchasedOn ||
          summary.supplierName ||
          summary.source === "Cuttings" ||
          summary.provenanceComplete
        ? "done"
        : "idle";

  const isUnsownSeedStock =
    summary.kind === "seed-stock" &&
    batchCount === 0 &&
    summary.stage === "SeedStore";
  const seedStoreGap =
    summary.kind === "seed-stock" &&
    (missingOrigin || (missingPlant && batchCount > 0));

  const stops: MilestoneStop[] = [
    {
      key: "SeedStore",
      segment: "Office",
      label: summary.kind === "seed-stock" ? "Bought" : "Origin",
      sub: missingInvoice
        ? "Missing"
        : summary.purchaseReference
          ? summary.purchaseReference
          : summary.hasPurchaseLink
            ? "Linked"
            : summary.originCountry || "Recorded",
      state: boughtState,
    },
    {
      key: "SeedStore",
      segment: "Office",
      label: summary.kind === "seed-stock" ? "Seed store" : "Started",
      sub:
        missingPlant && batchCount > 0
          ? "Match plant"
          : summary.kind === "seed-stock" && missingOrigin
            ? "Add origin"
            : isUnsownSeedStock
              ? "In seed store"
              : summary.seedRemainingUncertain
                ? summary.seedUnit === "Packets"
                  ? "Check packet"
                  : "Check balance"
                : summary.seedInitialAmount != null
                  ? `${seedRemaining}/${seedInitial}`
                  : `${batchCount} ${batchCount === 1 ? "batch" : "batches"}`,
      state: seedStoreGap ? "gap" : stage === "SeedStore" ? "now" : "done",
    },
    {
      key: "Sown",
      segment: "Growing",
      label: "Sown",
      sub:
        batchCount > 0
          ? `${batchCount} ${batchCount === 1 ? "batch" : "batches"}`
          : "Not yet",
      state: stage === "Sown" ? "now" : batchCount > 0 ? "done" : "idle",
    },
    {
      key: "Germinated",
      segment: "Growing",
      label: "Emerged",
      sub: germinated > 0 ? `${germinated}` : "-",
      state:
        stage === "Germinated"
          ? "now"
          : germinated > 0 || stage === "Growing" || stage === "Ready"
            ? "done"
            : "idle",
    },
    {
      key: stage === "Ready" ? "Ready" : "Growing",
      segment: "Growing",
      label: stage === "Ready" ? lifecycleStageLabel(stage) : "Growing",
      sub:
        growing > 0 && summary.notCounted
          ? `${growing}+ live`
          : growing > 0
            ? `${growing} live`
            : summary.notCounted
              ? "Unmeasured"
              : "-",
      state: stage === "Ready" || stage === "Growing" ? "now" : "idle",
    },
  ];

  // A sale is a quantity while the crop is active. Only the server's terminal
  // stage tells us that no live or uncounted trays remain.
  if (stage === "Finished") {
    stops.push({
      key: stage,
      segment: "Growing",
      label: "Finished",
      sub: lost > 0 ? `${lost} lost` : "No live plants",
      state: "now",
    });
  } else {
    stops.push({
      key: "Sold",
      segment: "Office",
      label: stage === "Sold" ? "Sold" : "Sales",
      sub: sold > 0 ? `${sold} sold` : "None recorded",
      state: stage === "Sold" ? "now" : sold > 0 ? "done" : "idle",
    });
  }

  return stops.filter(({ key, state }) => {
    if (!fromSeed && (key === "Sown" || key === "Germinated")) return false;
    return !closed || state !== "idle" || key === "SeedStore";
  });
}
