import { describe, expect, it } from "vitest";
import type { Schemas } from "./types";
import {
  draftFormLines,
  invoiceTotalsSentence,
  liveOutcomeTone,
  nextUnsureIndex,
  rateFor,
  readNotes,
  unsureCountSentence,
  unsureField,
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
  kind: "Plants",
  kindSuggested: false,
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
          line({
            description: "Carriage",
            quantity: null,
            isPlants: false,
            kind: "Sundries",
          }),
        ],
      }),
      rates,
    );

    expect(weighed.quantity).toBe("");
    expect(odd.quantity).toBe("20");
    expect(odd.unsureReason).toBe("DoesntAddUp");
    expect(carriage.kind).toBe("Sundries");
    expect(carriage.net).toBe("50.40");
  });

  it("keeps printed line VAT and leaves missing VAT empty when the rates couldn't be fetched", () => {
    const [printed, missing] = draftFormLines(
      draft({ lines: [line({ vat: 2 }), line({ vat: null })] }),
      {
        ...rates,
        known: false,
      },
    );

    expect(printed.vat).toBe("2.00");
    expect(printed.vatTyped).toBe(true);
    expect(missing.vat).toBe("");
    expect(missing.vatTyped).toBe(true);
  });

  it("works out a backdated 17.5% invoice at £17.50 VAT on £100 with matching totals", () => {
    const backdatedRates = { standard: 17.5, reduced: 5, known: true };
    const backdated = draft({
      date: "2010-06-01",
      totals: { net: 100, vat: 17.5, total: 117.5 },
      vatRates: { standard: 17.5, reduced: 5 },
      lines: [line({ netCost: 100, vatBand: "Standard", vat: null })],
    });
    const filled = draftFormLines(backdated, backdatedRates);
    const sums = purchaseTotals(filled);
    const totalVat = sums.vat.reduce((sum, item) => sum + item.vat, 0);

    expect(filled[0].vatRate).toBe(17.5);
    expect(lineVat(filled)).toEqual(["17.50"]);
    expect(sums.total).toBe(117.5);
    expect(invoiceTotalsSentence(backdated.totals, sums.total, totalVat)).toBe(
      "This matches the invoice's total.",
    );
  });
});

describe("readNotes", () => {
  it("returns structured groups with summary, tone, toCheck and details", () => {
    const clean = readNotes(
      draft({ lines: [line({ vatBand: "Standard" })] }),
      rates,
      null,
    );
    expect(clean.tone).toBe("done");
    expect(clean.summary).toBe(
      "1 item has been filled in from the invoice. Please check it against the invoice before you save. You can change, add or remove anything.",
    );
    expect(clean.toCheck).toEqual([]);
    expect(clean.details).toEqual([
      "Its VAT rate is the one that matches the VAT on the invoice.",
    ]);

    const many = readNotes(
      draft({
        lines: [line({ vatBand: "Standard" }), line({ vatBand: "Zero" })],
      }),
      rates,
      null,
    );
    expect(many.tone).toBe("done");
    expect(many.summary).toBe(
      "2 items have been filled in from the invoice. Please check them against the invoice before you save. You can change, add or remove anything.",
    );
    expect(many.details).toContain(
      "Each item's VAT rate is the one that matches the VAT on the invoice.",
    );

    const empty = readNotes(draft({ lines: [] }), rates, null);
    expect(empty).toEqual({
      tone: "caution",
      summary:
        "No items could be found in that invoice, so please type them in yourself.",
      toCheck: [],
      details: [],
      hasItems: false,
    });
  });

  it("folds routine details and puts unmatched suppliers and standard-rate guesses in toCheck", () => {
    const oneNonPlant = readNotes(
      draft({
        supplierName: "Oakridge Growing Supplies",
        lines: [
          line({ vatBand: "Standard" }),
          line({ isPlants: false, kind: "Sundries", vatBand: "Standard" }),
        ],
      }),
      rates,
      "Oakridge Growing Supplies",
    );

    expect(oneNonPlant.tone).toBe("done");
    expect(oneNonPlant.toCheck).toEqual([]);
    expect(oneNonPlant.details).toContain(
      "Each item's VAT rate is the one that matches the VAT on the invoice.",
    );
    expect(oneNonPlant.details).toContain(
      "1 item is marked as sundries rather than seed or plants, so it won't start a batch.",
    );
    expect(oneNonPlant.details).toContain(
      "The supplier is set to Oakridge Growing Supplies, from the name on the invoice.",
    );

    const twoNonPlants = readNotes(
      draft({
        lines: [
          line({ isPlants: false, kind: "Sundries", vatBand: "Standard" }),
          line({ isPlants: false, kind: "Sundries", vatBand: "Standard" }),
        ],
      }),
      rates,
      null,
    );
    expect(twoNonPlants.details).toContain(
      "2 items are marked as sundries rather than seed or plants, so they won't start batches.",
    );

    const unmatched = readNotes(
      draft({ supplierName: "Larkspur Seeds" }),
      rates,
      null,
    );
    expect(unmatched.tone).toBe("caution");
    expect(unmatched.toCheck).toContain(
      "The invoice looks as if it's from Larkspur Seeds, which isn't in your suppliers yet. You can add them right here or choose another supplier.",
    );
    expect(unmatched.toCheck).toContain(
      "Its VAT is at the standard rate, so please change the rate if the invoice shows a different one.",
    );
  });

  it("does not repeat the rates-unavailable sentence when VAT rates could not be fetched", () => {
    const notes = readNotes(
      draft({ lines: [line({ vatBand: null })] }),
      { ...rates, known: false },
      null,
    );

    expect(notes.tone).toBe("done");
    expect(notes.toCheck).toEqual([]);
    expect(notes.details).toEqual([]);
  });

  it("puts DiscountSpread in details, other warnings in toCheck, and marks unsure reads as caution", () => {
    const notes = readNotes(
      draft({
        lines: [line({ vatBand: "Standard" })],
        warnings: [
          { code: "LinesDontAddUp", found: 360, printed: "361.00" },
          { code: "DiscountSpread", found: 13.79, printed: null },
        ],
      }),
      rates,
      null,
    );

    expect(notes.tone).toBe("caution");
    expect(notes.toCheck).toContain(
      "The items add up to £360.00 before VAT, but the invoice says £361.00, so please check them.",
    );
    expect(notes.details).toContain(
      "A discount of £13.79 on the invoice has been taken off the items in proportion.",
    );

    const unsureOnly = readNotes(
      draft({
        lines: [
          line({
            vatBand: "Standard",
            unsure: true,
            unsureReason: "DoesntAddUp",
          }),
        ],
        warnings: [{ code: "DiscountSpread", found: 5, printed: null }],
      }),
      rates,
      null,
    );
    expect(unsureOnly.tone).toBe("caution");
    expect(unsureOnly.toCheck).toEqual([]);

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

  it("explains unread scanned pages in the amber to-check list for one and several pages", () => {
    expect(
      warningSentence({ code: "ScannedPagesNotRead", found: 1, printed: null }),
    ).toBe(
      "1 scanned page of this invoice couldn't be read just now, so its items aren't here. Please add them from the invoice.",
    );
    expect(
      warningSentence({ code: "ScannedPagesNotRead", found: 3, printed: null }),
    ).toBe(
      "3 scanned pages of this invoice couldn't be read just now, so their items aren't here. Please add them from the invoice.",
    );

    const mixed = readNotes(
      draft({
        lines: [line({ vatBand: "Standard" })],
        warnings: [{ code: "ScannedPagesNotRead", found: 2, printed: null }],
      }),
      rates,
      null,
    );
    expect(mixed.tone).toBe("caution");
    expect(mixed.toCheck).toContain(
      "2 scanned pages of this invoice couldn't be read just now, so their items aren't here. Please add them from the invoice.",
    );
  });
});

describe("liveOutcomeTone", () => {
  it("never turns a read with no items blue", () => {
    const empty = readNotes(draft({ lines: [] }), rates, null);
    expect(liveOutcomeTone(empty, 0)).toBe("caution");
  });

  it("turns a caution read with items blue only when nothing is left to check and no item is in doubt", () => {
    const unsureOnly = readNotes(
      draft({
        lines: [
          line({
            vatBand: "Standard",
            unsure: true,
            unsureReason: "DoesntAddUp",
          }),
        ],
      }),
      rates,
      null,
    );
    expect(liveOutcomeTone(unsureOnly, 1)).toBe("caution");
    expect(liveOutcomeTone(unsureOnly, 0)).toBe("done");

    const withWarning = readNotes(
      draft({
        lines: [line({ vatBand: "Standard" })],
        warnings: [{ code: "ScannedPagesNotRead", found: 1, printed: null }],
      }),
      rates,
      null,
    );
    expect(liveOutcomeTone(withWarning, 0)).toBe("caution");
  });

  it("keeps null, problem, plain and done tones as they are", () => {
    expect(liveOutcomeTone(null, 0)).toBeNull();
    expect(
      liveOutcomeTone(
        {
          tone: "problem",
          summary: "Failed.",
          toCheck: [],
          details: [],
          hasItems: false,
        },
        0,
      ),
    ).toBe("problem");
    expect(
      liveOutcomeTone(
        {
          tone: "plain",
          summary: "Stopped.",
          toCheck: [],
          details: [],
          hasItems: false,
        },
        0,
      ),
    ).toBe("plain");
    expect(
      liveOutcomeTone(
        {
          tone: "done",
          summary: "Read.",
          toCheck: [],
          details: [],
          hasItems: true,
        },
        0,
      ),
    ).toBe("done");
  });
});

describe("unsure helpers", () => {
  it("formats the live unsure count for zero, one and several items", () => {
    expect(unsureCountSentence(0)).toBeNull();
    expect(unsureCountSentence(1)).toBe("1 item needs checking.");
    expect(unsureCountSentence(3)).toBe("3 items need checking.");
  });

  it("maps each unsure reason to its field in doubt", () => {
    expect(unsureField(null)).toBeNull();
    expect(unsureField("NoAmount")).toBe("net");
    expect(unsureField("DoesntAddUp")).toBe("net");
    expect(unsureField("VatUnclear")).toBe("vatRate");
    expect(unsureField("VatUnclear", false)).toBe("vat");
    expect(unsureField("Unsure")).toBe("description");
  });

  it("finds the next flagged item and wraps around to the start", () => {
    const items = [
      { unsureReason: null },
      { unsureReason: "NoAmount" },
      { unsureReason: null },
      { unsureReason: "VatUnclear" },
    ];

    expect(nextUnsureIndex(items, null)).toBe(1);
    expect(nextUnsureIndex(items, 1)).toBe(3);
    expect(nextUnsureIndex(items, 3)).toBe(1);
    expect(nextUnsureIndex([{ unsureReason: null }], null)).toBeNull();
    expect(nextUnsureIndex([], null)).toBeNull();
  });
});

describe("invoiceTotalsSentence", () => {
  it("says when the form matches or differs from the invoice's printed totals", () => {
    expect(invoiceTotalsSentence(null, 100, 20)).toBeNull();
    expect(
      invoiceTotalsSentence({ net: null, vat: null, total: null }, 100, 20),
    ).toBeNull();

    expect(
      invoiceTotalsSentence(
        { net: 136.11, vat: 23.17, total: 159.28 },
        89.08,
        11.47,
      ),
    ).toBe("The invoice's total is £159.28, with £23.17 of VAT.");

    expect(
      invoiceTotalsSentence(
        { net: 136.11, vat: 23.17, total: 159.28 },
        159.28,
        23.17,
      ),
    ).toBe("This matches the invoice's total.");

    expect(
      invoiceTotalsSentence(
        { net: 136.11, vat: 23.17, total: 159.28 },
        159.28,
        20,
      ),
    ).toBe("The invoice's total is £159.28, with £23.17 of VAT.");

    expect(
      invoiceTotalsSentence({ net: null, vat: null, total: 42.5 }, 40),
    ).toBe("The invoice's total is £42.50.");

    expect(
      invoiceTotalsSentence({ net: null, vat: null, total: 42.5 }, 42.5),
    ).toBe("This matches the invoice's total.");
  });
});

describe("seed stock ingestion fields in draftFormLines", () => {
  it("populates seedStockDescription, suggestedPlantId, plantMatches and seedDetails on Seed lines", () => {
    const matches: Schemas["MatchedPlant"][] = [
      {
        id: "0193a6f0-0000-7000-8000-000000000101",
        commonName: "Tomato",
        variety: "Sweet Aperitif",
        botanicalName: "Solanum lycopersicum",
      },
      {
        id: "0193a6f0-0000-7000-8000-000000000102",
        commonName: "Tomato",
        variety: "Moneymaker",
        botanicalName: "Solanum lycopersicum",
      },
    ];
    const seedDetails: Schemas["DraftSeedDetails"] = {
      plantQuery: "TOMATO Sweet Aperitif",
      displayName: "Tomato Sweet Aperitif",
      supplierCode: "GGTOM 107",
      extraNotes: null,
      seedsPerPacket: null,
      packetSays: null,
      sourceReference: null,
      sowBy: null,
      unsureFields: [],
      inlinePassport: {
        rawText: "A.Solanum lycopersicum B. GB40557 C.lot no below D. GB",
        botanicalName: "Solanum lycopersicum",
        registrationNumber: "GB40557",
        traceabilityCode: null,
        originCountry: "GB",
      },
    };

    const [seedRow] = draftFormLines(
      draft({
        lines: [
          line({
            description:
              "GGTOM 107 TOMATO Sweet Aperitif (PPP A.Solanum lycopersicum B. GB40557 C.lot no below D. GB)",
            kind: "Seed",
            vatBand: "Zero",
            netCost: 4.5,
            suggestedPlantId: "0193a6f0-0000-7000-8000-000000000101",
            plantMatches: matches,
            seedDetails,
            suggestedCommonName: "Tomato",
            suggestedVariety: "Sweet Aperitif",
            suggestedCategory: "Vegetable",
            suggestedVatBand: "Zero",
          }),
        ],
      }),
      rates,
    );

    expect(seedRow.description).toContain("GGTOM 107");
    expect(seedRow.seedStockDescription).toBe("Tomato Sweet Aperitif");
    expect(seedRow.plantId).toBe("0193a6f0-0000-7000-8000-000000000101");
    expect(seedRow.plantMatches).toHaveLength(2);
    expect(seedRow.seedDetails?.inlinePassport?.originCountry).toBe("GB");
    expect(seedRow.suggestedCommonName).toBe("Tomato");
    expect(seedRow.suggestedVariety).toBe("Sweet Aperitif");
    expect(seedRow.suggestedCategory).toBe("Vegetable");
    expect(seedRow.suggestedVatBand).toBe("Zero");
  });
});
