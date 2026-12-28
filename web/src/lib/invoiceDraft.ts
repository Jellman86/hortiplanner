// What a read invoice fills into the purchase form, and the sentences that tell the person what was read and what
// to check. Everything filled in can still be changed, added to or removed before saving.

import type { Schemas } from "./types";
import { money } from "./work";
import { i18n } from "./i18n";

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
      unsureReason: line.unsure
        ? (line.unsureReason ?? i18n.m.buying.invoiceDraft.unsure)
        : null,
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
      return i18n.t(i18n.m.buying.invoiceDraft.theItemsAddUpToBefore, {
        found,
        printed,
      });
    case "VatDoesntMatch":
      return i18n.t(i18n.m.buying.invoiceDraft.theVatOnTheItemsComes, {
        found,
        printed,
      });
    case "TotalDoesntMatch":
      return i18n.t(i18n.m.buying.invoiceDraft.theItemsComeToWithVat, {
        found,
        printed,
      });
    case "DiscountSpread":
      return i18n.t(i18n.m.buying.invoiceDraft.aDiscountOfOnTheInvoice, {
        found,
      });
    case "DiscountNotSpread":
      return i18n.t(i18n.m.buying.invoiceDraft.theInvoiceShowsADiscountOf, {
        found,
      });
    case "DiscountsDontAddUp":
      return i18n.t(i18n.m.buying.invoiceDraft.theDiscountsOnTheItemsAdd, {
        found,
        printed,
      });
    case "NoTableFound":
      return i18n.m.buying.invoiceDraft.theTableOfItemsCouldntBe;
    case "ScannedPagesNotRead": {
      const pages = Math.max(1, Math.round(asNumber(warning.found) ?? 1));
      return i18n.plural(
        i18n.m.buying.invoiceDraft.scannedPagesOfThisInvoiceCouldnt,
        pages,
      );
    }
    case "AiTextClipped":
      return i18n.m.buying.invoiceDraft.onlyTheFirstPartOfThis;
    default:
      return i18n.m.buying.invoiceDraft.somethingOnTheInvoiceDidntAdd;
  }
}

/** What to check on an item that was in doubt. */
export function unsureSentence(reason: string | null): string {
  switch (reason) {
    case "DoesntAddUp":
      return i18n.m.buying.invoiceDraft.theQuantityAndPriceOnThe;
    case "NoAmount":
      return i18n.m.buying.invoiceDraft.theCostOfThisItemCouldnt;
    case "VatUnclear":
      return i18n.m.buying.invoiceDraft.theVatForThisItemCouldnt;
    default:
      return i18n.m.buying.invoiceDraft.pleaseCheckThisItemAgainstThe;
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
  /** The line in `toCheck` about a supplier who isn't in the list yet, so it can go once they've been added. */
  unknownSupplier?: string;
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

  return i18n.plural(i18n.m.buying.invoiceDraft.itemsNeedChecking, count);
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

/** Whether the form comes to the invoice's own total and VAT, or null when the invoice had no printed total. */
export function invoiceTotalsMatch(
  printed: Schemas["InvoiceTotals"] | null | undefined,
  formTotal: number,
  formVat?: number,
): boolean | null {
  const total = asNumber(printed?.total);
  const vat = asNumber(printed?.vat);

  if (total === null) {
    return null;
  }

  const samePence = (a: number, b: number) =>
    Math.round(a * 100) === Math.round(b * 100);
  return (
    samePence(formTotal, total) &&
    (vat === null || formVat === undefined || samePence(formVat, vat))
  );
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

  if (invoiceTotalsMatch(printed, formTotal, formVat)) {
    return i18n.m.buying.invoiceDraft.thisMatchesTheInvoicesTotal;
  }

  return vat !== null
    ? i18n.t(i18n.m.buying.invoiceDraft.theInvoicesTotalIsWithOf, {
        total: money(total),
        vat: money(vat),
      })
    : i18n.t(i18n.m.buying.invoiceDraft.theInvoicesTotalIs, {
        total: money(total),
      });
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
      summary: i18n.m.buying.invoiceDraft.noItemsCouldBeFoundIn,
      toCheck: [],
      details: [],
      hasItems: false,
    };
  }

  const summary = i18n.plural(
    i18n.m.buying.invoiceDraft.itemsHaveBeenFilledInFrom,
    count,
  );
  const toCheck: string[] = [];
  const details: string[] = [];
  let unknownSupplier: string | undefined;
  const bandsRead = draft.lines.some((line) => line.vatBand !== null);

  if (rates.known) {
    if (bandsRead) {
      details.push(
        i18n.plural(i18n.m.buying.invoiceDraft.eachItemsVatRateIsThe, count),
      );
    } else {
      toCheck.push(
        i18n.plural(i18n.m.buying.invoiceDraft.eachItemsVatIsAtThe, count),
      );
    }
  }

  const sundries = draft.lines.filter(
    (line) => line.kind === "Sundries",
  ).length;

  if (sundries === 1) {
    details.push(i18n.m.buying.invoiceDraft.n1ItemIsMarkedAsSundries);
  } else if (sundries > 1) {
    details.push(
      i18n.t(i18n.m.buying.invoiceDraft.itemsAreMarkedAsSundriesRather, {
        sundries,
      }),
    );
  }

  if (supplierChosen) {
    details.push(
      i18n.t(i18n.m.buying.invoiceDraft.theSupplierIsSetToFrom, {
        supplierChosen,
      }),
    );
  } else if (draft.supplierName) {
    unknownSupplier = i18n.t(
      i18n.m.buying.invoiceDraft.theInvoiceLooksAsIfIts,
      { supplierName: draft.supplierName },
    );
    toCheck.push(unknownSupplier);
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
    ...(unknownSupplier ? { unknownSupplier } : {}),
  };
}
