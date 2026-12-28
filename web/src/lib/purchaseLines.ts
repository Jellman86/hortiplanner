import { i18n } from "./i18n";
import type { Schemas } from "./types";

export type PurchaseLineKind = Schemas["PurchaseLineKind"];

/** What a purchase line can be, in the order the buttons show them. */
export const purchaseLineKinds: readonly PurchaseLineKind[] = [
  "Seed",
  "Plants",
  "Sundries",
];

export function purchaseLineKindLabel(kind: PurchaseLineKind): string {
  return i18n.m.production.purchaseLineKinds[kind];
}

/** Seed and plants can start batches; sundries such as compost never do. */
export const startsBatches = (kind: PurchaseLineKind) => kind !== "Sundries";

/** A batch from seed is a seed lot sown here; one from plants is bought in. */
export const batchSourceFor = (
  kind: PurchaseLineKind,
): Schemas["BatchSource"] => (kind === "Seed" ? "SeedLot" : "BoughtIn");
