import { describe, expect, it } from "vitest";
import {
  axisMoney,
  buildLedgerSeries,
  defaultVatMode,
  moneyExportRange,
  niceMoneyTicks,
  periodSummaryLabel,
  signedMoney,
  summaryOwed,
  vatModeSentence,
  type MoneySummaryInput,
} from "./money";

const sampleSummary: MoneySummaryInput = {
  vatRegistered: true,
  owed: 240,
  owedNet: 200,
  owedToUs: 180,
  owedToUsNet: 150,
  unpaidPurchases: 2,
  unpaidInvoices: 1,
  months: [
    {
      month: "2026-04",
      income: 600,
      spending: 120,
      incomeNet: 520,
      spendingNet: 100,
      spendingByKind: { seed: 0, plants: 60, sundries: 60 },
      spendingByKindNet: { seed: 0, plants: 50, sundries: 50 },
    },
    {
      month: "2026-03",
      income: 360,
      spending: 120,
      incomeNet: 320,
      spendingNet: 100,
      spendingByKind: { seed: 60, plants: 0, sundries: 60 },
      spendingByKindNet: { seed: 50, plants: 0, sundries: 50 },
    },
    {
      month: "2026-01",
      income: 60,
      spending: 480,
      incomeNet: 50,
      spendingNet: 400,
      spendingByKind: { seed: 120, plants: 120, sundries: 240 },
      spendingByKindNet: { seed: 100, plants: 100, sundries: 200 },
    },
    {
      month: "2025-02",
      income: 90,
      spending: 30,
      incomeNet: 90,
      spendingNet: 25,
      spendingByKind: { seed: 30, plants: 0, sundries: 0 },
      spendingByKindNet: { seed: 25, plants: 0, sundries: 0 },
    },
  ],
};

describe("money seasonal ledger helpers", () => {
  it("picks Excluding VAT by default when VAT registered and Including VAT otherwise", () => {
    expect(defaultVatMode(true)).toBe("ex");
    expect(defaultVatMode(false)).toBe("inc");
    expect(defaultVatMode(undefined)).toBe("inc");
  });

  it("fills 12 consecutive months for Last 12 months with cumulative running net, trough and break-even", () => {
    const now = new Date(2026, 4, 10); // May 2026
    const series = buildLedgerSeries(sampleSummary, "12m", "ex", now);

    expect(series.rows).toHaveLength(12);
    expect(series.rows[0].month).toBe("2025-06");
    expect(series.rows[11].month).toBe("2026-05");
    expect(series.hasActivity).toBe(true);

    // 2026-01: +50 - 400 = -350 (running -350)
    const jan = series.rows.find((row) => row.month === "2026-01");
    expect(jan).toMatchObject({
      income: 50,
      spending: 400,
      difference: -350,
      runningNet: -350,
    });

    // 2026-02 has zero activity, running stays -350
    const feb = series.rows.find((row) => row.month === "2026-02");
    expect(feb).toMatchObject({
      income: 0,
      spending: 0,
      difference: 0,
      runningNet: -350,
    });

    // 2026-03: +320 - 100 = +220 (running -130)
    const mar = series.rows.find((row) => row.month === "2026-03");
    expect(mar?.runningNet).toBe(-130);

    // 2026-04: +520 - 100 = +420 (running +290 -> break-even!)
    const apr = series.rows.find((row) => row.month === "2026-04");
    expect(apr?.runningNet).toBe(290);

    expect(series.trough).toEqual({
      month: "2026-01",
      index: 7,
      runningNet: -350,
    });
    expect(series.breakEven).toEqual({
      month: "2026-04",
      index: 10,
      runningNet: 290,
    });
    expect(series.totalIncome).toBe(890);
    expect(series.totalSpending).toBe(600);
    expect(series.netPosition).toBe(290);
  });

  it("filters This calendar year from January to the current month", () => {
    const now = new Date(2026, 4, 10); // May 2026 -> Jan..May
    const series = buildLedgerSeries(sampleSummary, "year", "inc", now);

    expect(series.rows.map((row) => row.month)).toEqual([
      "2026-01",
      "2026-02",
      "2026-03",
      "2026-04",
      "2026-05",
    ]);
    // Inc VAT totals for 2026: income 60 + 360 + 600 = 1020, spending 480 + 120 + 120 = 720
    expect(series.totalIncome).toBe(1020);
    expect(series.totalSpending).toBe(720);
    expect(series.netPosition).toBe(300);
  });

  it("returns all recorded months in chronological order for All time", () => {
    const series = buildLedgerSeries(sampleSummary, "all", "ex");

    expect(series.rows.map((row) => row.month)).toEqual([
      "2025-02",
      "2026-01",
      "2026-03",
      "2026-04",
    ]);
    // 2025-02 (+65) -> 2026-01 (-285) -> 2026-03 (-65) -> 2026-04 (+355)
    expect(series.rows.map((row) => row.runningNet)).toEqual([
      65, -285, -65, 355,
    ]);
    expect(series.trough?.month).toBe("2026-01");
    expect(series.breakEven?.month).toBe("2026-04");
  });

  it("detects break-even when running net lands on exactly zero and omits trough when never negative", () => {
    const hitsZero: MoneySummaryInput = {
      months: [
        { month: "2026-02", income: 100, spending: 0 },
        { month: "2026-01", income: 0, spending: 100 },
      ],
    };
    const zeroSeries = buildLedgerSeries(hitsZero, "all", "inc");
    expect(zeroSeries.trough).toEqual({
      month: "2026-01",
      index: 0,
      runningNet: -100,
    });
    expect(zeroSeries.breakEven).toEqual({
      month: "2026-02",
      index: 1,
      runningNet: 0,
    });

    const alwaysPositive: MoneySummaryInput = {
      months: [
        { month: "2026-02", income: 200, spending: 50 },
        { month: "2026-01", income: 100, spending: 40 },
      ],
    };
    const posSeries = buildLedgerSeries(alwaysPositive, "all", "inc");
    expect(posSeries.trough).toBeNull();
    expect(posSeries.breakEven).toBeNull();
  });

  it("aggregates spending mix sorted descending with percentages and switches cleanly with VAT mode", () => {
    const now = new Date(2026, 4, 10);
    const exMix = buildLedgerSeries(
      sampleSummary,
      "year",
      "ex",
      now,
    ).spendingMix;
    // Net in 2026: sundries = 200 + 50 + 50 = 300 (50%), plants = 100 + 50 = 150 (25%), seed = 100 + 50 = 150 (25%)
    expect(exMix).toEqual([
      {
        kind: "sundries",
        label: "Compost, pots and sundries",
        amount: 300,
        percentage: 50,
      },
      {
        kind: "plants",
        label: "Bought-in plants",
        amount: 150,
        percentage: 25,
      },
      { kind: "seed", label: "Seeds", amount: 150, percentage: 25 },
    ]);

    const incMix = buildLedgerSeries(
      sampleSummary,
      "year",
      "inc",
      now,
    ).spendingMix;
    expect(incMix).toEqual([
      {
        kind: "sundries",
        label: "Compost, pots and sundries",
        amount: 360,
        percentage: 50,
      },
      {
        kind: "plants",
        label: "Bought-in plants",
        amount: 180,
        percentage: 25,
      },
      { kind: "seed", label: "Seeds", amount: 180, percentage: 25 },
    ]);

    // Period with zero seed omits Seeds
    const onlyApril: MoneySummaryInput = {
      months: [sampleSummary.months![0]],
    };
    expect(buildLedgerSeries(onlyApril, "all", "ex").spendingMix).toEqual([
      { kind: "plants", label: "Bought-in plants", amount: 50, percentage: 50 },
      {
        kind: "sundries",
        label: "Compost, pots and sundries",
        amount: 50,
        percentage: 50,
      },
    ]);
  });

  it("keeps unpaid balances gross even when comparing net amounts", () => {
    expect(summaryOwed(sampleSummary)).toMatchObject({
      owedToSuppliers: 240,
      owedByCustomers: 180,
    });
  });

  it("falls back safely when optional net, kind and count fields are missing", () => {
    const legacy: MoneySummaryInput = {
      months: [{ month: "2026-03", income: 250, spending: 90 }],
      owed: 45,
      owedToUs: 80,
    };

    const series = buildLedgerSeries(legacy, "all", "ex");
    expect(series.rows).toEqual([
      {
        month: "2026-03",
        income: 250,
        spending: 90,
        difference: 160,
        runningNet: 160,
        spendingByKind: { seed: 0, plants: 0, sundries: 0 },
      },
    ]);
    expect(series.spendingMix).toEqual([]);

    expect(summaryOwed(legacy)).toEqual({
      owedToSuppliers: 45,
      owedByCustomers: 80,
      unpaidPurchases: 0,
      unpaidInvoices: 0,
      vatRegistered: false,
    });
  });

  it("formats singular and plural counts, signed money, ticks, and VAT sentences without em dashes", () => {
    expect(signedMoney(120)).toBe("+£120.00");
    expect(signedMoney(-45.5)).toBe("-£45.50");
    expect(signedMoney(0)).toBe("£0.00");

    expect(axisMoney(0)).toBe("£0");
    expect(axisMoney(1500)).toBe("£1.5k");
    expect(axisMoney(-250)).toBe("-£250");
    expect(niceMoneyTicks(0, 0)).toEqual([0, 100]);
    expect(niceMoneyTicks(-350, 520)).toContain(0);

    expect(periodSummaryLabel("12m")).toBe("In the last 12 months");
    expect(periodSummaryLabel("tax-year")).toBe("In this tax year");
    expect(periodSummaryLabel("year")).toBe("In this calendar year");
    expect(periodSummaryLabel("all")).toBe("Across all recorded months");

    for (const reg of [true, false]) {
      for (const mode of ["ex", "inc"] as const) {
        const sentence = vatModeSentence(reg, mode);
        expect(sentence).not.toContain("\u2014");
        expect(sentence.endsWith(".")).toBe(true);
      }
    }
  });

  it("computes UK tax-year (6 April to 5 April) and quarter export ranges accurately across boundaries", () => {
    const beforeBoundary = new Date(2027, 3, 5); // 5 April 2027 -> still 2026/27 tax year
    expect(moneyExportRange("this-tax-year", beforeBoundary)).toEqual({
      from: "2026-04-06",
      to: "2027-04-05",
      href: "/api/money/export.csv?from=2026-04-06&to=2027-04-05",
    });

    const onBoundary = new Date(2027, 3, 6); // 6 April 2027 -> new 2027/28 tax year
    expect(moneyExportRange("this-tax-year", onBoundary)).toEqual({
      from: "2027-04-06",
      to: "2028-04-05",
      href: "/api/money/export.csv?from=2027-04-06&to=2028-04-05",
    });
    expect(moneyExportRange("last-tax-year", onBoundary)).toEqual({
      from: "2026-04-06",
      to: "2027-04-05",
      href: "/api/money/export.csv?from=2026-04-06&to=2027-04-05",
    });

    const inJan = new Date(2027, 0, 15); // Jan 2027 -> last quarter is Q4 2026
    expect(moneyExportRange("last-quarter", inJan)).toEqual({
      from: "2026-10-01",
      to: "2026-12-31",
      href: "/api/money/export.csv?from=2026-10-01&to=2026-12-31",
    });

    const series = buildLedgerSeries(
      sampleSummary,
      "tax-year",
      "ex",
      new Date(2026, 4, 10),
    );
    expect(series.rows.map((row) => row.month)).toEqual(["2026-04", "2026-05"]);
  });

  it("switches This tax year on 6 April (not 1 April) and uses server-split April figures while leaving calendar views unchanged", () => {
    const summaryBeforeFlip = {
      months: [
        { month: "2026-04", income: 100, spending: 0 },
        { month: "2027-04", income: 700, spending: 115 },
      ],
      taxYearStart: "2026-04-06",
      taxYearEnd: "2027-04-05",
      taxYearMonths: [
        { month: "2026-04", income: 100, spending: 0 },
        { month: "2027-04", income: 200, spending: 40 },
      ],
    };
    const summaryAfterFlip = {
      months: summaryBeforeFlip.months,
      taxYearStart: "2027-04-06",
      taxYearEnd: "2028-04-05",
      taxYearMonths: [{ month: "2027-04", income: 500, spending: 75 }],
    };

    for (const day of [new Date(2027, 3, 3), new Date(2027, 3, 5)]) {
      const tax = buildLedgerSeries(summaryBeforeFlip, "tax-year", "inc", day);
      expect(tax.totalIncome).toBe(300);
      expect(tax.totalSpending).toBe(40);
      expect(tax.rows[0].month).toBe("2026-04");
      expect(tax.rows[tax.rows.length - 1].month).toBe("2027-04");
    }

    for (const day of [new Date(2027, 3, 6), new Date(2027, 4, 10)]) {
      const tax = buildLedgerSeries(summaryAfterFlip, "tax-year", "inc", day);
      expect(tax.totalIncome).toBe(500);
      expect(tax.totalSpending).toBe(75);
      expect(tax.rows[0].month).toBe("2027-04");
    }

    const cal = buildLedgerSeries(
      summaryAfterFlip,
      "year",
      "inc",
      new Date(2027, 3, 6),
    );
    expect(cal.totalIncome).toBe(700);
    expect(cal.totalSpending).toBe(115);
  });
});
