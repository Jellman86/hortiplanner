// What a read invoice fills into the purchase form, and the sentences that tell the person what was read and what
// to check. Everything filled in can still be changed, added to or removed before saving.

import type { Schemas } from "./types";
import { money } from "./work";

type Draft = Schemas["InvoiceDraft"];
type DraftLine = Schemas["DraftLine"];

/** One item for the form, from a line of the invoice. */
export interface DraftFormLine {
  description: string;
  quantity: string;
  net: string;
  vatRate: number;
  vat: string;
  vatTyped: boolean;
  isPlants: boolean;
  unsureReason: string | null;
}

export interface Rates {
  standard: number;
  reduced: number;
  /** False when the rates couldn't be fetched, so the VAT is typed in by hand. */
  known: boolean;
}

const asNumber = (value: number | string | null | undefined) =>
  value === null || value === undefined ? null : Number(value);

/** The rate for a band read from the invoice: the standard rate when the invoice doesn't show one. */
export function rateFor(band: string | null, rates: Rates): number {
  switch (band) {
    case "Reduced":
      return rates.reduced;
    case "Zero":
      return 0;
    default:
      return rates.standard;
  }
}

/**
 * The form's items from the invoice's lines. Where the invoice prints each line's VAT, or rounds it line by line, that
 * figure is kept as typed, so the form's VAT adds up to the invoice's own; otherwise it's worked out from the rate.
 */
export function draftFormLines(draft: Draft, rates: Rates): DraftFormLine[] {
  return draft.lines.map((line: DraftLine) => {
    const quantity = asNumber(line.quantity);
    const vat = asNumber(line.vat);
    const vatRate = rateFor(line.vatBand, rates);

    return {
      description: line.description,
      // A purchase counts whole items, so a quantity such as 2.5 kg is left for the person to decide.
      quantity:
        quantity !== null && Number.isInteger(quantity) ? String(quantity) : "",
      net: Number(line.netCost).toFixed(2),
      vatRate,
      vat: rates.known && vat !== null ? vat.toFixed(2) : "",
      vatTyped: !rates.known || vat !== null,
      isPlants: line.isPlants,
      unsureReason: line.unsure ? (line.unsureReason ?? "Unsure") : null,
    };
  });
}

const pounds = (value: number | string | null | undefined) =>
  money(asNumber(value) ?? 0);

/** A whole sentence for something that didn't add up on the invoice, or was changed so that it does. */
export function warningSentence(warning: Schemas["InvoiceWarning"]): string {
  const found = pounds(warning.found);
  const printed = pounds(warning.printed);

  switch (warning.code) {
    case "LinesDontAddUp":
      return `The items add up to ${found} before VAT, but the invoice says ${printed}, so please check them.`;
    case "VatDoesntMatch":
      return `The VAT on the items comes to ${found}, but the invoice says ${printed}, so please check the VAT rate on each item.`;
    case "TotalDoesntMatch":
      return `The items come to ${found} with VAT, but the invoice's total is ${printed}, so please check them.`;
    case "DiscountSpread":
      return `A discount of ${found} on the invoice has been taken off the items in proportion.`;
    case "DiscountNotSpread":
      return `The invoice shows a discount of ${found}, which is more than the items cost, so it hasn't been taken off. Please check the costs.`;
    case "DiscountsDontAddUp":
      return `The discounts on the items add up to ${found}, but the invoice says ${printed}, so please check each item's cost.`;
    case "NoTableFound":
      return "The table of items couldn't be found on the invoice, so the items were picked out one line at a time. Please check them carefully.";
    default:
      return "Something on the invoice didn't add up, so please check the items carefully.";
  }
}

/** What to check on an item that was in doubt. */
export function unsureSentence(reason: string | null): string {
  switch (reason) {
    case "DoesntAddUp":
      return "The quantity and price on the invoice don't come to this cost, so please check it.";
    case "NoAmount":
      return "The cost of this item couldn't be read, so please type it in from the invoice.";
    case "VatUnclear":
      return "The VAT for this item couldn't be read clearly, so please check its VAT rate.";
    default:
      return "Please check this item against the invoice.";
  }
}

/**
 * The note shown after reading an invoice, a sentence or two at a time: what was filled in, the supplier, and anything
 * to check. `supplierChosen` is the supplier's name when one from the list was chosen for the person.
 */
export function readNotes(
  draft: Draft,
  rates: Rates,
  supplierChosen: string | null,
): string[] {
  const count = draft.lines.length;

  if (count === 0) {
    return [
      "No items could be found in that invoice, so please type them in yourself.",
    ];
  }

  const filled =
    count === 1
      ? "Filled in 1 item from the invoice. Please check it against the invoice. You can change, add or remove anything before saving."
      : `Filled in ${count} items from the invoice. Please check them against it. You can change, add or remove anything before saving.`;
  const notes = [filled];
  const bandsRead = draft.lines.some((line) => line.vatBand !== null);

  if (!rates.known) {
    notes.push(
      "The VAT rates couldn't be fetched, so please type in the VAT for each item.",
    );
  } else if (bandsRead) {
    notes.push(
      count === 1
        ? "Its VAT rate is the one that matches the VAT on the invoice."
        : "Each item's VAT rate is the one that matches the VAT on the invoice.",
    );
  } else {
    notes.push(
      count === 1
        ? "Its VAT is at the standard rate, so please change the rate if the invoice shows a different one."
        : "Each item's VAT is at the standard rate, so please change the rate on any item where the invoice shows a different one.",
    );
  }

  if (draft.lines.some((line) => !line.isPlants)) {
    notes.push(
      "The delivery charge has a line of its own, marked as compost, pots and other things rather than plants.",
    );
  }

  if (supplierChosen) {
    notes.push(
      `The supplier is set to ${supplierChosen}, from the name on the invoice.`,
    );
  } else if (draft.supplierName) {
    notes.push(
      `The invoice looks as if it's from ${draft.supplierName}, but that doesn't match one supplier in your list, so please choose the supplier yourself.`,
    );
  }

  return [...notes, ...draft.warnings.map(warningSentence)];
}
