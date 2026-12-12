import { describe, expect, it } from "vitest";
import {
  buildSeedLinePlantDraft,
  defaultVatBandForCategory,
  plantCategories,
  speciesLookupQuery,
  stripVarietyQuotes,
} from "./plantCreation";

describe("plantCreation helpers", () => {
  it("strips surrounding quotes from variety names while keeping internal apostrophes", () => {
    expect(stripVarietyQuotes("'Mammoth Mixed'")).toBe("Mammoth Mixed");
    expect(stripVarietyQuotes('"Sungold"')).toBe("Sungold");
    expect(stripVarietyQuotes("'Gardener's Delight'")).toBe(
      "Gardener's Delight",
    );
    expect(stripVarietyQuotes(null)).toBe("");
  });

  it("builds a pre-filled plant draft from parsed invoice seed suggestions", () => {
    const draft = buildSeedLinePlantDraft({
      description: "Sweet Pea 'Mammoth Mixed' 50 seeds",
      seedStockDescription: "Sweet Pea Mammoth Mixed",
      suggestedCommonName: "Sweet Pea",
      suggestedVariety: "'Mammoth Mixed'",
      suggestedCategory: "Climber",
      suggestedVatBand: "Standard",
      seedDetails: {
        plantQuery: "Sweet Pea Mammoth Mixed",
        seedsPerPacket: 50,
        packetSays: "50 seeds",
        sourceReference: null,
        sowBy: null,
        unsureFields: [],
        displayName: "Sweet Pea Mammoth Mixed",
        botanicalHint: "Lathyrus odoratus",
      },
    });

    expect(draft).toEqual({
      commonName: "Sweet Pea",
      variety: "Mammoth Mixed",
      botanicalName: "Lathyrus odoratus",
      category: "Climber",
      vatBand: "Standard",
    });
  });

  it("falls back to seed store description and Standard VAT when suggestions are absent", () => {
    const draft = buildSeedLinePlantDraft({
      description: "Custom Heirloom Bean 30 seeds",
      seedStockDescription: "Heirloom Bean",
    });

    expect(draft).toEqual({
      commonName: "Heirloom Bean",
      variety: "",
      botanicalName: "",
      category: "",
      vatBand: "Standard",
    });
  });

  it("prefers botanical name for species lookup when present", () => {
    expect(speciesLookupQuery("Sweet Pea", "Lathyrus odoratus")).toBe(
      "Lathyrus odoratus",
    );
    expect(speciesLookupQuery("Sweet Pea", "")).toBe("Sweet Pea");
    expect(plantCategories).toContain("Vegetable");
    expect(plantCategories).toContain("Climber");
  });

  it("picks sensible UK VAT defaults from plant category", () => {
    expect(defaultVatBandForCategory("Vegetable")).toBe("Zero");
    expect(defaultVatBandForCategory("Fruit")).toBe("Zero");
    expect(defaultVatBandForCategory("Herb")).toBe("Zero");
    expect(defaultVatBandForCategory("Annual")).toBe("Standard");
    expect(defaultVatBandForCategory(null)).toBe("Standard");
  });
});
