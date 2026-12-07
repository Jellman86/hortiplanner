import { describe, expect, it } from "vitest";
import {
  batchSourceFor,
  purchaseLineKinds,
  startsBatches,
} from "./purchaseLines";

describe("purchase line kinds", () => {
  it("offers seed, plants and sundries in that order", () => {
    expect(purchaseLineKinds).toEqual(["Seed", "Plants", "Sundries"]);
  });

  it("lets seed and plants start batches, and seed starts a seed lot", () => {
    expect(startsBatches("Seed")).toBe(true);
    expect(startsBatches("Plants")).toBe(true);
    expect(startsBatches("Sundries")).toBe(false);
    expect(batchSourceFor("Seed")).toBe("SeedLot");
    expect(batchSourceFor("Plants")).toBe("BoughtIn");
  });
});
