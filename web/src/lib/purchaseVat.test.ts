import { describe, expect, it } from "vitest";
import {
  lineVat,
  pence,
  purchaseTotals,
  workedOutVat,
  type PurchaseVatLine,
} from "./purchaseVat";

const line = (net: string, vatRate = 20, typed?: string): PurchaseVatLine => ({
  net,
  vatRate,
  vat: typed ?? "",
  vatTyped: typed !== undefined,
});

describe("pence", () => {
  it("reads pounds and pence, with or without a pound sign", () => {
    expect(pence("12.5")).toBe(1250);
    expect(pence("£3.99")).toBe(399);
    expect(pence(" 7 ")).toBe(700);
    expect(pence("-2.10")).toBe(-210);
  });

  it("is null for anything that isn't an amount", () => {
    expect(pence("")).toBeNull();
    expect(pence("abc")).toBeNull();
    expect(pence(".")).toBeNull();
    expect(pence("1.2.3")).toBeNull();
  });
});

describe("workedOutVat", () => {
  it("works out each item's VAT at its rate", () => {
    expect(
      workedOutVat([line("10.00"), line("4.00", 5), line("6", 0)]),
    ).toEqual(["2.00", "0.20", "0.00"]);
  });

  it("adds up to the VAT on the total, as the invoice shows it, never a penny out", () => {
    // Three items at £0.33 each: 6.6p of VAT apiece, 19.8p on the total, which the invoice shows as 20p.
    const vats = workedOutVat([line("0.33"), line("0.33"), line("0.33")]);
    expect(vats).toEqual(["0.07", "0.07", "0.06"]);
    expect(vats.reduce((sum, vat) => sum + Number(vat), 0)).toBeCloseTo(0.2);
  });

  it("gives the spare pennies to the items nearest the next penny", () => {
    // 6.2p, 6.8p and 6.6p of VAT: 19.6p, which is 20p on the total.
    expect(workedOutVat([line("0.31"), line("0.34"), line("0.33")])).toEqual([
      "0.06",
      "0.07",
      "0.07",
    ]);
  });

  it("works out a rate with a half per cent without slipping a penny", () => {
    expect(workedOutVat([line("19.99", 17.5)])).toEqual(["3.50"]);
  });

  it("leaves out items whose cost isn't a number yet, and those whose VAT was typed in", () => {
    expect(
      workedOutVat([line(""), line("5", 20, "0.99"), line("abc")]),
    ).toEqual(["", "", ""]);
  });
});

describe("lineVat", () => {
  it("keeps what the person typed and works out the rest", () => {
    expect(lineVat([line("10", 20, "1.99"), line("10")])).toEqual([
      "1.99",
      "2.00",
    ]);
  });
});

describe("purchaseTotals", () => {
  it("gives the cost before VAT, the VAT at each rate, highest first, and the total", () => {
    expect(
      purchaseTotals([line("10"), line("4", 5), line("6", 0), line("2.50")]),
    ).toEqual({
      net: 22.5,
      vat: [
        { rate: 20, vat: 2.5 },
        { rate: 5, vat: 0.2 },
      ],
      total: 25.2,
    });
  });

  it("counts VAT typed against an item at no rate", () => {
    expect(purchaseTotals([line("10", 0, "1.00")]).vat).toEqual([
      { rate: 0, vat: 1 },
    ]);
  });
});
