import { afterEach, describe, expect, it, vi } from "vitest";
import {
  costDay,
  entrySentence,
  firstOf,
  halfOf,
  missingCostWords,
  perPlantSentences,
  potsSentences,
  soFarSentence,
  takingsSentences,
  materialSentence,
  readMoney,
  replacedParts,
  replacedSentence,
  rowName,
  supersededSentence,
  vatSentence,
  type CostEntry,
  type Costing,
} from "./costs";

const entry = (overrides: Partial<CostEntry> = {}): CostEntry => ({
  id: "a",
  kind: "Material",
  answer: "Amount",
  amountPaid: 2.99,
  includesVat: true,
  vatBand: "Standard",
  vatRate: 20,
  vatSaid: false,
  cost: { withVat: 2.99, beforeVat: 2.49 },
  note: null,
  addedBy: "Alex Moss",
  occurredAt: "2026-03-03T10:00:00Z",
  addedAt: "2026-03-03T10:00:00Z",
  replaced: false,
  replacesId: null,
  ...overrides,
});

const costing = (overrides: Partial<Costing> = {}): Costing => ({
  batchId: "b",
  traceabilityCode: "B000001",
  source: "SeedLot",
  plantVatBand: "Standard",
  vatRegistered: false,
  counts: "WithVat",
  material: {
    state: "NoAnswer",
    cost: null,
    entry: null,
    purchase: null,
    superseded: null,
  },
  others: [],
  pots: null,
  total: null,
  perPlant: {
    alive: 40,
    lost: 0,
    adjusted: 0,
    notCounted: false,
    allLost: false,
    each: null,
    lostValue: null,
  },
  takings: {
    invoiced: 0,
    invoiceTakings: { withVat: 0, beforeVat: 0 },
    fromTrays: 0,
    trayTakings: { withVat: 0, beforeVat: 0 },
    noPrice: 0,
    total: { withVat: 0, beforeVat: 0 },
    sold: 0,
  },
  history: [],
  standardRate: 20,
  reducedRate: 5,
  ...overrides,
});

const march = new Date("2026-06-01T12:00:00Z");

describe("reading a typed cost", () => {
  it("takes pounds and pence, with or without the pound sign", () => {
    expect(readMoney("2.99")).toBe(2.99);
    expect(readMoney(" £2.5 ")).toBe(2.5);
    expect(readMoney("£ 3")).toBe(3);
    expect(readMoney("0")).toBe(0);
  });

  it("refuses anything else", () => {
    expect(readMoney("")).toBeNull();
    expect(readMoney("2.999")).toBeNull();
    expect(readMoney("two pounds")).toBeNull();
    expect(readMoney("-1")).toBeNull();
    expect(readMoney("1,000")).toBeNull();
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("the words for a cost", () => {
  it("names the day, with the year only when it isn't this one", () => {
    expect(costDay("2026-03-03T10:00:00Z", march)).toBe("3 March");
    expect(costDay("2025-03-03T10:00:00Z", march)).toBe("3 March 2025");
  });

  it("says when the VAT was assumed, and when it was said", () => {
    expect(vatSentence(entry(), "seed")).toBe(
      "Nobody has said how much of it was VAT, so it's taken as including VAT at 20%.",
    );
    expect(vatSentence(entry({ vatRate: 0, vatBand: "Zero" }), "seed")).toBe(
      "This plant has no VAT on it, so the seed is taken as having none either.",
    );
    expect(vatSentence(entry({ vatSaid: true }), "seed")).toBe(
      "You said it included VAT at 20%.",
    );
    expect(
      vatSentence(
        entry({ vatSaid: true, includesVat: false, amountPaid: 2.49 }),
        "seed",
      ),
    ).toBe(
      "You said £2.49 was the price before VAT, and VAT at 20% was added.",
    );
    expect(vatSentence(entry({ vatSaid: true, vatRate: 0 }), "seed")).toBe(
      "You said there was no VAT on it, so both figures are the same.",
    );
  });

  it("names who first added a cost, however often its VAT was changed since", () => {
    // A day is only given its year once that year is over.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-10T10:00:00Z"));
    const first = entry({ id: "1", replaced: true });
    const second = entry({
      id: "2",
      replacesId: "1",
      vatSaid: true,
      addedBy: "Sam Fielding",
      addedAt: "2026-03-05T10:00:00Z",
    });

    expect(firstOf(second, [first, second])).toBe(first);
    expect(entrySentence(second, [first, second], "seed")).toMatch(
      /^Alex Moss added the cost of the seed on 3 March\. You said it included VAT at 20%\.$/,
    );

    vi.setSystemTime(new Date("2027-01-02T10:00:00Z"));
    expect(entrySentence(second, [first, second], "seed")).toContain(
      "on 3 March 2026.",
    );
  });

  it("names the row by what the batch started from", () => {
    expect(rowName(null, "SeedLot")).toBe("Seed");
    expect(rowName(null, "BoughtIn")).toBe("Plants");
    expect(
      rowName(entry({ kind: "Other", note: "slug pellets" }), "SeedLot"),
    ).toBe("Something else: slug pellets");
  });

  it("says where the seed or plants' cost comes from when nobody typed one", () => {
    const shared = (equally: boolean) =>
      materialSentence(
        costing({
          material: {
            ...costing().material,
            state: "Purchase",
            purchase: {
              purchaseId: "p",
              supplier: "Example Seeds",
              purchasedOn: "2026-03-03",
              shared: true,
              equally,
              otherBatches: true,
              seedRemaining: false,
              share: { withVat: 1, beforeVat: 1 },
            },
          },
        }),
      );
    expect(shared(false)).toMatch(
      /^The seed is from the supplier invoice from Example Seeds on 3 March( 2026)?, which gives the cost and its VAT\. Other batches were started from the same supplier invoice, so this is this batch's share of the cost, by how many plants each one started with\.$/,
    );
    expect(shared(true)).toMatch(
      /so the cost is shared equally between them, because one was sown without a count\.$/,
    );
    expect(materialSentence(costing())).toBe(
      "Nobody has said what the seed for this batch cost, so we can't work out what the batch has cost.",
    );
    expect(
      materialSentence(
        costing({
          source: "Cuttings",
          material: { ...costing().material, state: "Cuttings" },
        }),
      ),
    ).toBe("These were cuttings taken here, so they cost nothing to buy.");
    expect(
      materialSentence(
        costing({
          source: "BoughtIn",
          material: {
            ...costing().material,
            state: "Purchase",
            purchase: {
              purchaseId: "p",
              supplier: "Example Plugs",
              purchasedOn: "2026-03-03",
              shared: false,
              equally: false,
              otherBatches: false,
              seedRemaining: false,
              share: { withVat: 18, beforeVat: 15 },
            },
          },
        }),
      ),
    ).toMatch(
      /^The plants are from the supplier invoice from Example Plugs on 3 March( 2026)?, which gives the cost and its VAT\.$/,
    );
  });

  it("keeps earlier answers in words, saying what VAT was in them", () => {
    expect(replacedSentence(entry({ amountPaid: 2.5 }))).toMatch(
      /^Replaced: £2\.50 including VAT at 20%, added by Alex Moss on 3 March( 2026)?\.$/,
    );
    expect(
      replacedSentence(entry({ includesVat: false, vatSaid: true })),
    ).toMatch(/^Replaced: £2\.99 before VAT at 20%, added by/);
    expect(replacedSentence(entry({ vatRate: 0 }))).toMatch(
      /^Replaced: £2\.99 with no VAT, added by/,
    );
    const slugs = entry({
      id: "s",
      kind: "Other",
      amountPaid: 3,
      note: "slug pellets",
    });
    expect(
      replacedParts(slugs, [
        slugs,
        entry({ id: "r", answer: "Removed", replacesId: "s" }),
      ])
        .map((part) => (part.struck ? `<s>${part.text}</s>` : part.text))
        .join(""),
    ).toMatch(
      /^Removed: <s>£3\.00 including VAT at 20%<\/s> for slug pellets, added by Alex Moss on 3 March( 2026)?\.$/,
    );
    expect(replacedSentence(entry({ answer: "Free" }))).toMatch(
      /^Replaced: Alex Moss said on 3 March( 2026)? that it cost nothing\.$/,
    );
    expect(replacedSentence(entry({ answer: "NotKnown" }))).toMatch(
      /^Replaced: Alex Moss said on 3 March( 2026)? that nobody knows what it cost\.$/,
    );
    expect(supersededSentence(entry())).toMatch(
      /^The supplier invoice now gives this batch's cost, so the £2\.99 typed in on 3 March( 2026)? is no longer counted\.$/,
    );
  });
});

describe("half a packet's price", () => {
  it("is worked out in pence, rounding a half penny up", () => {
    expect(halfOf(2.99)).toBe(1.5);
    expect(halfOf(1.15)).toBe(0.58);
    expect(halfOf(2.01)).toBe(1.01);
    expect(halfOf(2.55)).toBe(1.28);
    expect(halfOf(0.01)).toBe(0.01);
    expect(halfOf(4)).toBe(2);
  });
});

describe("a batch waiting for its cost", () => {
  const batch = (
    trays: string[],
    startedAt: string | null = "2026-03-03T10:00:00Z",
    source = "SeedLot",
  ) => ({
    batchId: "b",
    traceabilityCode: "B000042",
    plantId: "p",
    commonName: "Lavender",
    variety: "Hidcote",
    source: source as "SeedLot",
    hasPhoto: false,
    startedAt,
    trays,
    canLinkSource: true,
  });

  it("has a short name, and says when it started and where it is", () => {
    expect(missingCostWords(batch(["C000101"]), march)).toEqual({
      name: "Lavender 'Hidcote', batch B000042",
      detail: "It was sown on 3 March and is in tray C000101.",
    });
    expect(
      missingCostWords(batch(["C000101", "C000102", "C000103"]), march).detail,
    ).toBe(
      "It was sown on 3 March and is in trays C000101, C000102 and C000103.",
    );
    expect(
      missingCostWords(batch([], "2026-03-03T10:00:00Z", "BoughtIn"), march)
        .detail,
    ).toBe("It arrived on 3 March and isn't in a tray now.");
  });

  it("leaves out the day when there isn't one", () => {
    expect(missingCostWords(batch(["C000101"], null), march).detail).toBe(
      "It's in tray C000101.",
    );
    expect(missingCostWords(batch([], null), march).detail).toBe(
      "It isn't in a tray now.",
    );
  });
});

describe("what potting cost", () => {
  it("says how many plants went into each size, and what isn't counted", () => {
    expect(
      potsSentences({
        cost: { withVat: 8.4, beforeVat: 7 },
        lines: [
          {
            size: "9cm",
            plants: 20,
            each: { withVat: 0.42, beforeVat: 0.35 },
            cost: { withVat: 8.4, beforeVat: 7 },
          },
          {
            size: "1L",
            plants: 1,
            each: { withVat: 0.85, beforeVat: 0.7083 },
            cost: { withVat: 0.85, beforeVat: 0.7083 },
          },
        ],
        withoutAllowance: ["2L", "3L"],
        unsizedPlants: 4,
      }),
    ).toEqual([
      "20 plants were potted into 9cm at £0.42 each with VAT, which is £0.35 before VAT.",
      "1 plant was potted into 1L at £0.85 with VAT, which is about £0.71 before VAT.",
      "Pots and compost for 2L and 3L aren't counted, because no cost of potting is set for those sizes.",
      "4 plants were potted with no pot size recorded, so their pots aren't counted.",
    ]);
  });

  it("calls a single size the whole row", () => {
    expect(
      potsSentences({
        cost: { withVat: 8.4, beforeVat: 7 },
        lines: [
          {
            size: "9cm",
            plants: 20,
            each: { withVat: 0.42, beforeVat: 0.35 },
            cost: { withVat: 8.4, beforeVat: 7 },
          },
        ],
        withoutAllowance: ["2L"],
        unsizedPlants: 0,
      }),
    ).toEqual([
      "That's 20 plants potted into 9cm at £0.42 each with VAT, which is £0.35 before VAT.",
      "Pots and compost for 2L aren't counted, because no cost of potting is set for that size.",
    ]);
  });
});

describe("what each plant has cost", () => {
  const priced = (
    perPlant: Partial<Costing["perPlant"]>,
    counts: Costing["counts"] = "WithVat",
    total = { withVat: 14.39, beforeVat: 11.99 },
  ) =>
    perPlantSentences(
      costing({
        counts,
        total,
        perPlant: { ...costing().perPlant, ...perPlant },
      }),
    );

  it("shares the cost between the plants still growing or sold, and says the lost share is already in it", () => {
    expect(
      priced({
        alive: 18,
        lost: 2,
        each: { withVat: 0.7994, beforeVat: 0.6661 },
        lostValue: { withVat: 1.14, beforeVat: 0.95 },
      }),
    ).toEqual([
      "18 plants are still growing or have been sold, so each one has cost about £0.80 with VAT, or about £0.67 before VAT.",
      "2 were lost. Between them they had cost about £1.14 with VAT, or about £0.95 before VAT. That's already counted in what each plant has cost.",
    ]);
    expect(
      priced({
        alive: 1,
        lost: 1,
        each: { withVat: 1.2, beforeVat: 1 },
        lostValue: { withVat: 0.57, beforeVat: 0.48 },
      }),
    ).toEqual([
      "1 plant is still growing or has been sold, so it has cost about £1.20 with VAT, or about £1.00 before VAT.",
      "1 was lost. It had cost about £0.57 with VAT, or about £0.48 before VAT. That's already counted in what each plant has cost.",
    ]);
  });

  it("puts the figures before VAT first once they're the ones that count", () => {
    expect(
      priced(
        {
          alive: 9,
          lost: 1,
          each: { withVat: 1.2, beforeVat: 1 },
          lostValue: { withVat: 1.2, beforeVat: 1 },
        },
        "BeforeVat",
      ),
    ).toEqual([
      "9 plants are still growing or have been sold, so each one has cost about £1.00 before VAT, or about £1.20 with VAT.",
      "1 was lost. It had cost about £1.00 before VAT, or about £1.20 with VAT. That's already counted in what each plant has cost.",
    ]);
    expect(priced({ alive: 0, lost: 10, allLost: true }, "BeforeVat")).toEqual([
      "Every plant in this batch was lost, so the whole cost was lost with them: £11.99 before VAT, or £14.39 with VAT.",
    ]);
  });

  it("says when every plant was lost, when none are left without all being lost, and when there's no count", () => {
    expect(priced({ alive: 0, lost: 10, allLost: true })).toEqual([
      "Every plant in this batch was lost, so the whole cost was lost with them: £14.39 with VAT, or £11.99 before VAT.",
    ]);
    expect(
      priced({
        alive: 0,
        lost: 10,
        adjusted: -30,
        lostValue: { withVat: 1.2, beforeVat: 1 },
      }),
    ).toEqual([
      "None of this batch's plants are left, so there are none to share the cost between.",
      "10 were lost. Between them they had cost about £1.20 with VAT, or about £1.00 before VAT.",
      "30 fewer were found at a stock count. They aren't counted as lost.",
    ]);
    expect(priced({ notCounted: true })).toEqual([
      "These plants haven't been counted yet, so the cost can't be shared out between them.",
    ]);
  });

  it("says what counts found, nothing spent, no total, and equal figures plainly", () => {
    expect(
      priced({
        alive: 45,
        adjusted: 5,
        each: { withVat: 0.1, beforeVat: 0.0833 },
      }),
    ).toEqual([
      "45 plants are still growing or have been sold, so each one has cost about £0.10 with VAT, or about £0.08 before VAT.",
      "5 more were found at a stock count than had been recorded, so they share the cost too.",
    ]);
    expect(
      priced({ alive: 40, each: { withVat: 0, beforeVat: 0 } }, "WithVat", {
        withVat: 0,
        beforeVat: 0,
      }),
    ).toEqual([
      "Nothing has been spent on this batch, so its plants have cost nothing.",
    ]);
    expect(perPlantSentences(costing())).toEqual([]);
    expect(
      priced(
        { alive: 40, each: { withVat: 0.07, beforeVat: 0.07 } },
        "WithVat",
        { withVat: 2.8, beforeVat: 2.8 },
      ),
    ).toEqual([
      "40 plants are still growing or have been sold, so each one has cost about £0.07, the same with VAT and before VAT.",
    ]);
  });
});

describe("what a batch has taken and made", () => {
  const sold = (
    takings: Partial<Costing["takings"]>,
    perPlant: Partial<Costing["perPlant"]> = {},
    counts: Costing["counts"] = "WithVat",
  ) =>
    costing({
      counts,
      total: { withVat: 14.39, beforeVat: 11.99 },
      perPlant: { ...costing().perPlant, alive: 18, ...perPlant },
      takings: { ...costing().takings, ...takings },
    });

  it("says what was sold on invoices and from trays, and what had no price", () => {
    expect(
      takingsSentences(
        sold({
          invoiced: 6,
          invoiceTakings: { withVat: 21, beforeVat: 21 },
          fromTrays: 4,
          trayTakings: { withVat: 18, beforeVat: 18 },
          noPrice: 2,
        }),
      ),
    ).toEqual([
      "6 were sold on invoices for £21.00.",
      "4 were sold from the tray for £18.00.",
      "2 more were sold from the tray with no price recorded, so they aren't in the takings.",
    ]);
    expect(takingsSentences(sold({}))).toEqual([
      "Nothing from this batch has been sold yet.",
    ]);
  });

  it("says what it has made so far, or lost, with how many are still to sell", () => {
    expect(
      soFarSentence(sold({ total: { withVat: 39, beforeVat: 39 }, sold: 10 })),
    ).toBe(
      "It has taken £39.00 and cost £14.39 with VAT, so it has made £24.61 so far, with 8 plants still to sell.",
    );
    expect(
      soFarSentence(sold({ total: { withVat: 4.5, beforeVat: 4.5 }, sold: 4 })),
    ).toBe(
      "So far it has cost £14.39 with VAT and taken £4.50, with 14 plants still to sell.",
    );
    expect(
      soFarSentence(
        sold(
          { total: { withVat: 39, beforeVat: 32.5 }, sold: 10 },
          {},
          "BeforeVat",
        ),
      ),
    ).toBe(
      "It has taken £32.50 and cost £11.99, both before VAT, so it has made £20.51 so far, with 8 plants still to sell.",
    );
  });

  it("adds up as shown, and says nothing sold, nothing spent and broke even plainly", () => {
    // Taken £9.996 and cost £5.004 show as £10.00 and £5.00, so it made £5.00, not £4.99.
    expect(
      soFarSentence({
        ...sold({ total: { withVat: 9.996, beforeVat: 9.996 }, sold: 10 }),
        total: { withVat: 5.004, beforeVat: 5.004 },
      }),
    ).toBe(
      "It has taken £10.00 and cost £5.00 with VAT, so it has made £5.00 so far, with 8 plants still to sell.",
    );
    expect(soFarSentence(sold({}))).toBe(
      "It has cost £14.39 with VAT so far, with 18 plants still to sell.",
    );
    expect(
      soFarSentence({
        ...sold({ total: { withVat: 18, beforeVat: 18 }, sold: 10 }),
        total: { withVat: 0, beforeVat: 0 },
      }),
    ).toBe(
      "It has taken £18.00 and cost nothing, so it has made £18.00 so far, with 8 plants still to sell.",
    );
    expect(
      soFarSentence({ ...sold({}), total: { withVat: 0, beforeVat: 0 } }),
    ).toBe("");
    expect(
      soFarSentence(
        sold({ total: { withVat: 14.39, beforeVat: 14.39 }, sold: 18 }),
      ),
    ).toBe(
      "This batch has finished. It took £14.39 and cost £14.39 with VAT, so it broke even.",
    );
    expect(
      soFarSentence(
        sold(
          { total: { withVat: 4.5, beforeVat: 3.75 }, sold: 4 },
          {},
          "BeforeVat",
        ),
      ),
    ).toBe(
      "So far it has cost £11.99 and taken £3.75, both before VAT, with 14 plants still to sell.",
    );
    expect(
      takingsSentences(
        sold({ invoiced: 1, invoiceTakings: { withVat: 3.5, beforeVat: 3.5 } }),
      ),
    ).toEqual(["1 was sold on an invoice for £3.50."]);
    expect(takingsSentences(sold({ noPrice: 1 }))).toEqual([
      "1 was sold from the tray with no price recorded, so it isn't in the takings.",
    ]);
  });

  it("says when a batch has finished", () => {
    expect(
      soFarSentence(sold({ total: { withVat: 81, beforeVat: 81 }, sold: 18 })),
    ).toBe(
      "This batch has finished. It took £81.00 and cost £14.39 with VAT, so it made £66.61.",
    );
    expect(
      soFarSentence(sold({ total: { withVat: 9, beforeVat: 9 }, sold: 18 })),
    ).toBe(
      "This batch has finished. It took £9.00 and cost £14.39 with VAT, so it lost £5.39.",
    );
  });
});
