import { afterEach, describe, expect, it } from "vitest";
import { ALL_LOCALE_CODES, i18n } from "./i18n";
import {
  buildSeedLinePlantDraft,
  defaultVatBandForCategory,
  isConditionalCulinaryHerb,
  plantCategories,
  plantCategoryToStore,
  plantCategoryWord,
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

  it("identifies culinary herbs with conditional zero-rating", () => {
    expect(
      isConditionalCulinaryHerb("English Lavender", "Lavandula angustifolia"),
    ).toBe(true);
    expect(isConditionalCulinaryHerb("Sweet Bay", "Laurus nobilis")).toBe(true);
    expect(isConditionalCulinaryHerb("Roman Chamomile")).toBe(true);
    expect(isConditionalCulinaryHerb("Hyssop", "Hyssopus officinalis")).toBe(
      true,
    );
    expect(isConditionalCulinaryHerb("Lemon balm", "Melissa officinalis")).toBe(
      true,
    );
    expect(isConditionalCulinaryHerb("Basil", "Ocimum basilicum")).toBe(false);
    expect(isConditionalCulinaryHerb("Tomato", "Solanum lycopersicum")).toBe(
      false,
    );
  });
});

describe("plant categories in the person's own language", () => {
  afterEach(() => i18n._useForTest("en"));

  it("leaves English exactly as it was stored or typed", async () => {
    await i18n._useForTest("en");
    expect(plantCategoryWord("perennial")).toBe("perennial");
    expect(plantCategoryToStore(" Vegetable ")).toBe(" Vegetable ");
  });

  it("shows our own categories translated and keeps the nursery's own words", async () => {
    await i18n._useForTest("de");
    expect(plantCategoryWord("Perennial")).toBe("Staude");
    expect(plantCategoryWord("Patio favourites")).toBe("Patio favourites");
  });

  it("stores one word for each category in every language, so the VAT rate still follows it", async () => {
    for (const code of ALL_LOCALE_CODES) {
      await i18n._useForTest(code);
      for (const category of plantCategories) {
        expect(plantCategoryToStore(plantCategoryWord(category)), code).toBe(
          category,
        );
      }
    }
    await i18n._useForTest("de");
    expect(defaultVatBandForCategory(plantCategoryToStore("gemüse"))).toBe(
      "Zero",
    );
    expect(plantCategoryToStore("Kübelpflanze")).toBe("Kübelpflanze");
  });
});
