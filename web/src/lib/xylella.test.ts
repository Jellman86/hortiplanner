import { describe, expect, it } from "vitest";
import { isHighRiskXylellaHost, tryDetermineXylellaHost } from "./xylella";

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

describe("automatic Xylella host lookup from botanical name", () => {
  it("returns true for whole high-risk genera and regulated species", () => {
    expect(tryDetermineXylellaHost("Coffea arabica")).toBe(true);
    expect(tryDetermineXylellaHost("Lavandula angustifolia")).toBe(true);
    expect(tryDetermineXylellaHost("Lavandula sp.")).toBe(true);
    expect(tryDetermineXylellaHost("Rosmarinus officinalis")).toBe(true);
    expect(tryDetermineXylellaHost("Salvia rosmarinus")).toBe(true);
    expect(tryDetermineXylellaHost("Prunus dulcis")).toBe(true);
    expect(tryDetermineXylellaHost("Olea europaea")).toBe(true);
    expect(tryDetermineXylellaHost("Nerium oleander")).toBe(true);
    expect(tryDetermineXylellaHost("Polygala myrtifolia")).toBe(true);
  });

  it("returns false for clear non-host binomials and non-partially-regulated sp. genera", () => {
    expect(tryDetermineXylellaHost("Solanum lycopersicum")).toBe(false);
    expect(tryDetermineXylellaHost("Salvia officinalis")).toBe(false);
    expect(tryDetermineXylellaHost("Prunus avium")).toBe(false);
    expect(tryDetermineXylellaHost("Rudbeckia sp.")).toBe(false);
  });

  it("returns null when botanical name is missing, single-word or an ambiguous partially regulated genus", () => {
    expect(tryDetermineXylellaHost(null)).toBeNull();
    expect(tryDetermineXylellaHost("")).toBeNull();
    expect(tryDetermineXylellaHost("Rudbeckia")).toBeNull();
    expect(tryDetermineXylellaHost("Salvia sp.")).toBeNull();
    expect(tryDetermineXylellaHost("Prunus sp.")).toBeNull();
    expect(tryDetermineXylellaHost("Olea sp.")).toBeNull();
    expect(tryDetermineXylellaHost("Nerium sp.")).toBeNull();
    expect(tryDetermineXylellaHost("Polygala sp.")).toBeNull();
  });
});
