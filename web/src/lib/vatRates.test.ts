import { describe, expect, it } from "vitest";
import { rateHistory, ratesOn } from "./vatRates";

const start = [
  { band: "Standard", percent: 20, from: "2000-01-01", setBy: null },
  { band: "Reduced", percent: 5, from: "2000-01-01", setBy: null },
];

describe("earlier VAT rates", () => {
  it("says what a rate was until the day before it changed", () => {
    expect(
      rateHistory([
        ...start,
        { band: "Standard", percent: 17.5, from: "2027-04-01", setBy: "Sam" },
      ]),
    ).toEqual([
      "The standard rate was 20% until 31 March 2027. Sam changed it to 17.5% on 1 April 2027.",
    ]);
  });

  it("says a second change on one day was from the first, not that it was the rate the day before", () => {
    expect(
      rateHistory([
        ...start,
        { band: "Standard", percent: 71.5, from: "2027-04-01", setBy: "Sam" },
        { band: "Standard", percent: 17.5, from: "2027-04-01", setBy: "Sam" },
      ]),
    ).toEqual([
      "Sam changed the standard rate again on 1 April 2027, from 71.5% to 17.5%.",
      "The standard rate was 20% until 31 March 2027. Sam changed it to 71.5% on 1 April 2027.",
    ]);
  });

  it("keeps every sentence when a rate goes there and back on one day", () => {
    const history = rateHistory([
      ...start,
      { band: "Standard", percent: 17.5, from: "2027-04-01", setBy: "Sam" },
      { band: "Standard", percent: 20, from: "2027-04-01", setBy: "Sam" },
      { band: "Standard", percent: 17.5, from: "2027-04-01", setBy: "Sam" },
    ]);
    expect(history).toHaveLength(3);
  });

  it("leaves out the starting rates", () => {
    expect(rateHistory(start)).toEqual([]);
  });
});

describe("ratesOn", () => {
  const fallback = { standard: 20, reduced: 5 };

  it("picks the latest change on or before the day for each band", () => {
    const changes = [
      {
        band: "Standard",
        percent: 17.5,
        from: "2000-01-01",
        setAt: "2000-01-01T00:00:00Z",
      },
      {
        band: "Reduced",
        percent: 5,
        from: "2000-01-01",
        setAt: "2000-01-01T00:00:00Z",
      },
      {
        band: "Standard",
        percent: 20,
        from: "2011-01-04",
        setAt: "2011-01-04T09:00:00Z",
      },
      {
        band: "Reduced",
        percent: 8,
        from: "2027-04-01",
        setAt: "2027-04-01T09:00:00Z",
      },
    ];

    expect(ratesOn(changes, "2010-06-01", fallback)).toEqual({
      standard: 17.5,
      reduced: 5,
    });
    expect(ratesOn(changes, "2011-01-04", fallback)).toEqual({
      standard: 20,
      reduced: 5,
    });
    expect(ratesOn(changes, "2027-04-01", fallback)).toEqual({
      standard: 20,
      reduced: 8,
    });
  });

  it("uses the earliest change when the day is before the first change", () => {
    const changes = [
      {
        band: "Standard",
        percent: 17.5,
        from: "2010-01-01",
        setAt: "2010-01-01T09:00:00Z",
      },
      {
        band: "Standard",
        percent: 20,
        from: "2011-01-04",
        setAt: "2011-01-04T09:00:00Z",
      },
      {
        band: "Reduced",
        percent: 5,
        from: "2010-01-01",
        setAt: "2010-01-01T09:00:00Z",
      },
    ];

    expect(ratesOn(changes, "2009-12-31", fallback)).toEqual({
      standard: 17.5,
      reduced: 5,
    });
  });

  it("breaks same-day ties by setAt, including microseconds, and then list order (id)", () => {
    const sameDay = [
      {
        band: "Standard",
        percent: 15,
        from: "2026-04-01",
        setAt: "2026-04-01T10:00:00.000001Z",
      },
      {
        band: "Standard",
        percent: 17.5,
        from: "2026-04-01",
        setAt: "2026-04-01T10:00:00.000002Z",
      },
      {
        band: "Reduced",
        percent: 5,
        from: "2026-04-01",
        setAt: "2026-04-01T10:00:00Z",
      },
      {
        band: "Reduced",
        percent: 6,
        from: "2026-04-01",
        setAt: "2026-04-01T10:00:00Z",
      },
    ];

    // On or after the day: latest setAt wins, then later entry (higher id) wins.
    expect(ratesOn(sameDay, "2026-04-01", fallback)).toEqual({
      standard: 17.5,
      reduced: 6,
    });

    // Before the first change: earliest setAt wins, and an exact setAt tie goes to the later entry (higher id).
    expect(ratesOn(sameDay, "2025-01-01", fallback)).toEqual({
      standard: 15,
      reduced: 6,
    });
  });

  it("falls back when a band has no changes or no day is given", () => {
    expect(ratesOn([], "2026-10-01", fallback)).toEqual(fallback);
    expect(
      ratesOn(
        [{ band: "Standard", percent: 17.5, from: "2000-01-01" }],
        "",
        fallback,
      ),
    ).toEqual(fallback);
  });
});
