import { describe, expect, it } from "vitest";
import { isHighRiskXylellaHost } from "./xylella";

describe("Xylella high-risk host detection", () => {
  it("flags regulated genera and species by botanical name", () => {
    expect(isHighRiskXylellaHost("Lavandula angustifolia", "Lavender")).toBe(
      true,
    );
    expect(isHighRiskXylellaHost("Lavandula sp.", "Lavenders")).toBe(true);
    expect(isHighRiskXylellaHost("Salvia rosmarinus", "Rosemary")).toBe(true);
    expect(isHighRiskXylellaHost("Prunus dulcis", "Almond")).toBe(true);
    expect(isHighRiskXylellaHost("Olea europaea", "Olive")).toBe(true);
    expect(isHighRiskXylellaHost("Nerium oleander", "Oleander")).toBe(true);
    expect(isHighRiskXylellaHost("Polygala myrtifolia", "Polygala")).toBe(true);
  });

  it("ignores non-high-risk ornamentals and food plants", () => {
    expect(isHighRiskXylellaHost("Rudbeckia hirta", "Black-eyed Susan")).toBe(
      false,
    );
    expect(isHighRiskXylellaHost("Salvia nemorosa", "Sage")).toBe(false);
    expect(isHighRiskXylellaHost("Prunus avium", "Sweet cherry")).toBe(false);
    expect(isHighRiskXylellaHost("Solanum lycopersicum", "Tomato")).toBe(false);
  });

  it("falls back to common-name hints only when botanical name is missing", () => {
    expect(isHighRiskXylellaHost(null, "French lavender")).toBe(true);
    expect(isHighRiskXylellaHost("", "Rosemary")).toBe(true);
    expect(isHighRiskXylellaHost(undefined, "Cosmos")).toBe(false);
  });
});
