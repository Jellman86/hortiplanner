import type { Schemas } from "./types";
import { i18n } from "./i18n";

export type Purchase = Schemas["PurchaseResponse"];
export type PurchaseLine = Schemas["LineResponse"];
export type PurchaseSortBy = "date" | "supplier" | "total";
export type SortDirection = "asc" | "desc";

export interface PurchaseViewOptions {
  query: string;
  unpaidOnly: boolean;
  seedOnly: boolean;
  sortBy: PurchaseSortBy;
  sortDir: SortDirection;
}

export function purchaseTotal(
  purchase: Pick<Purchase, "netTotal" | "vatTotal">,
): number {
  return Number(purchase.netTotal) + Number(purchase.vatTotal);
}

export function hasSeedItems(purchase: Pick<Purchase, "lines">): boolean {
  return purchase.lines.some((line) => line.kind === "Seed");
}

/**
 * Plain summary for the table and phone cards, e.g. "6 items · 6 seed" or "3 items · 2 plants, 1 sundry", ending
 * "· 1 not for the nursery" when some lines were bought for personal or family use.
 */
export function purchaseItemSummary(
  lines: ReadonlyArray<
    Pick<PurchaseLine, "kind"> & { notForNursery?: boolean }
  >,
): string {
  const count = lines.length;
  const totalWord = i18n.plural(i18n.m.buying.purchases.items2, count);
  if (count === 0) return totalWord;

  let seed = 0;
  let plants = 0;
  let sundries = 0;
  for (const line of lines) {
    if (line.kind === "Seed") seed += 1;
    else if (line.kind === "Sundries") sundries += 1;
    else plants += 1;
  }

  const kindCount =
    (seed > 0 ? 1 : 0) + (plants > 0 ? 1 : 0) + (sundries > 0 ? 1 : 0);
  const copy = i18n.m.buying.purchases.itemWords;
  const parts: string[] = [];
  if (kindCount === 1) {
    if (seed > 0) parts.push(copy.seed);
    if (plants > 0) parts.push(copy.plants);
    if (sundries > 0) parts.push(copy.sundries);
  } else {
    if (seed > 0) parts.push(i18n.plural(copy.seedLines, seed));
    if (plants > 0) {
      parts.push(i18n.plural(i18n.m.buying.purchases.plantLines, plants));
    }
    if (sundries > 0) {
      parts.push(i18n.plural(i18n.m.buying.purchases.sundries, sundries));
    }
  }

  const personal = lines.filter((line) => line.notForNursery).length;
  const personalWords =
    personal > 0
      ? i18n.t(i18n.m.buying.purchases.notForTheNursery2, { personal })
      : "";
  return `${totalWord} · ${parts.join(", ")}${personalWords}`;
}

/** What the lines marked as not for the nursery cost, with VAT. */
export function notForNurseryTotal(
  lines: ReadonlyArray<
    Pick<PurchaseLine, "netCost" | "vat"> & { notForNursery?: boolean }
  >,
): number {
  return lines
    .filter((line) => line.notForNursery)
    .reduce((sum, line) => sum + Number(line.netCost) + Number(line.vat), 0);
}

/** Whether an invoice was voided by hand, rather than replaced by a corrected copy when it was changed. */
export function voidedByHand(
  purchase: Pick<Purchase, "voided" | "corrected">,
): boolean {
  return purchase.voided && !purchase.corrected;
}

export function filterAndSortPurchases(
  purchases: ReadonlyArray<Purchase>,
  options: PurchaseViewOptions,
): Purchase[] {
  const needle = options.query.trim().toLowerCase();

  const filtered = purchases.filter((purchase) => {
    if (options.unpaidOnly && purchase.paidOn) return false;
    if (options.seedOnly && !hasSeedItems(purchase)) return false;
    if (!needle) return true;

    if (purchase.supplierName.toLowerCase().includes(needle)) return true;
    if (purchase.reference?.toLowerCase().includes(needle)) return true;
    return purchase.lines.some((line) =>
      line.description.toLowerCase().includes(needle),
    );
  });

  const factor = options.sortDir === "asc" ? 1 : -1;

  return [...filtered].sort((left, right) => {
    const comparison =
      options.sortBy === "supplier"
        ? left.supplierName.localeCompare(right.supplierName, "en-GB")
        : options.sortBy === "total"
          ? purchaseTotal(left) - purchaseTotal(right)
          : left.purchasedOn.localeCompare(right.purchasedOn);
    if (comparison !== 0) return comparison * factor;
    return right.purchasedOn.localeCompare(left.purchasedOn);
  });
}

/** One or two crisp initials for a supplier without an uploaded logo. */
export function supplierInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0 && word.toLowerCase() !== "the");
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export interface PurchaseReceiptItem {
  id: string;
  contentType: string | null;
}

/** Normalises the receipt list from either the newer `receipts` field or older `receiptIds`. */
export function purchaseReceipts(
  purchase: Pick<Purchase, "receiptIds" | "receipts">,
): PurchaseReceiptItem[] {
  if (purchase.receipts && purchase.receipts.length > 0) {
    return purchase.receipts.map((receipt) => ({
      id: receipt.id,
      contentType: receipt.contentType,
    }));
  }
  return purchase.receiptIds.map((id) => ({ id, contentType: null }));
}

export function isPdfReceipt(receipt: PurchaseReceiptItem): boolean {
  return receipt.contentType === "application/pdf";
}

export function isImageReceipt(receipt: PurchaseReceiptItem): boolean {
  return (receipt.contentType ?? "").startsWith("image/");
}
