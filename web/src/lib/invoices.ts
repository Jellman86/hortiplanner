import type { Schemas } from "./types";
import { formatList, formatNumber, i18n } from "./i18n";

export interface DraftLine {
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  plantId: string | null;
  containerId: string | null;
  batchId: string | null;
  catalogueGross?: number | null;
  /** The pot size chosen with the plant, so the plant list shows the same choice again. */
  potSizeId?: string | null;
  /** The person said these plants don't come off a tray, which isn't the same as not having chosen yet. */
  noTray?: boolean;
}

/** A line as the server takes it, without what's only kept to write the form. */
export function lineToSend(line: DraftLine) {
  const { description, quantity, unitPrice, vatRate } = line;
  const { plantId, containerId, batchId } = line;
  return {
    description,
    quantity,
    unitPrice,
    vatRate,
    plantId,
    containerId,
    batchId,
  };
}

/** Which trays an invoice's plants come off, in a sentence, or nothing when no line is about a plant. */
export function comesOffTrays(
  lines: DraftLine[],
  labelOf: (containerId: string) => string | undefined,
): string {
  const m = i18n.m.buying.invoices;
  const fromTrays = lines.filter((line) => line.containerId && line.batchId);

  if (fromTrays.length === 0) {
    return lines.some((line) => line.plantId) ? m.noTrayCountChanges : "";
  }

  const count = fromTrays.reduce((sum, line) => sum + (line.quantity || 0), 0);
  const trays = [
    ...new Set(fromTrays.map((line) => labelOf(line.containerId!) ?? "")),
  ].filter(Boolean);
  return trays.length === 1
    ? i18n.plural(m.comeOffTray, count, { tray: trays[0] })
    : i18n.t(m.comeOffTrays, {
        count: formatNumber(count, i18n.locale),
        trays: formatList(trays, i18n.locale),
      });
}

/** The rates an invoice line can carry: the standard and reduced rates as set under Settings, and none. */
export function vatChoices(
  standard: number,
  reduced: number,
): { rate: number; label: string }[] {
  return [
    {
      rate: standard,
      label: i18n.t(i18n.m.buying.invoices.standard, { standard }),
    },
    {
      rate: reduced,
      label: i18n.t(i18n.m.buying.invoices.reduced, { reduced }),
    },
    { rate: 0, label: i18n.m.buying.invoices.standingWords.none },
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

/** Net and VAT for every rate present on the invoice, including 0%, highest rate first. */
export function rateBreakdown(
  lines: DraftLine[],
): { rate: number; net: number; vat: number }[] {
  const netOf = (some: DraftLine[]) =>
    some.reduce(
      (sum, line) => sum + (line.quantity || 0) * pence(line.unitPrice),
      0,
    );
  const rates = [...new Set(lines.map((line) => line.vatRate))].sort(
    (a, b) => b - a,
  );
  return rates.map((rate) => {
    const rateNet = netOf(lines.filter((line) => line.vatRate === rate));
    const vatPence =
      rate > 0 ? divideHalfUp(rateNet * hundredths(rate), 10_000) : 0;
    return {
      rate,
      net: rateNet / 100,
      vat: vatPence / 100,
    };
  });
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
      ? i18n.m.buying.invoices.creditNote2
      : i18n.t(i18n.m.buying.invoices.creditNoteForInvoice, {
          cancels: invoiceNumber(cancels),
        });
  }

  if (invoice.credited) {
    return i18n.m.buying.invoices.standingWords.cancelled;
  }

  if (invoice.paidOn) {
    return i18n.m.buying.invoices.standingWords.paid;
  }

  return invoice.dueOn && invoice.dueOn < today
    ? i18n.m.buying.invoices.standingWords.overdue
    : i18n.m.buying.invoices.notPaid;
}

/** The shared status pill's look for an invoice: whether money is still to come in, and whether it's late. */
export function standingTone(
  invoice: InvoiceSummary,
  today: string,
): "ok" | "warning" | "problem" | "" {
  if (invoice.kind === "CreditNote" || invoice.credited) {
    return "";
  }

  if (invoice.paidOn) {
    return "ok";
  }

  return invoice.dueOn && invoice.dueOn < today ? "problem" : "warning";
}

export function invoiceNumber(number: number | string): string {
  return String(number).padStart(4, "0");
}

/**
 * What an invoice has to show that Nursery details doesn't have yet, as a sentence, or empty when it's all there. An
 * issued invoice can't be changed, so this is said before it's written.
 */
export function missingFromInvoices(
  nursery: Pick<Schemas["NurseryDetails"], "name" | "address" | "vatNumber">,
  vatRegistered: boolean,
): string {
  const copy = i18n.m.buying.invoices.missingDetails;
  const missing = [
    nursery.name?.trim() ? "" : copy.name,
    nursery.address?.trim() ? "" : copy.address,
    vatRegistered && !nursery.vatNumber?.trim() ? copy.vatNumber : "",
  ].filter((what) => what !== "");

  if (missing.length === 0) {
    return "";
  }

  return i18n.t(missing.length > 1 ? copy.several : copy.one, {
    details: formatList(missing, i18n.locale),
  });
}

/** Said once an invoice has been cancelled: the credit note that cancels it, and where its plants went. */
export function creditedSentence(
  creditNote: number | string,
  invoice: number | string,
): string {
  return i18n.t(i18n.m.buying.invoices.creditNoteCancelsInvoiceAnyPlants, {
    creditNote: invoiceNumber(creditNote),
    invoice: invoiceNumber(invoice),
  });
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
