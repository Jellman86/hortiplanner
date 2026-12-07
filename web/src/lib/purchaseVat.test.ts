import { describe, expect, it } from "vitest";
import {
  lineVat,
  purchaseRates,
  matchPurchaseVatRates,
  pence,
  purchaseTotals,
  remapLineVatRates,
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

describe("matchPurchaseVatRates", () => {
  it("picks the rate whose worked-out VAT matches each saved line", () => {
    const matched = matchPurchaseVatRates(
      [
        { netCost: 10, vat: 2 },
        { netCost: 4, vat: 0.2 },
        { netCost: 6, vat: 0 },
      ],
      20,
      5,
    );

    expect(matched).toEqual([
      { net: "10.00", vatRate: 20, vat: "", vatTyped: false },
      { net: "4.00", vatRate: 5, vat: "", vatTyped: false },
      { net: "6.00", vatRate: 0, vat: "", vatTyped: false },
    ]);
    expect(lineVat(matched)).toEqual(["2.00", "0.20", "0.00"]);
  });

  it("matches lines that shared a rounded invoice total without changing a penny", () => {
    const matched = matchPurchaseVatRates(
      [
        { netCost: 0.33, vat: 0.07 },
        { netCost: 0.33, vat: 0.07 },
        { netCost: 0.33, vat: 0.06 },
      ],
      20,
      5,
    );

    expect(matched.every((item) => item.vatRate === 20 && !item.vatTyped)).toBe(
      true,
    );
    expect(lineVat(matched)).toEqual(["0.07", "0.07", "0.06"]);
  });

  it("keeps the saved VAT as typed when no rate matches", () => {
    const matched = matchPurchaseVatRates(
      [
        { netCost: 10, vat: 1.5 },
        { netCost: 0.33, vat: 0.06 },
      ],
      20,
      5,
    );

    expect(matched).toEqual([
      { net: "10.00", vatRate: 20, vat: "1.50", vatTyped: true },
      { net: "0.33", vatRate: 20, vat: "0.06", vatTyped: true },
    ]);
    expect(lineVat(matched)).toEqual(["1.50", "0.06"]);
  });

  it("keeps every saved figure as typed when the VAT rates aren't known", () => {
    const matched = matchPurchaseVatRates(
      [
        { netCost: 10, vat: 2 },
        { netCost: 6, vat: 0 },
      ],
      20,
      5,
      false,
    );

    expect(matched).toEqual([
      { net: "10.00", vatRate: 20, vat: "2.00", vatTyped: true },
      { net: "6.00", vatRate: 20, vat: "0.00", vatTyped: true },
    ]);
  });

  it("uses the configured standard and reduced rates", () => {
    const matched = matchPurchaseVatRates(
      [{ netCost: 19.99, vat: 3.5 }],
      17.5,
      5,
    );

    expect(matched).toEqual([
      { net: "19.99", vatRate: 17.5, vat: "", vatTyped: false },
    ]);
    expect(lineVat(matched)).toEqual(["3.50"]);
  });
});

describe("purchaseRates", () => {
  it("offers the standard and reduced rates and none, each once, keeping a line's own rate", () => {
    expect(purchaseRates(20, 5)).toEqual([20, 5, 0]);
    expect(purchaseRates(17.5, 17.5)).toEqual([17.5, 0]);
    expect(purchaseRates(20, 5, 17.5)).toEqual([20, 5, 0, 17.5]);
    expect(purchaseRates(17.5, 5, 17.5)).toEqual([17.5, 5, 0]);
  });
});

describe("remapLineVatRates", () => {
  it("moves untyped standard and reduced lines to the new day's rates and leaves typed or zero lines alone", () => {
    const moved = remapLineVatRates(
      [
        line("100.00", 20),
        line("50.00", 5),
        line("25.00", 0),
        line("100.00", 20, "19.99"),
      ],
      { standard: 20, reduced: 5 },
      { standard: 17.5, reduced: 8 },
    );

    expect(moved.map((item) => [item.vatRate, item.vatTyped])).toEqual([
      [17.5, false],
      [8, false],
      [0, false],
      [20, true],
    ]);
  });

  it("remaps in one pass when the new reduced rate equals the old standard rate", () => {
    const moved = remapLineVatRates(
      [line("100.00", 17.5), line("100.00", 5)],
      { standard: 17.5, reduced: 5 },
      { standard: 20, reduced: 17.5 },
    );

    expect(moved.map((item) => item.vatRate)).toEqual([20, 17.5]);
  });
});
