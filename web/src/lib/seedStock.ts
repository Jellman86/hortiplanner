import type { Schemas } from "./types";
import type { BatchPrefill } from "./work";
import type { PacketShare, SownMeasure } from "./sowing";

export type SeedStockItem = Schemas["SeedStockResponse"];
export type SeedStockDetail = Schemas["SeedStockDetailResponse"];
export type SeedStockFilter = "in-stock" | "needs-checking" | "finished";

export function isActiveSeedStock(item: SeedStockItem): boolean {
  return item.status === "Held" || item.status === "PartlySown";
}

export function seedUnitLabel(
  unit: Schemas["SeedStockUnit"],
  amount: number,
): string {
  switch (unit) {
    case "Packets":
      return amount === 1 ? "packet" : "packets";
    case "Seeds":
      return amount === 1 ? "seed" : "seeds";
    case "Grams":
      return "g";
    default:
      return amount === 1 ? "packet" : "packets";
  }
}

export function formatNumber(value: number | string): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  return Number.isInteger(num)
    ? String(num)
    : num.toFixed(3).replace(/\.?0+$/, "");
}

export function formatSeedAmount(
  amount: number | string,
  unit: Schemas["SeedStockUnit"],
  uncertain = false,
): string {
  const num = Number(amount);
  const base = `${formatNumber(num)} ${seedUnitLabel(unit, num)}`;
  return uncertain ? `${base} (check packet)` : base;
}

export function formatSeedRemaining(
  amount: number | string,
  unit: Schemas["SeedStockUnit"],
  uncertain = false,
): string {
  const num = Number(amount);
  if (uncertain) {
    return unit === "Packets"
      ? `Check packet (up to ${formatSeedAmount(num, unit)})`
      : `Check balance (up to ${formatSeedAmount(num, unit)})`;
  }
  if (!Number.isFinite(num) || num <= 0) {
    return "None left";
  }
  return `${formatSeedAmount(num, unit)} left`;
}

export function formatSeedRemainingCompact(
  amount: number | string,
  unit: Schemas["SeedStockUnit"],
  uncertain = false,
  status?: Schemas["SeedStockStatus"] | null,
): string {
  if (status === "Discarded") {
    return "Discarded";
  }
  const num = Number(amount);
  if (uncertain) {
    return unit === "Packets" ? "Check packet" : "Check balance";
  }
  if (!Number.isFinite(num) || num <= 0) {
    return "Finished";
  }
  return `${formatSeedAmount(num, unit)} left`;
}

export function seedStatusLabel(status: Schemas["SeedStockStatus"]): string {
  switch (status) {
    case "Held":
      return "In stock";
    case "PartlySown":
      return "Partly sown";
    case "UsedUp":
      return "Finished";
    case "Discarded":
      return "Discarded";
  }
}

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

export function needsCheckingReasons(
  item: SeedStockItem,
  todayIso: string,
): string[] {
  if (!isActiveSeedStock(item)) {
    return [];
  }

  const reasons: string[] = [];
  if (!item.plantId) {
    reasons.push("No plant linked");
  }
  if (item.passportRequirement === "Required" && !item.hasValidPassport) {
    reasons.push("Needs a passport");
  }
  if (item.sowBy) {
    if (item.sowBy < todayIso) {
      reasons.push("Past sow-by");
    } else if (item.sowBy <= addDays(todayIso, 30)) {
      reasons.push("Sow-by soon");
    }
  }
  if (item.remainingUncertain) {
    reasons.push("Check how much is left");
  }
  return reasons;
}

export function needsChecking(item: SeedStockItem, todayIso: string): boolean {
  return needsCheckingReasons(item, todayIso).length > 0;
}

export function filterSeedStock(
  items: SeedStockItem[],
  options: {
    filter: SeedStockFilter;
    query: string;
    locationId: string;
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
    if (options.locationId && item.locationId !== options.locationId) {
      return false;
    }
    if (needle) {
      const hay = [
        item.plantName,
        item.botanicalName,
        item.description,
        item.supplierName,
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
  };
}
