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
  kind: Schemas["PurchaseLineKind"];
  unsureReason: string | null;
  kindSuggested?: boolean;
  seedDetails?: Schemas["DraftSeedDetails"] | null;
  seedStockDescription?: string;
  plantId?: string;
  plantMatches?: readonly Schemas["MatchedPlant"][];
  suggestedCommonName?: string | null;
  suggestedVariety?: string | null;
  suggestedCategory?: string | null;
  suggestedVatBand?: Schemas["VatBand"] | null;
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
      vat: vat !== null ? vat.toFixed(2) : "",
      vatTyped: !rates.known || vat !== null,
      kind: line.kind,
      unsureReason: line.unsure ? (line.unsureReason ?? "Unsure") : null,
      kindSuggested: line.kindSuggested ?? false,
      seedDetails: line.seedDetails ?? null,
      seedStockDescription: line.seedDetails?.displayName ?? "",
      plantId: line.suggestedPlantId ?? "",
      plantMatches: line.plantMatches ?? [],
      suggestedCommonName: line.suggestedCommonName ?? null,
      suggestedVariety: line.suggestedVariety ?? null,
      suggestedCategory: line.suggestedCategory ?? null,
      suggestedVatBand: line.suggestedVatBand ?? null,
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
    case "ScannedPagesNotRead": {
      const pages = Math.max(1, Math.round(asNumber(warning.found) ?? 1));
      return pages === 1
        ? "1 scanned page of this invoice couldn't be read just now, so its items aren't here. Please add them from the invoice."
        : `${pages} scanned pages of this invoice couldn't be read just now, so their items aren't here. Please add them from the invoice.`;
    }
    case "AiTextClipped":
      return "Only the first part of this very long PDF was sent to the AI model, so please check the end of the invoice for any missing items.";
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

export type ReadNoticeTone = "done" | "caution" | "problem" | "plain";

/** Structured notice shown after reading an invoice, grouped into what needs checking and routine details. */
export interface ReadNotice {
  tone: ReadNoticeTone;
  summary: string;
  toCheck: string[];
  details: string[];
  hasItems: boolean;
}

/**
 * The notice's live tone as flagged items are checked off: a caution notice turns blue only once items were
 * filled in, nothing else is left to check, and no item is still in doubt.
 */
export function liveOutcomeTone(
  outcome: ReadNotice | null,
  unsureCount: number,
): ReadNoticeTone | null {
  if (!outcome) {
    return null;
  }

  if (outcome.tone !== "caution") {
    return outcome.tone;
  }

  return outcome.hasItems && outcome.toCheck.length === 0 && unsureCount === 0
    ? "done"
    : "caution";
}

export type UnsureField = "description" | "net" | "vatRate" | "vat";

/** Which box on a flagged item is in doubt, so jumping to it focuses that box and editing it clears the flag. */
export function unsureField(
  reason: string | null,
  ratesKnown = true,
): UnsureField | null {
  if (!reason) {
    return null;
  }

  switch (reason) {
    case "NoAmount":
    case "DoesntAddUp":
      return "net";
    case "VatUnclear":
      return ratesKnown ? "vatRate" : "vat";
    default:
      return "description";
  }
}

/** Live count of items still flagged for checking, or null when none remain. */
export function unsureCountSentence(count: number): string | null {
  if (count <= 0) {
    return null;
  }

  return count === 1
    ? "1 item needs checking."
    : `${count} items need checking.`;
}

/** The next flagged item after `afterIndex`, wrapping back to the first, or null when none are flagged. */
export function nextUnsureIndex(
  items: readonly { unsureReason: string | null }[],
  afterIndex: number | null,
): number | null {
  if (items.length === 0) {
    return null;
  }

  const start =
    afterIndex !== null && afterIndex >= 0 && afterIndex < items.length
      ? (afterIndex + 1) % items.length
      : 0;

  for (let offset = 0; offset < items.length; offset += 1) {
    const index = (start + offset) % items.length;

    if (items[index].unsureReason !== null) {
      return index;
    }
  }

  return null;
}

/**
 * Compares the form's total against the invoice's printed total, returning one sentence for the totals card,
 * or null when the invoice had no printed total.
 */
export function invoiceTotalsSentence(
  printed: Schemas["InvoiceTotals"] | null | undefined,
  formTotal: number,
  formVat?: number,
): string | null {
  if (!printed) {
    return null;
  }

  const total = asNumber(printed.total);
  const vat = asNumber(printed.vat);

  if (total === null) {
    return null;
  }

  const samePence = (a: number, b: number) =>
    Math.round(a * 100) === Math.round(b * 100);
  const matches =
    samePence(formTotal, total) &&
    (vat === null || formVat === undefined || samePence(formVat, vat));

  if (matches) {
    return "This matches the invoice's total.";
  }

  return vat !== null
    ? `The invoice's total is ${money(total)}, with ${money(vat)} of VAT.`
    : `The invoice's total is ${money(total)}.`;
}

/**
 * Structured note shown after reading an invoice: a summary, anything to check straight away, and routine
 * details folded away. `supplierChosen` is the supplier's name when one from the list was chosen for the person.
 */
export function readNotes(
  draft: Draft,
  rates: Rates,
  supplierChosen: string | null,
): ReadNotice {
  const count = draft.lines.length;

  if (count === 0) {
    return {
      tone: "caution",
      summary:
        "No items could be found in that invoice, so please type them in yourself.",
      toCheck: [],
      details: [],
      hasItems: false,
    };
  }

  const summary =
    count === 1
      ? "1 item has been filled in from the invoice. Please check it against the invoice before you save. You can change, add or remove anything."
      : `${count} items have been filled in from the invoice. Please check them against the invoice before you save. You can change, add or remove anything.`;
  const toCheck: string[] = [];
  const details: string[] = [];
  const bandsRead = draft.lines.some((line) => line.vatBand !== null);

  if (rates.known) {
    if (bandsRead) {
      details.push(
        count === 1
          ? "Its VAT rate is the one that matches the VAT on the invoice."
          : "Each item's VAT rate is the one that matches the VAT on the invoice.",
      );
    } else {
      toCheck.push(
        count === 1
          ? "Its VAT is at the standard rate, so please change the rate if the invoice shows a different one."
          : "Each item's VAT is at the standard rate, so please change the rate on any item where the invoice shows a different one.",
      );
    }
  }

  const sundries = draft.lines.filter(
    (line) => line.kind === "Sundries",
  ).length;

  if (sundries === 1) {
    details.push(
      "1 item is marked as sundries rather than seed or plants, so it won't start a batch.",
    );
  } else if (sundries > 1) {
    details.push(
      `${sundries} items are marked as sundries rather than seed or plants, so they won't start batches.`,
    );
  }

  if (supplierChosen) {
    details.push(
      `The supplier is set to ${supplierChosen}, from the name on the invoice.`,
    );
  } else if (draft.supplierName) {
    toCheck.push(
      `The invoice looks as if it's from ${draft.supplierName}, but that doesn't match one supplier in your list, so please choose the supplier yourself.`,
    );
  }

  for (const warning of draft.warnings) {
    const sentence = warningSentence(warning);

    if (warning.code === "DiscountSpread") {
      details.push(sentence);
    } else {
      toCheck.push(sentence);
    }
  }

  const hasUnsure = draft.lines.some((line) => line.unsure);

  return {
    tone: toCheck.length > 0 || hasUnsure ? "caution" : "done",
    summary,
    toCheck,
    details,
    hasItems: true,
  };
}
