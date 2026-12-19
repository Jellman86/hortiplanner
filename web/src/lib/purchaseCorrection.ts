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
    return "This purchase has been changed or voided since you opened it, so your changes weren't saved. Please find it in the list and choose Change again if it still needs correcting.";
  }

  if (status === 409) {
    switch (reason) {
      case "LineInUse":
        return message || "Keep supplies that are in use on this purchase.";
      case "BatchLineRemoved":
        return "A batch has just been started from an item you removed, so your changes weren't saved. Please choose Cancel, then Change again to see which items have batches.";
      case "BatchLineNotPlants":
        return "A batch has just been started from an item you changed to sundries, so your changes weren't saved. Please set that item back to seed or plants and save again.";
      case "BatchLocksHeader":
        return "A batch has just been started from this purchase, so its supplier and date can't be changed. Please put them back as they were and save again.";
      case "SeedStockLineRemoved":
        return "Seed from an item you removed has already been sown, so your changes weren't saved. Keep that item on the purchase and save again.";
      case "SeedStockLineNotSeed":
        return "Seed from an item you changed away from seed has already been sown, so your changes weren't saved. Set that item back to seed and save again.";
      case "SeedStockLocksHeader":
        return "Seed from this purchase has already been sown, so its supplier and date can't be changed. Please put them back as they were and save again.";
      case "SeedStockBelowUsed":
        return (
          message?.trim() ||
          "Seed from an item on this purchase has already been sown, so the quantity cannot be lower than the packets already used."
        );
      case "IdInUse":
        return "These changes seem to have been sent already with different details, so they weren't saved again. Please find the purchase in the list and choose Change again if it still needs correcting.";
      default:
        return "This purchase couldn't be changed just now, because something about it changed meanwhile. Please find it in the list and try again.";
    }
  }

  return "Please check the supplier, date and amounts.";
}
