import { i18n } from "./i18n";

/**
 * Plain-English message for a failed attempt to change a saved purchase.
 * Matches the reasons returned by POST /api/purchases/{id}/correct.
 */
export function correctionProblem(
  status: number,
  reason?: string,
  message?: string | null,
): string {
  if (status === 404) {
    return i18n.m.buying.purchaseCorrection.thisSupplierInvoiceHasBeenChanged;
  }

  if (status === 409) {
    switch (reason) {
      case "LineInUse":
        return (
          message || i18n.m.buying.purchaseCorrection.keepSuppliesThatAreInUse
        );
      case "BatchLineRemoved":
        return i18n.m.buying.purchaseCorrection.aBatchHasJustBeenStarted;
      case "BatchLineNotPlants":
        return i18n.m.buying.purchaseCorrection.aBatchHasJustBeenStarted2;
      case "BatchLocksHeader":
        return i18n.m.buying.purchaseCorrection.aBatchHasJustBeenStarted3;
      case "SeedStockLineRemoved":
        return i18n.m.buying.purchaseCorrection.seedFromAnItemYouRemoved;
      case "SeedStockLineNotSeed":
        return i18n.m.buying.purchaseCorrection.seedFromAnItemYouChanged;
      case "SeedStockLocksHeader":
        return i18n.m.buying.purchaseCorrection.seedFromThisSupplierInvoiceHas;
      case "SeedStockBelowUsed":
        return (
          message?.trim() ||
          i18n.m.buying.purchaseCorrection.seedFromAnItemOnThis
        );
      case "IdInUse":
        return i18n.m.buying.purchaseCorrection.theseChangesSeemToHaveBeen;
      default:
        return i18n.m.buying.purchaseCorrection
          .thisSupplierInvoiceCouldntBeChanged;
    }
  }

  return i18n.m.buying.purchases.pleaseCheckTheSupplierDateAnd;
}
