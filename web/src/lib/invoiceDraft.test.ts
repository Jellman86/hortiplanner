import { describe, expect, it } from "vitest";
import type { Schemas } from "./types";
import {
  draftFormLines,
  rateFor,
  readNotes,
  unsureSentence,
  warningSentence,
} from "./invoiceDraft";
import { lineVat, purchaseTotals } from "./purchaseVat";

const rates = { standard: 20, reduced: 5, known: true };

const line = (
  overrides: Partial<Schemas["DraftLine"]> = {},
): Schemas["DraftLine"] => ({
  description: "Lavender 9cm",
  quantity: 24,
  netCost: 50.4,
  unitPrice: 2.1,
  vatBand: null,
  vat: null,
  isPlants: true,
  unsure: false,
  unsureReason: null,
  ...overrides,
});

const draft = (
  overrides: Partial<Schemas["InvoiceDraft"]> = {},
): Schemas["InvoiceDraft"] => ({
  reference: "INV-1",
  date: "2026-10-01",
  lines: [line()],
  supplierName: null,
  supplierId: null,
  totals: { net: null, vat: null, total: null },
  vatRounding: null,
  warnings: [],
  source: "TextLayer",
  ...overrides,
});

describe("draftFormLines", () => {
  it("takes each line's rate from its VAT band", () => {
    const filled = draftFormLines(
      draft({
        lines: [
          line({ vatBand: "Standard" }),
          line({ vatBand: "Reduced" }),
          line({ vatBand: "Zero" }),
          line({ vatBand: null }),
        ],
      }),
      rates,
    );

    expect(filled.map((item) => item.vatRate)).toEqual([20, 5, 0, 20]);
    expect(filled.every((item) => !item.vatTyped)).toBe(true);
    expect(rateFor("Reduced", { ...rates, reduced: 12.5 })).toBe(12.5);
  });

  it("keeps VAT rounded line by line as typed, so it adds up to the invoice's", () => {
    // 20% of the total, £151.02, would be £30.20, but the supplier rounds each line and charges £30.21.
    const nets = [24.99, 36.4, 3.0, 14.44, 57.2, 14.99];
    const vats = [5.0, 7.28, 0.6, 2.89, 11.44, 3.0];
    const filled = draftFormLines(
      draft({
        vatRounding: "PerLine",
        lines: nets.map((netCost, index) =>
          line({ netCost, vatBand: "Standard", vat: vats[index] }),
        ),
      }),
      rates,
    );

    expect(filled.map((item) => item.vat)).toEqual([
      "5.00",
      "7.28",
      "0.60",
      "2.89",
      "11.44",
      "3.00",
    ]);
    expect(filled.every((item) => item.vatTyped)).toBe(true);
    expect(lineVat(filled)).toEqual(filled.map((item) => item.vat));
    expect(purchaseTotals(filled).total).toBeCloseTo(181.23, 2);
  });

  it("leaves a quantity that isn't whole, and marks lines in doubt and delivery", () => {
    const [weighed, odd, carriage] = draftFormLines(
      draft({
        lines: [
          line({ quantity: 2.5 }),
          line({
            quantity: "20.00",
            unsure: true,
            unsureReason: "DoesntAddUp",
          }),
          line({ description: "Carriage", quantity: null, isPlants: false }),
        ],
      }),
      rates,
    );

    expect(weighed.quantity).toBe("");
    expect(odd.quantity).toBe("20");
    expect(odd.unsureReason).toBe("DoesntAddUp");
    expect(carriage.isPlants).toBe(false);
    expect(carriage.net).toBe("50.40");
  });

  it("leaves the VAT to be typed in when the rates couldn't be fetched", () => {
    const [filled] = draftFormLines(draft({ lines: [line({ vat: 2 })] }), {
      ...rates,
      known: false,
    });

    expect(filled.vat).toBe("");
    expect(filled.vatTyped).toBe(true);
  });
});

describe("readNotes", () => {
  it("says what was filled in and that everything can be changed", () => {
    expect(readNotes(draft(), rates, null)[0]).toBe(
      "Filled in 1 item from the invoice. Please check it against the invoice. You can change, add or remove anything before saving.",
    );
    expect(readNotes(draft({ lines: [line(), line()] }), rates, null)[0]).toBe(
      "Filled in 2 items from the invoice. Please check them against it. You can change, add or remove anything before saving.",
    );
    expect(readNotes(draft({ lines: [] }), rates, null)).toEqual([
      "No items could be found in that invoice, so please type them in yourself.",
    ]);
  });

  it("says where the VAT rates came from, the supplier and the delivery line", () => {
    const notes = readNotes(
      draft({
        supplierName: "Oakridge Growing Supplies",
        lines: [
          line({ vatBand: "Standard" }),
          line({ isPlants: false, vatBand: "Standard" }),
        ],
      }),
      rates,
      "Oakridge Growing Supplies",
    );

    expect(notes).toContain(
      "Each item's VAT rate is the one that matches the VAT on the invoice.",
    );
    expect(notes).toContain(
      "The delivery charge has a line of its own, marked as compost, pots and other things rather than plants.",
    );
    expect(notes).toContain(
      "The supplier is set to Oakridge Growing Supplies, from the name on the invoice.",
    );
    expect(
      readNotes(draft({ supplierName: "Larkspur Seeds" }), rates, null),
    ).toContain(
      "The invoice looks as if it's from Larkspur Seeds, but that doesn't match one supplier in your list, so please choose the supplier yourself.",
    );
  });

  it("turns warnings into whole sentences with the figures", () => {
    const notes = readNotes(
      draft({
        warnings: [
          { code: "LinesDontAddUp", found: 360, printed: "361.00" },
          { code: "DiscountSpread", found: 13.79, printed: null },
        ],
      }),
      rates,
      null,
    );

    expect(notes).toContain(
      "The items add up to £360.00 before VAT, but the invoice says £361.00, so please check them.",
    );
    expect(notes).toContain(
      "A discount of £13.79 on the invoice has been taken off the items in proportion.",
    );
    expect(
      warningSentence({ code: "VatDoesntMatch", found: 72, printed: 72.4 }),
    ).toBe(
      "The VAT on the items comes to £72.00, but the invoice says £72.40, so please check the VAT rate on each item.",
    );
    expect(unsureSentence("NoAmount")).toBe(
      "The cost of this item couldn't be read, so please type it in from the invoice.",
    );
    expect(unsureSentence("DoesntAddUp")).toBe(
      "The quantity and price on the invoice don't come to this cost, so please check it.",
    );
  });
});
