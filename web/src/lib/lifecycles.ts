import { originCountryName } from "./countries";
import { formatNumber, i18n } from "./i18n";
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
  return i18n.m.production.lifecycles.stages[stage];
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

export type LifecycleBadgeKind =
  | "hold"
  | "own-saved"
  | "purpose"
  | "gap"
  | "passport-ready"
  | "provenance-ok"
  | "needs-passport";

export interface LifecycleBadge {
  label: string;
  tone: "ok" | "warn" | "plain";
}

export interface LifecycleBadgeEntry extends LifecycleBadge {
  kind: LifecycleBadgeKind;
}

/** Structured badges with a stable `kind` so screens never compare translated labels. */
export function lifecycleBadgeEntries(
  item: LifecycleSummary,
  purposeBadge: string | null,
  passportsOn: boolean,
  isOwner = true,
): LifecycleBadgeEntry[] {
  const b = i18n.m.production.lifecycles.badges;
  const badges: LifecycleBadgeEntry[] = [];
  const hasBatches = asNum(item.batchCount) > 0;
  if (passportsOn && item.onPlantHealthHold)
    badges.push({ kind: "hold", label: b.onPlantHealthHold, tone: "warn" });
  if (item.ownSavedSeed)
    badges.push({ kind: "own-saved", label: b.ownSavedSeed, tone: "ok" });
  if (purposeBadge)
    badges.push({ kind: "purpose", label: purposeBadge, tone: "plain" });
  if (
    item.hasProvenanceGap &&
    (hasBatches || item.provenanceGapReason !== "MissingPlant")
  ) {
    const label = provenanceGapMessage(item.provenanceGapReason, item, isOwner);
    if (label) badges.push({ kind: "gap", label, tone: "warn" });
  } else if (item.passportReady) {
    badges.push({
      kind: "passport-ready",
      label: b.detailsCompletePassport,
      tone: "ok",
    });
  } else if (item.provenanceComplete) {
    badges.push({
      kind: "provenance-ok",
      label: b.knowWhereFrom,
      tone: "ok",
    });
  }
  if (passportsOn && item.needsSeedPassport) {
    badges.push({
      kind: "needs-passport",
      label:
        item.source === "BoughtIn"
          ? b.needsReceivedPassport
          : b.needsSeedPassport,
      tone: "warn",
    });
  }
  return badges;
}

/** The badges a crop wears in every layout: own-saved seed, purpose, provenance and passport state. */
export function lifecycleBadges(
  item: LifecycleSummary,
  purposeBadge: string | null,
  passportsOn: boolean,
  isOwner = true,
): LifecycleBadge[] {
  return lifecycleBadgeEntries(item, purposeBadge, passportsOn, isOwner).map(
    ({ label, tone }) => ({ label, tone }),
  );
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

/**
 * What isn't known about where a crop came from, said as a fact: it's shown as a badge, which can't be pressed. Null when
 * the person looking can't put it right. A packet or bought-in plants need their supplier's invoice, which only the owner
 * can add. Anyone can say which packet a batch was sown from.
 */
export function provenanceGapMessage(
  reason: string | null | undefined,
  item: Pick<LifecycleSummary, "kind" | "source">,
  isOwner = true,
): string | null {
  const b = i18n.m.production.lifecycles.badges;
  switch (reason) {
    case "MissingPlant":
      return i18n.m.production.seedStock.rows.notMatchedCalmPill;
    case "MissingOrigin":
      return b.originMissing;
    case "MissingInvoice":
      if (item.kind === "seed-stock" || item.source !== "SeedLot")
        return isOwner ? b.noSupplierInvoiceYet : null;
      return b.seedPacketNotKnown;
    default:
      return b.seedPacketNotKnown;
  }
}

/** The button that opens a crop's page: a packet nobody has sown from has a history but no batch yet. */
export function openLifecycleLabel(
  item: Pick<LifecycleSummary, "batchCount">,
): string {
  const m = i18n.m.production.lifecycles;
  const batches = asNum(item.batchCount);
  if (batches === 0) return m.openSeeHistory;
  return batches === 1 ? m.openBatch : m.openBatches;
}

export function formatLifecycleTitle(summary: LifecycleSummary): string {
  return summary.variety
    ? `${summary.title} '${summary.variety}'`
    : summary.title;
}

/** How many plants a crop has now, in a few words. A crop nobody has counted is never shown as none. */
export function plantsNowWords(item: LifecycleSummary): string {
  const m = i18n.m.production.lifecycles;
  const now = asNum(item.growingNow);
  if (asNum(item.batchCount) === 0) return m.notSownYet;
  if (item.notCounted) {
    return now === 0
      ? m.notCountedYet
      : i18n.plural(m.atLeastPlants, now, {
          count: formatNumber(now, i18n.locale),
        });
  }
  return now === 0
    ? m.noPlantsLeft
    : i18n.plural(m.plantsCount, now, {
        count: formatNumber(now, i18n.locale),
      });
}

/** Where a crop is, with the first place in full: "Tunnel 1 › Bench A and 2 more places". */
export function cropPlaceWords(item: LifecycleSummary): string {
  const [first, ...more] = item.places ?? [];
  if (!first) return "";
  const where = pathWords(first.path || first.name);
  return more.length === 0
    ? where
    : i18n.plural(i18n.m.production.lifecycles.placeAndMore, more.length, {
        where,
      });
}

export function elapsedDayLabel(
  startedAtIso: string | null | undefined,
  occurredAtIso: string,
): string {
  if (!startedAtIso) {
    return "";
  }
  const start = Date.parse(startedAtIso);
  const current = Date.parse(occurredAtIso);
  if (!Number.isFinite(start) || !Number.isFinite(current)) {
    return "";
  }
  const days = Math.max(0, Math.round((current - start) / 86_400_000));
  return i18n.t(i18n.m.production.lifecycles.elapsedDay, {
    days: formatNumber(days, i18n.locale),
  });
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

export function milestoneStops(
  summary: LifecycleSummary,
  isOwner = true,
): MilestoneStop[] {
  const m = i18n.m.production.lifecycles;
  const s = m.stops;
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

  const missingInvoice =
    summary.provenanceGapReason === "MissingInvoice" &&
    provenanceGapMessage("MissingInvoice", summary, isOwner) !== null;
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
      label: summary.kind === "seed-stock" ? s.bought : s.origin,
      sub: missingInvoice
        ? s.missing
        : summary.purchaseReference
          ? summary.purchaseReference
          : summary.hasPurchaseLink
            ? s.invoiceLinked
            : summary.originCountry
              ? originCountryName(summary.originCountry)
              : s.recorded,
      state: boughtState,
    },
    {
      key: "SeedStore",
      segment: "Office",
      label: summary.kind === "seed-stock" ? s.seedStore : s.started,
      sub:
        missingPlant && batchCount > 0
          ? s.matchPlant
          : summary.kind === "seed-stock" && missingOrigin
            ? s.addOrigin
            : isUnsownSeedStock
              ? s.inSeedStore
              : summary.seedRemainingUncertain
                ? summary.seedUnit === "Packets"
                  ? s.checkPacket
                  : s.checkBalance
                : summary.seedInitialAmount != null
                  ? `${formatNumber(seedRemaining, i18n.locale, { useGrouping: false, maximumFractionDigits: 3 })}/${formatNumber(seedInitial, i18n.locale, { useGrouping: false, maximumFractionDigits: 3 })}`
                  : i18n.plural(m.batchesCount, batchCount),
      state: seedStoreGap ? "gap" : stage === "SeedStore" ? "now" : "done",
    },
    {
      key: "Sown",
      segment: "Growing",
      label: s.sown,
      sub: batchCount > 0 ? i18n.plural(m.batchesCount, batchCount) : s.notYet,
      state: stage === "Sown" ? "now" : batchCount > 0 ? "done" : "idle",
    },
    {
      key: "Germinated",
      segment: "Growing",
      label: s.germinated,
      sub:
        germinated > 0
          ? formatNumber(germinated, i18n.locale, { useGrouping: false })
          : "-",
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
      label: stage === "Ready" ? lifecycleStageLabel(stage) : s.growing,
      sub:
        growing > 0 && summary.notCounted
          ? i18n.t(s.livePlus, {
              count: formatNumber(growing, i18n.locale, { useGrouping: false }),
            })
          : growing > 0
            ? i18n.plural(s.liveCount, growing, {
                count: formatNumber(growing, i18n.locale, {
                  useGrouping: false,
                }),
              })
            : summary.notCounted
              ? s.notCounted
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
      label: s.finished,
      sub:
        lost > 0
          ? i18n.plural(s.lostCount, lost, {
              count: formatNumber(lost, i18n.locale, { useGrouping: false }),
            })
          : s.noLivePlants,
      state: "now",
    });
  } else {
    stops.push({
      key: "Sold",
      segment: "Office",
      label: s.sold,
      sub:
        sold > 0
          ? i18n.plural(s.soldCount, sold, {
              count: formatNumber(sold, i18n.locale, { useGrouping: false }),
            })
          : s.noneYet,
      state: stage === "Sold" ? "now" : sold > 0 ? "done" : "idle",
    });
  }

  return stops.filter(({ key, state }) => {
    if (!fromSeed && (key === "Sown" || key === "Germinated")) return false;
    return !closed || state !== "idle" || key === "SeedStore";
  });
}
