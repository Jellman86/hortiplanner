import type { Schemas } from "./types";

export type BatchPurpose = Schemas["BatchPurpose"];
export type ContainerKind = Schemas["ContainerKind"];
export type ParentBatchOption = Schemas["SeedParentBatchOption"];

export const batchPurposeOptions: {
  value: BatchPurpose;
  label: string;
  shortLabel: string;
  hint: string;
}[] = [
  {
    value: "ForSale",
    label: "For sale",
    shortLabel: "For sale",
    hint: "Nursery stock grown to sell directly or on trade invoices.",
  },
  {
    value: "DisplayOrSeedSaving",
    label: "Display or seed saving",
    shortLabel: "Display or seed saving",
    hint: "Kept on the nursery for display beds or saving seed. Stays in crop health checks, never marked ready or sold.",
  },
  {
    value: "PersonalUse",
    label: "Personal use",
    shortLabel: "Personal use",
    hint: "Private garden or family produce. Kept out of sales, costs and commercial compliance lists.",
  },
];

export function batchPurposeLabel(
  purpose: BatchPurpose | null | undefined,
): string {
  switch (purpose) {
    case "DisplayOrSeedSaving":
      return "Display or seed saving";
    case "PersonalUse":
      return "Personal use";
    default:
      return "For sale";
  }
}

/**
 * Compact badge wording shown for non-sale stock.
 * Normal commercial batches ("ForSale") return null to keep screens uncluttered.
 */
export function batchPurposeBadge(
  purpose: BatchPurpose | null | undefined,
): string | null {
  switch (purpose) {
    case "DisplayOrSeedSaving":
      return "Display or seed saving";
    case "PersonalUse":
      return "Personal use";
    default:
      return null;
  }
}

export function isBatchForSale(
  purpose: BatchPurpose | null | undefined,
): boolean {
  return !purpose || purpose === "ForSale";
}

export const containerKindOptions: { value: ContainerKind; label: string }[] = [
  { value: "Tray", label: "Tray" },
  { value: "PotGroup", label: "Group of pots" },
  { value: "BenchLot", label: "Bench lot" },
  { value: "GardenBed", label: "Garden bed" },
];

export function containerKindLabel(
  kind: ContainerKind | null | undefined,
): string {
  switch (kind) {
    case "PotGroup":
      return "Group of pots";
    case "BenchLot":
      return "Bench lot";
    case "GardenBed":
      return "Garden bed";
    default:
      return "Tray";
  }
}

export function containerKindPlural(
  kind: ContainerKind | null | undefined,
): string {
  switch (kind) {
    case "PotGroup":
      return "groups of pots";
    case "BenchLot":
      return "bench lots";
    case "GardenBed":
      return "garden beds";
    default:
      return "trays";
  }
}

/**
 * Sorts parent batch choices for own-saved seed so matching-plant display or seed-saving batches come first,
 * followed by matching-plant batches, then other display or seed-saving batches, then newest.
 */
export function sortParentBatchOptions(
  options: readonly ParentBatchOption[],
  plantId?: string | null,
): ParentBatchOption[] {
  const rank = (option: ParentBatchOption): number => {
    const samePlant = Boolean(plantId) && option.plantId === plantId;
    const isSeedSaving = option.purpose === "DisplayOrSeedSaving";
    if (samePlant && isSeedSaving) return 0;
    if (samePlant) return 1;
    if (isSeedSaving) return 2;
    return 3;
  };

  return [...options].sort((a, b) => {
    const diff = rank(a) - rank(b);
    if (diff !== 0) return diff;
    return (
      b.createdAt.localeCompare(a.createdAt) ||
      b.traceabilityCode.localeCompare(a.traceabilityCode)
    );
  });
}

export function parentBatchOptionLabel(option: ParentBatchOption): string {
  const badge = batchPurposeBadge(option.purpose);
  return badge
    ? `${option.traceabilityCode}, ${option.plantName} (${badge})`
    : `${option.traceabilityCode}, ${option.plantName}`;
}
