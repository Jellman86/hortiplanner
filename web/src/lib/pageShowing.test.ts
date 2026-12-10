import { expect, it } from "vitest";
import {
  lifecyclesShowing,
  productionShowing,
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
      query: " compost ",
      unpaidOnly: true,
      seedOnly: true,
      showVoided: false,
    }),
  ).toBe("Filtered to unpaid purchases, seed purchases, searching 'compost'");
});
