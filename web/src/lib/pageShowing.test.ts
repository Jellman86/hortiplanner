import { expect, it } from "vitest";
import {
  lifecyclesShowing,
  productionShowing,
  purchasePage,
  purchasesShowing,
  seedStockShowing,
} from "./pageShowing";

it("describes the seed store's visible filters and leaves its default implicit", () => {
  expect(
    seedStockShowing({
      filter: "needs-checking",
      location: "Shed",
      query: "salvia",
    }),
  ).toBe("Filtered to needs checking, in Shed, searching 'salvia'");
  expect(
    seedStockShowing({ filter: "in-stock", location: "", query: "" }),
  ).toBeNull();
});

it("uses the words on the screen for stages and filters", () => {
  expect(
    lifecyclesShowing({
      stage: "ready",
      gapsOnly: true,
      includeFinished: false,
      query: "",
    }),
  ).toBe("Filtered to ready to sell, with gaps in their records");
  expect(
    lifecyclesShowing({
      stage: "all",
      gapsOnly: false,
      includeFinished: false,
      query: "",
      place: "Greenhouse 2",
    }),
  ).toBe("Filtered to growing in Greenhouse 2 and the places inside it");
  expect(
    productionShowing({
      text: "",
      place: "Bench 2",
      supplier: "",
      purpose: "",
      stage: "PottedOn",
    }),
  ).toBe("Filtered to potted on, in Bench 2");
  expect(
    purchasesShowing({
      shared: true,
      query: " compost ",
      unpaidOnly: true,
      seedOnly: true,
      showVoided: false,
    }),
  ).toBe(
    "Filtered to unpaid supplier invoices, seed supplier invoices, searching 'compost'",
  );
});

it("says nothing about a purchase the owner doesn't share with Ask Hortiplanner", () => {
  expect(purchasePage("Example Seeds (3 Mar 2026)", true)).toBe(
    "Example Seeds (3 Mar 2026)",
  );
  expect(purchasePage("Example Seeds (3 Mar 2026)", false)).toBe("Buying");
  expect(
    purchasesShowing({
      shared: false,
      query: "INV-0042",
      unpaidOnly: true,
      seedOnly: false,
      showVoided: false,
    }),
  ).toBeNull();
});
