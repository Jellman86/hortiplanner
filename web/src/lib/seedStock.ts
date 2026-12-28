import { formatNumber as formatLocaleNumber, i18n } from "./i18n";
import type { Schemas } from "./types";
import type { BatchPrefill } from "./work";
import type { PacketShare, SownMeasure } from "./sowing";

export type SeedStockItem = Schemas["SeedStockResponse"];
export type SeedStockDetail = Schemas["SeedStockDetailResponse"];
export type SeedStockFilter = "in-stock" | "needs-checking" | "finished";

export type SeedCheckingReasonCode =
  | "no-plant"
  | "needs-passport"
  | "past-sow-by"
  | "sow-by-soon"
  | "uncertain-balance";

export interface SeedCheckingReasonEntry {
  code: SeedCheckingReasonCode;
  label: string;
}

export function isActiveSeedStock(item: SeedStockItem): boolean {
  return item.status === "Held" || item.status === "PartlySown";
}

export function seedUnitLabel(
  unit: Schemas["SeedStockUnit"],
  amount: number,
): string {
  const u = i18n.m.production.seedStock.units;
  switch (unit) {
    case "Packets":
      return i18n.plural(u.packet, amount);
    case "Seeds":
      return i18n.plural(u.seed, amount);
    case "Grams":
      return u.grams;
    default:
      return i18n.plural(u.packet, amount);
  }
}

export function formatNumber(value: number | string): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  if (i18n.locale === "en") {
    return Number.isInteger(num)
      ? String(num)
      : num.toFixed(3).replace(/\.?0+$/, "");
  }
  return formatLocaleNumber(num, i18n.locale, {
    useGrouping: false,
    maximumFractionDigits: 3,
  });
}

export function formatSeedAmount(
  amount: number | string,
  unit: Schemas["SeedStockUnit"],
  uncertain = false,
): string {
  const m = i18n.m.production.seedStock.amount;
  const num = Number(amount);
  const safeNum = Number.isFinite(num) ? num : 0;
  const formatted = formatNumber(safeNum);
  const base =
    unit === "Grams"
      ? i18n.t(m.grams, { count: formatted })
      : unit === "Seeds"
        ? i18n.plural(m.seeds, safeNum, { count: formatted })
        : i18n.plural(m.packets, safeNum, { count: formatted });
  return uncertain ? i18n.t(m.checkPacketSuffix, { base }) : base;
}

export function formatSeedRemaining(
  amount: number | string,
  unit: Schemas["SeedStockUnit"],
  uncertain = false,
): string {
  const r = i18n.m.production.seedStock.remaining;
  const num = Number(amount);
  if (uncertain) {
    const formatted = formatSeedAmount(num, unit);
    return unit === "Packets"
      ? i18n.t(r.checkPacketUpTo, { amount: formatted })
      : i18n.t(r.checkBalanceUpTo, { amount: formatted });
  }
  if (!Number.isFinite(num) || num <= 0) {
    return r.noneLeft;
  }
  return i18n.t(r.left, { amount: formatSeedAmount(num, unit) });
}

export function formatSeedRemainingCompact(
  amount: number | string,
  unit: Schemas["SeedStockUnit"],
  uncertain = false,
  status?: Schemas["SeedStockStatus"] | null,
): string {
  const r = i18n.m.production.seedStock.remaining;
  if (status === "Discarded") {
    return r.compactDiscarded;
  }
  const num = Number(amount);
  if (uncertain) {
    return unit === "Packets" ? r.compactCheckPacket : r.compactCheckBalance;
  }
  if (!Number.isFinite(num) || num <= 0) {
    return r.compactFinished;
  }
  return i18n.t(r.left, { amount: formatSeedAmount(num, unit) });
}

export function seedStatusLabel(status: Schemas["SeedStockStatus"]): string {
  return i18n.m.production.seedStock.statuses[status];
}

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

/** Structured checking reasons with stable codes so UI code never compares translated text. */
export function needsCheckingEntries(
  item: SeedStockItem,
  todayIso: string,
): SeedCheckingReasonEntry[] {
  if (!isActiveSeedStock(item)) {
    return [];
  }

  const c = i18n.m.production.seedStock.checkingReasons;
  const reasons: SeedCheckingReasonEntry[] = [];
  if (!item.plantId) {
    reasons.push({ code: "no-plant", label: c.noPlant });
  }
  if (
    !item.ownSavedSeed &&
    item.passportRequirement === "Required" &&
    !item.hasValidPassport
  ) {
    reasons.push({ code: "needs-passport", label: c.needsPassport });
  }
  if (item.sowBy) {
    if (item.sowBy < todayIso) {
      reasons.push({ code: "past-sow-by", label: c.pastSowBy });
    } else if (item.sowBy <= addDays(todayIso, 30)) {
      reasons.push({ code: "sow-by-soon", label: c.sowBySoon });
    }
  }
  if (item.remainingUncertain) {
    reasons.push({ code: "uncertain-balance", label: c.uncertainBalance });
  }
  return reasons;
}

export function needsCheckingReasons(
  item: SeedStockItem,
  todayIso: string,
): string[] {
  return needsCheckingEntries(item, todayIso).map((entry) => entry.label);
}

export function needsChecking(item: SeedStockItem, todayIso: string): boolean {
  return needsCheckingEntries(item, todayIso).length > 0;
}

export function filterSeedStock(
  items: SeedStockItem[],
  options: {
    filter: SeedStockFilter;
    query: string;
    locationId: string;
    within?: Set<string>;
    todayIso: string;
  },
): SeedStockItem[] {
  const needle = options.query.trim().toLowerCase();

  return items.filter((item) => {
    if (options.filter === "in-stock" && !isActiveSeedStock(item)) {
      return false;
    }
    if (
      options.filter === "needs-checking" &&
      !needsChecking(item, options.todayIso)
    ) {
      return false;
    }
    if (options.filter === "finished" && isActiveSeedStock(item)) {
      return false;
    }
    if (
      options.locationId &&
      !(
        options.within?.has(item.locationId ?? "") ??
        item.locationId === options.locationId
      )
    ) {
      return false;
    }
    if (needle) {
      const hay = [
        item.plantName,
        item.botanicalName,
        item.description,
        item.supplierName,
        item.locationPath,
        item.locationName,
        item.sourceReference,
        item.notes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(needle)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Derives how much seed stock is consumed by a sowing choice.
 * Returns null for unmeasured sowings ("Part" of a packet or "Unknown"), which marks remaining as uncertain.
 */
function roundPositiveSeedUsed(value: number): number | null {
  const rounded = Math.round(value * 1000) / 1000;
  return rounded >= 0.001 ? rounded : null;
}

export function sowingUsedAmount(options: {
  unit: Schemas["SeedStockUnit"];
  sownAs: SownMeasure;
  packetShare: PacketShare;
  packetCount: number;
  quantity: number;
  aboutSeeds: number;
  grams: string;
  seedsPerPacket?: number | null;
}): number | null {
  const {
    unit,
    sownAs,
    packetShare,
    packetCount,
    quantity,
    aboutSeeds,
    grams,
    seedsPerPacket,
  } = options;

  if (sownAs === "Unknown") {
    return null;
  }

  if (unit === "Packets") {
    if (sownAs === "Packet") {
      if (packetShare === "Whole") return Math.max(1, packetCount);
      if (packetShare === "Half") return 0.5;
      return null;
    }
    if (seedsPerPacket && seedsPerPacket > 0) {
      const seeds =
        sownAs === "Counted" ? quantity : sownAs === "About" ? aboutSeeds : 0;
      if (seeds > 0) {
        return roundPositiveSeedUsed(seeds / seedsPerPacket);
      }
    }
    return null;
  }

  if (unit === "Seeds") {
    if (sownAs === "Counted" && quantity > 0) return quantity;
    if (sownAs === "About" && aboutSeeds > 0) return aboutSeeds;
    if (sownAs === "Packet" && seedsPerPacket && seedsPerPacket > 0) {
      if (packetShare === "Whole")
        return Math.max(1, packetCount) * seedsPerPacket;
      if (packetShare === "Half")
        return Math.max(1, Math.round(seedsPerPacket / 2));
    }
    return null;
  }

  if (unit === "Grams") {
    if (sownAs === "Grams") {
      const value = Number(grams);
      return Number.isFinite(value) && value > 0
        ? roundPositiveSeedUsed(value)
        : null;
    }
    return null;
  }

  return null;
}

export function seedStockPrefill(item: SeedStockItem): BatchPrefill {
  return {
    supplierId: item.supplierId ?? "",
    quantity: 1,
    description: item.plantName ?? item.description,
    source: "SeedLot",
    seedStockId: item.id,
    plantId: item.plantId ?? null,
    plantName: item.plantName ?? null,
    unit: item.unit,
    remainingAmount: Number(item.remainingAmount),
    remainingUncertain: item.remainingUncertain,
    seedsPerPacket:
      item.seedsPerPacket !== null && item.seedsPerPacket !== undefined
        ? Number(item.seedsPerPacket)
        : null,
    packetSays: item.packetSays ?? null,
    sourceReference: item.sourceReference ?? null,
    sowBy: item.sowBy ?? null,
    originCountry: item.originCountry,
    hasValidPassport: item.hasValidPassport,
    ownSavedSeed: item.ownSavedSeed,
  };
}

/** Plain sentence stating what the linked invoice currently records for packet quantity. */
export function linkedInvoiceQuantitySentence(
  quantity: number | string | null | undefined,
  invoiceRef?: string | null,
): string | null {
  if (quantity === null || quantity === undefined) {
    return null;
  }
  const num = Number(quantity);
  if (!Number.isFinite(num) || num <= 0) {
    return null;
  }
  const amount = formatSeedAmount(num, "Packets");
  const ref = invoiceRef?.trim();
  const m = i18n.m.production.seedStock;
  return ref
    ? i18n.t(m.linkedInvoiceSaysWithRef, { ref, amount })
    : i18n.t(m.linkedInvoiceSaysBare, { amount });
}

/** Whether an owner editing this seed stock item can sync its packet quantity back to the linked invoice. */
export function canSyncLinkedInvoiceQuantity(
  isOwner: boolean,
  item: SeedStockItem,
  unit: Schemas["SeedStockUnit"],
  canEditInitial: boolean,
): boolean {
  return (
    isOwner &&
    canEditInitial &&
    unit === "Packets" &&
    Boolean(item.purchaseLineId) &&
    !item.financialVoided
  );
}

/** Parses a plain positive decimal string, rejecting hex, scientific notation, and negative or zero values. */
export function parsePositiveDecimal(raw: string): number | null {
  const trimmed = String(raw ?? "").trim();
  if (!/^\d+(?:\.\d+)?$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/** True when a decimal text input represents a whole positive packet count suitable for a purchase line. */
export function isWholePacketCount(raw: string): boolean {
  const value = parsePositiveDecimal(raw);
  return (
    value !== null &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 1_000_000
  );
}

/** Localised error message for failed PUT /api/seed-stock/{id} responses. */
export function seedStockUpdateProblem(
  status: number,
  error: unknown,
  item: SeedStockItem,
): string {
  const p = i18n.m.production.seedStock.updateProblems;
  if (status === 403) {
    return p.ownerOnly;
  }

  if (status === 409) {
    const record =
      error && typeof error === "object"
        ? (error as { problem?: unknown; message?: unknown })
        : null;
    const code = typeof record?.problem === "string" ? record.problem : "";
    const serverMessage =
      typeof record?.message === "string" && record.message.trim()
        ? record.message.trim()
        : null;

    switch (code) {
      case "BelowUsedAmount":
        return i18n.t(p.belowUsedAmount, {
          used: formatSeedAmount(item.usedAmount, item.unit),
        });
      case "LotClosed":
        return p.lotClosed;
      case "BalanceConfirmed":
        return p.balanceConfirmed;
      case "PurchaseSyncRequiresPackets":
        return serverMessage ?? p.purchaseSyncRequiresPackets;
      case "PurchaseQuantityMustBeWhole":
        return serverMessage ?? p.purchaseQuantityMustBeWhole;
      case "NotLinkedToActivePurchase":
        return serverMessage ?? p.notLinkedToActivePurchase;
      case "LinkedToPurchase":
        return serverMessage ?? p.linkedToPurchase;
      case "OwnSavedSeed":
        return serverMessage ?? p.ownSavedSeed;
      case "SeedProvenanceCycle":
        return serverMessage ?? p.provenanceCycle;
      default:
        return serverMessage ?? p.unitLocked;
    }
  }

  return p.generic;
}
