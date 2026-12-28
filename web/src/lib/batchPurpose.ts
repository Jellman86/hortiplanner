import { i18n } from "./i18n";
import type { Schemas } from "./types";

export type BatchPurpose = Schemas["BatchPurpose"];
export type ContainerKind = Schemas["ContainerKind"];
export type ParentBatchOption = Schemas["SeedParentBatchOption"];

export const batchPurposeOptions: {
  value: BatchPurpose;
  readonly label: string;
  readonly shortLabel: string;
  readonly hint: string;
}[] = [
  {
    value: "ForSale",
    get label() {
      return i18n.m.tray.purpose.ForSale.label;
    },
    get shortLabel() {
      return i18n.m.tray.purpose.ForSale.shortLabel;
    },
    get hint() {
      return i18n.m.tray.purpose.ForSale.hint;
    },
  },
  {
    value: "DisplayOrSeedSaving",
    get label() {
      return i18n.m.tray.purpose.DisplayOrSeedSaving.label;
    },
    get shortLabel() {
      return i18n.m.tray.purpose.DisplayOrSeedSaving.shortLabel;
    },
    get hint() {
      return i18n.m.tray.purpose.DisplayOrSeedSaving.hint;
    },
  },
  {
    value: "PersonalUse",
    get label() {
      return i18n.m.tray.purpose.PersonalUse.label;
    },
    get shortLabel() {
      return i18n.m.tray.purpose.PersonalUse.shortLabel;
    },
    get hint() {
      return i18n.m.tray.purpose.PersonalUse.hint;
    },
  },
];

export function batchPurposeLabel(
  purpose: BatchPurpose | null | undefined,
): string {
  switch (purpose) {
    case "DisplayOrSeedSaving":
      return i18n.m.tray.purpose.DisplayOrSeedSaving.label;
    case "PersonalUse":
      return i18n.m.tray.purpose.PersonalUse.label;
    default:
      return i18n.m.tray.purpose.ForSale.label;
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
      return i18n.m.tray.purpose.DisplayOrSeedSaving.shortLabel;
    case "PersonalUse":
      return i18n.m.tray.purpose.PersonalUse.shortLabel;
    default:
      return null;
  }
}

export function isBatchForSale(
  purpose: BatchPurpose | null | undefined,
): boolean {
  return !purpose || purpose === "ForSale";
}

export const containerKindOptions: {
  value: ContainerKind;
  readonly label: string;
}[] = [
  {
    value: "Tray",
    get label() {
      return i18n.m.tray.containerKinds.Tray;
    },
  },
  {
    value: "PotGroup",
    get label() {
      return i18n.m.tray.containerKinds.PotGroup;
    },
  },
  {
    value: "BenchLot",
    get label() {
      return i18n.m.tray.containerKinds.BenchLot;
    },
  },
  {
    value: "GardenBed",
    get label() {
      return i18n.m.tray.containerKinds.GardenBed;
    },
  },
];

export function containerKindLabel(
  kind: ContainerKind | null | undefined,
): string {
  switch (kind) {
    case "PotGroup":
      return i18n.m.tray.containerKinds.PotGroup;
    case "BenchLot":
      return i18n.m.tray.containerKinds.BenchLot;
    case "GardenBed":
      return i18n.m.tray.containerKinds.GardenBed;
    default:
      return i18n.m.tray.containerKinds.Tray;
  }
}

export function containerKindPlural(
  kind: ContainerKind | null | undefined,
): string {
  switch (kind) {
    case "PotGroup":
      return i18n.m.tray.containerKindsPlural.PotGroup;
    case "BenchLot":
      return i18n.m.tray.containerKindsPlural.BenchLot;
    case "GardenBed":
      return i18n.m.tray.containerKindsPlural.GardenBed;
    default:
      return i18n.m.tray.containerKindsPlural.Tray;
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
