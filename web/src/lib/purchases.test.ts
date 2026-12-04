import { describe, expect, it } from "vitest";
import {
  filterAndSortPurchases,
  hasSeedItems,
  purchaseItemSummary,
  supplierInitials,
  type Purchase,
} from "./purchases";

const makePurchase = (overrides: Partial<Purchase> = {}): Purchase => ({
  id: "p-1",
  supplierId: "s-1",
  supplierName: "Hillside Seeds",
  purchasedOn: "2026-12-01",
  reference: "INV-100",
  notes: null,
  paidOn: null,
  voided: false,
  netTotal: 10,
  vatTotal: 2,
  supplierHasLogo: false,
  receiptIds: [],
  receipts: [],
  lines: [
    {
      id: "l-1",
      description: "Tomato Sungold",
      quantity: 1,
      netCost: 10,
      vat: 2,
      batchCount: 0,
      isPlants: true,
      kind: "Seed",
    },
  ],
  ...overrides,
});

describe("purchases helpers", () => {
  it("summarises purchase lines cleanly by kind", () => {
    expect(
      purchaseItemSummary([
        { kind: "Seed" },
        { kind: "Seed" },
        { kind: "Seed" },
        { kind: "Seed" },
        { kind: "Seed" },
        { kind: "Seed" },
      ]),
    ).toBe("6 items · 6 seed");

    expect(
      purchaseItemSummary([
        { kind: "Plants" },
        { kind: "Plants" },
        { kind: "Sundries" },
      ]),
    ).toBe("3 items · 2 plants, 1 sundry");

    expect(purchaseItemSummary([{ kind: "Plants" }])).toBe("1 item · 1 plant");
  });

  it("filters by unpaid, seed and text query and sorts by date, supplier or total", () => {
    const a = makePurchase({
      id: "a",
      supplierName: "Chiltern Seeds",
      purchasedOn: "2026-11-20",
      netTotal: 50,
      vatTotal: 10,
      paidOn: "2026-11-25",
    });
    const b = makePurchase({
      id: "b",
      supplierName: "Abbey Compost",
      purchasedOn: "2026-12-02",
      netTotal: 20,
      vatTotal: 4,
      paidOn: null,
      lines: [
        {
          id: "l-2",
          description: "Peat-free compost",
          quantity: 10,
          netCost: 20,
          vat: 4,
          batchCount: 0,
          isPlants: false,
          kind: "Sundries",
        },
      ],
    });
    const c = makePurchase({
      id: "c",
      supplierName: "Bells Nursery",
      purchasedOn: "2026-12-03",
      netTotal: 100,
      vatTotal: 20,
      paidOn: null,
    });

    expect(hasSeedItems(a)).toBe(true);
    expect(hasSeedItems(b)).toBe(false);

    expect(
      filterAndSortPurchases([a, b, c], {
        query: "",
        unpaidOnly: true,
        seedOnly: true,
        sortBy: "date",
        sortDir: "desc",
      }).map((item) => item.id),
    ).toEqual(["c"]);

    expect(
      filterAndSortPurchases([a, b, c], {
        query: "",
        unpaidOnly: false,
        seedOnly: false,
        sortBy: "supplier",
        sortDir: "asc",
      }).map((item) => item.id),
    ).toEqual(["b", "c", "a"]);

    expect(
      filterAndSortPurchases([a, b, c], {
        query: "",
        unpaidOnly: false,
        seedOnly: false,
        sortBy: "total",
        sortDir: "desc",
      }).map((item) => item.id),
    ).toEqual(["c", "a", "b"]);

    expect(
      filterAndSortPurchases([a, b, c], {
        query: "compost",
        unpaidOnly: false,
        seedOnly: false,
        sortBy: "date",
        sortDir: "desc",
      }).map((item) => item.id),
    ).toEqual(["b"]);
  });

  it("extracts crisp supplier initials", () => {
    expect(supplierInitials("Hillside Plants")).toBe("HP");
    expect(supplierInitials("The Seed Co")).toBe("SC");
    expect(supplierInitials("Chiltern")).toBe("CH");
  });
});
