import { catalogueNet, changeRate, plantRate, vatChoices } from "./invoices";
import { describe, expect, it } from "vitest";
import {
  comesOffTrays,
  creditedSentence,
  invoiceNumber,
  lineToSend,
  missingFromInvoices,
  rateBreakdown,
  standing,
  standingTone,
  totals,
  type DraftLine,
} from "./invoices";

const line = (quantity: number, unitPrice: number, vatRate = 0): DraftLine => ({
  description: "Lavender",
  quantity,
  unitPrice,
  vatRate,
  plantId: null,
  containerId: null,
  batchId: null,
});

describe("invoice totals", () => {
  it("adds VAT for each rate", () => {
    expect(totals([line(10, 3, 20), line(10, 2, 0)])).toEqual({
      net: 50,
      vat: [{ rate: 20, vat: 6 }],
      total: 56,
    });
  });

  it("takes each price to the penny first, as the invoice does", () => {
    expect(totals([line(3, 0.333, 20)]).total).toBe(1.19);
  });

  it("rounds a half penny of VAT up, as the printed invoice does", () => {
    // 5% of £2.90 is 14.5p, which pounds held as fractions made 14p.
    expect(totals([line(1, 2.9, 5)])).toEqual({
      net: 2.9,
      vat: [{ rate: 5, vat: 0.15 }],
      total: 3.05,
    });
  });

  it("agrees with exact sums for every price up to £20", () => {
    for (let pence = 1; pence <= 2000; pence += 1) {
      const exact = Number((BigInt(pence) * 500n + 5000n) / 10000n);
      expect(totals([line(1, pence / 100, 5)]).vat[0].vat).toBe(exact / 100);
    }
  });

  it("counts a box left empty as nothing", () => {
    const empty = { ...line(1, 2), unitPrice: null as unknown as number };
    expect(totals([empty, line(1, 2)]).total).toBe(2);
  });

  it("breaks down every rate including zero-rated goods", () => {
    expect(
      rateBreakdown([line(10, 2.5, 20), line(12, 1.25, 0), line(6, 1.5, 0)]),
    ).toEqual([
      { rate: 20, net: 25, vat: 5 },
      { rate: 0, net: 24, vat: 0 },
    ]);
  });
});

describe("invoice standing", () => {
  const base = {
    id: "i",
    number: 1,
    kind: "Invoice",
    customerName: "Hilltop",
    issuedOn: "2026-10-01",
    dueOn: "2026-10-31",
    paidOn: null,
    total: 10,
    credited: false,
    creditsInvoiceId: null,
  } as const;

  it("says when it's overdue", () => {
    expect(standing(base, "2026-11-10")).toBe("Overdue");
    expect(standing(base, "2026-10-15")).toBe("Not paid");
    expect(standing({ ...base, paidOn: "2026-10-20" }, "2026-11-10")).toBe(
      "Paid",
    );
    expect(standing({ ...base, credited: true }, "2026-11-10")).toBe(
      "Cancelled",
    );
  });

  it("marks what is still to be paid, and what is late", () => {
    expect(standingTone(base, "2026-10-15")).toBe("warning");
    expect(standingTone(base, "2026-11-10")).toBe("problem");
    expect(standingTone({ ...base, paidOn: "2026-10-20" }, "2026-11-10")).toBe(
      "ok",
    );
    expect(standingTone({ ...base, credited: true }, "2026-11-10")).toBe("");
    expect(standingTone({ ...base, kind: "CreditNote" }, "2026-11-10")).toBe(
      "",
    );
  });

  it("says which invoice a credit note cancels", () => {
    const note = { ...base, kind: "CreditNote" } as const;
    expect(standing(note, "2026-10-15", 2)).toBe(
      "Credit note for invoice 0002",
    );
    expect(standing(note, "2026-10-15")).toBe("Credit note");
  });

  it("says what a credit note did", () => {
    expect(creditedSentence(3, 2)).toBe(
      "Credit note 0003 cancels invoice 0002. Any plants it took from trays have been put back.",
    );
  });

  it("pads numbers", () => {
    expect(invoiceNumber(7)).toBe("0007");
  });
});

describe("catalogue prices", () => {
  it("removes VAT and rounds net prices to the penny", () => {
    expect(catalogueNet(4.5, 20, true)).toBe(3.75);
    expect(catalogueNet(4.5, 5, true)).toBe(4.29);
    expect(catalogueNet(4.5, 20, false)).toBe(4.5);
  });

  it("recomputes the prefill when the rate changes until someone edits it", () => {
    const line = {
      description: "Lavender",
      quantity: 1,
      unitPrice: 3.75,
      vatRate: 20,
      plantId: null,
      containerId: null,
      batchId: null,
      catalogueGross: 4.5,
    };
    expect(changeRate(line, 5, true).unitPrice).toBe(4.29);
    expect(
      changeRate({ ...line, unitPrice: 3, catalogueGross: null }, 5, true)
        .unitPrice,
    ).toBe(3);
  });
});

describe("VAT choices", () => {
  it("come from the rates set under Settings, with none always offered", () => {
    expect(vatChoices(17.5, 5)).toEqual([
      { rate: 17.5, label: "Standard, 17.5%" },
      { rate: 5, label: "Reduced, 5%" },
      { rate: 0, label: "None, 0%" },
    ]);
  });
});

describe("a plant's line", () => {
  it("starts at the plant's own rate, as set under Settings", () => {
    expect(plantRate("Standard", 17.5, 5, true)).toBe(17.5);
    expect(plantRate("Reduced", 17.5, 5, true)).toBe(5);
    expect(plantRate("Zero", 17.5, 5, true)).toBe(0);
  });

  it("charges nothing while the nursery isn't registered", () => {
    expect(plantRate("Standard", 20, 5, false)).toBe(0);
    expect(plantRate("Reduced", 20, 5, false)).toBe(0);
  });

  it("works a zero-rated plant's price back to the whole catalogue price", () => {
    expect(catalogueNet(6, plantRate("Zero", 20, 5, true), true)).toBe(6);
    expect(catalogueNet(6, plantRate("Standard", 20, 5, true), true)).toBe(5);
  });
});

describe("what Nursery details doesn't have yet", () => {
  const full = { name: "Fern Lane", address: "1 Lane", vatNumber: null };

  it("says nothing when an invoice has all it must show", () => {
    expect(missingFromInvoices(full, false)).toBe("");
    expect(missingFromInvoices({ ...full, vatNumber: "GB1" }, true)).toBe("");
  });

  it("asks for what's missing before an invoice is issued", () => {
    expect(missingFromInvoices(full, true)).toBe(
      "The nursery's VAT number isn't filled in yet. An invoice has to show it, and an issued invoice can't be changed, so please add it first.",
    );
    expect(
      missingFromInvoices({ name: " ", address: null, vatNumber: null }, true),
    ).toBe(
      "The nursery's name, address and VAT number aren't filled in yet. An invoice has to show them, and an issued invoice can't be changed, so please add them first.",
    );
  });
});

describe("the trays an invoice takes plants from", () => {
  const labels: Record<string, string> = { t1: "C000001", t2: "C000002" };
  const labelOf = (id: string) => labels[id];
  const from = (quantity: number, containerId: string): DraftLine => ({
    ...line(quantity, 3),
    plantId: "plant",
    containerId,
    batchId: "batch",
  });

  it("names one tray and counts what comes off it", () => {
    expect(comesOffTrays([from(1, "t1")], labelOf)).toBe(
      "1 plant will come off tray C000001.",
    );
    expect(comesOffTrays([from(6, "t1"), from(4, "t1")], labelOf)).toBe(
      "10 plants will come off tray C000001.",
    );
  });

  it("names every tray when there's more than one", () => {
    expect(comesOffTrays([from(6, "t1"), from(4, "t2")], labelOf)).toBe(
      "10 plants will come off trays C000001 and C000002.",
    );
  });

  it("says so when a plant line leaves every tray alone, and nothing for other lines", () => {
    const untouched = { ...line(6, 3), plantId: "plant", noTray: true };
    expect(comesOffTrays([untouched], labelOf)).toBe(
      "No plants will come off your trays.",
    );
    expect(comesOffTrays([line(1, 20)], labelOf)).toBe("");
  });

  it("keeps the form's own notes out of what's sent", () => {
    expect(
      Object.keys(lineToSend({ ...from(6, "t1"), noTray: false })).sort(),
    ).toEqual([
      "batchId",
      "containerId",
      "description",
      "plantId",
      "quantity",
      "unitPrice",
      "vatRate",
    ]);
  });
});
