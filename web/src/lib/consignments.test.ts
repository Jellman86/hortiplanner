import { describe, expect, it } from "vitest";
import {
  consignmentProblem,
  dateChangeWords,
  kindChoices,
  overdrawn,
  packagesReady,
  passportsLeft,
  recipientMismatchWarning,
} from "./consignments";

describe("consignments", () => {
  it("says who changed the date sent, from what to what, and why", () => {
    const words = dateChangeWords(
      {
        before: "2026-12-20",
        after: "2026-12-21",
        changedAt: "2026-12-22T10:00:00Z",
        changedBy: "Sam Fielding",
        reason: "The courier came a day late",
      },
      new Date("2026-12-28T12:00:00Z"),
    );
    expect(words).toMatch(/^Sam Fielding changed it from .*20 Dec to .*21 Dec/);
    expect(words).toMatch(/Reason: The courier came a day late$/);
  });

  it("needs a passport for trade and distance sales only", () => {
    expect(
      kindChoices
        .filter((choice) => choice.needed)
        .map((choice) => choice.kind),
    ).toEqual(["TradeSale", "DistanceSale"]);
  });

  it("finds a tray asked for more than it holds across packages", () => {
    const holds = (tray: string) => (tray === "a" ? 10 : 5);
    expect(
      overdrawn(
        [
          [{ tray: "a", quantity: 6 }],
          [
            { tray: "a", quantity: 5 },
            { tray: "b", quantity: 5 },
          ],
        ],
        holds,
      ),
    ).toEqual(["a"]);
    expect(overdrawn([[{ tray: "a", quantity: 10 }]], holds)).toEqual([]);
  });

  it("is ready only when every package has trays with plants", () => {
    expect(packagesReady([[{ tray: "a", quantity: 1 }]])).toBe(true);
    expect(packagesReady([[{ tray: "a", quantity: 1 }], []])).toBe(false);
    expect(packagesReady([[{ tray: "", quantity: 1 }]])).toBe(false);
    expect(packagesReady([[{ tray: "a", quantity: 0 }]])).toBe(false);
  });

  it("says why it wasn't recorded", () => {
    expect(consignmentProblem(409, "TooMany")).toMatch(/doesn't hold/);
    expect(consignmentProblem(409, "PlantHealthHold")).toMatch(
      /plant health hold/,
    );
    expect(consignmentProblem(409, "AuthorisationUnconfirmed")).toMatch(
      /authorisation is current/,
    );
    expect(consignmentProblem(400)).toMatch(/Say who/);
  });

  it("counts the passports still to issue", () => {
    expect(
      passportsLeft({
        passportNeeded: true,
        packages: 3,
        packagesPassported: 1,
      }),
    ).toBe(2);
    expect(
      passportsLeft({
        passportNeeded: false,
        packages: 3,
        packagesPassported: 0,
      }),
    ).toBe(0);
  });

  it("warns without blocking when invoiced lines belong to a different customer", () => {
    const invoiced = [
      {
        invoiceLineId: "line-1",
        invoiceNumber: 12,
        customerId: "cust-a",
        customerName: "Oakwood Garden Centre",
      },
      {
        invoiceLineId: "line-2",
        invoiceNumber: 15,
        customerId: "cust-b",
        customerName: "Brookside Nursery",
      },
    ];

    expect(
      recipientMismatchWarning(
        [[{ tray: "invoice:line-1", quantity: 5 }]],
        invoiced,
        { customerId: "cust-a", name: "Oakwood Garden Centre" },
      ),
    ).toBeNull();

    expect(
      recipientMismatchWarning(
        [[{ tray: "invoice:line-1", quantity: 5 }]],
        invoiced,
        { customerId: "cust-b", name: "Brookside Nursery" },
      ),
    ).toMatch(
      /Invoice 12 is billed to Oakwood Garden Centre rather than Brookside Nursery/,
    );

    expect(
      recipientMismatchWarning(
        [[{ tray: "invoice:line-1", quantity: 5 }]],
        invoiced,
        { customerId: "", name: "Third Party Site" },
      ),
    ).toMatch(/Third Party Site/);

    expect(
      recipientMismatchWarning(
        [
          [
            { tray: "invoice:line-1", quantity: 2 },
            { tray: "invoice:line-2", quantity: 2 },
          ],
        ],
        invoiced,
        { customerId: "", name: "" },
      ),
    ).toMatch(/different customers/);
  });
});
