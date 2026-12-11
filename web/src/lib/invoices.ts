import type { Schemas } from "./types";

export interface DraftLine {
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  plantId: string | null;
  containerId: string | null;
  batchId: string | null;
  catalogueGross?: number | null;
}

/** The rates an invoice line can carry: the standard and reduced rates as set under Settings, and none. */
export function vatChoices(
  standard: number,
  reduced: number,
): { rate: number; label: string }[] {
  return [
    { rate: standard, label: `Standard, ${standard}%` },
    { rate: reduced, label: `Reduced, ${reduced}%` },
    { rate: 0, label: "None, 0%" },
  ];
}

/**
 * The rate a line for a plant starts at: the plant's own VAT rate, at the rates set under Settings. Nothing is
 * charged while the nursery isn't registered.
 */
export function plantRate(
  band: Schemas["VatBand"],
  standard: number,
  reduced: number,
  registered: boolean,
): number {
  if (!registered || band === "Zero") {
    return 0;
  }

  return band === "Reduced" ? reduced : standard;
}

// Money is added up in whole pence, and a half penny always rounds up, as it does on the printed invoice. Pounds
// held as fractions can land just under a half penny and come out a penny short.
const pence = (pounds: number) => Math.round((pounds || 0) * 100);
const hundredths = (rate: number) => Math.round(rate * 100);
const divideHalfUp = (amount: number, by: number) =>
  Math.floor((2 * amount + by) / (2 * by));

/** The same sums the invoice shows: VAT is worked out for each rate, then rounded. */
export function totals(lines: DraftLine[]): {
  net: number;
  vat: { rate: number; vat: number }[];
  total: number;
} {
  const netOf = (some: DraftLine[]) =>
    some.reduce(
      (sum, line) => sum + (line.quantity || 0) * pence(line.unitPrice),
      0,
    );
  const net = netOf(lines);
  const rates = [...new Set(lines.map((line) => line.vatRate))]
    .filter((rate) => rate > 0)
    .sort((a, b) => b - a);
  const vat = rates.map((rate) => ({
    rate,
    pence: divideHalfUp(
      netOf(lines.filter((line) => line.vatRate === rate)) * hundredths(rate),
      10_000,
    ),
  }));

  return {
    net: net / 100,
    vat: vat.map((item) => ({ rate: item.rate, vat: item.pence / 100 })),
    total: (net + vat.reduce((sum, item) => sum + item.pence, 0)) / 100,
  };
}

export type InvoiceSummary = Schemas["InvoiceSummary"];

/** Where an invoice stands, in a word or two, or which invoice a credit note cancels. */
export function standing(
  invoice: InvoiceSummary,
  today: string,
  cancels?: number | string,
): string {
  if (invoice.kind === "CreditNote") {
    return cancels == null
      ? "Credit note"
      : `Credit note for invoice ${invoiceNumber(cancels)}`;
  }

  if (invoice.credited) {
    return "Cancelled";
  }

  if (invoice.paidOn) {
    return "Paid";
  }

  return invoice.dueOn && invoice.dueOn < today ? "Overdue" : "Owed";
}

export function invoiceNumber(number: number | string): string {
  return String(number).padStart(4, "0");
}

/**
 * What an invoice has to show that Nursery details doesn't have yet, as a sentence, or empty when it's all there. An
 * issued invoice can't be changed, so this is said before it's written.
 */
export function missingFromInvoices(
  nursery: {
    nurseryName?: string | null;
    address?: string | null;
    vatNumber?: string | null;
  },
  vatRegistered: boolean,
): string {
  const missing = [
    nursery.nurseryName?.trim() ? "" : "name",
    nursery.address?.trim() ? "" : "address",
    vatRegistered && !nursery.vatNumber?.trim() ? "VAT number" : "",
  ].filter((what) => what !== "");

  if (missing.length === 0) {
    return "";
  }

  const several = missing.length > 1;
  return `The nursery's ${new Intl.ListFormat("en-GB").format(missing)} ${several ? "aren't" : "isn't"} filled in yet. An invoice has to show ${several ? "them" : "it"}, and an issued invoice can't be changed, so please add ${several ? "them" : "it"} first.`;
}

/** Said once an invoice has been cancelled: the credit note that cancels it, and where its plants went. */
export function creditedSentence(
  creditNote: number | string,
  invoice: number | string,
): string {
  return `Credit note ${invoiceNumber(creditNote)} cancels invoice ${invoiceNumber(invoice)}. Any plants it took from trays have been put back.`;
}

/** Catalogue prices include VAT; invoice prices are net when registered. */
export function catalogueNet(
  gross: number,
  rate: number,
  registered: boolean,
): number {
  return (
    (registered
      ? divideHalfUp(pence(gross) * 10_000, 10_000 + hundredths(rate))
      : pence(gross)) / 100
  );
}

export function changeRate(
  line: DraftLine,
  rate: number,
  registered: boolean,
): DraftLine {
  return {
    ...line,
    vatRate: rate,
    unitPrice:
      line.catalogueGross == null
        ? line.unitPrice
        : catalogueNet(line.catalogueGross, rate, registered),
  };
}
