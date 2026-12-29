import { describe, expect, it } from "vitest";
import {
  evaluateSeedPassport,
  hasRegulatedSeedHint,
  isReviewSeedSpecies,
  promptForSeedPassport,
} from "./seedPassport";

describe("evaluateSeedPassport", () => {
  it("requires a passport for all GB regulated seed genera and species", () => {
    const regulated: Array<[string, string | null]> = [
      ["Capsicum annuum", "Sweet pepper"],
      ["Capsicum chinense", "Habanero chilli"],
      ["Castanea sativa", "Sweet chestnut"],
      ["Helianthus annuus", "Sunflower"],
      ["Allium cepa", "Onion"],
      ["Allium porrum", "Leek"],
      ["Brassica napus", "Swede"],
      ["Brassica rapa", "Turnip"],
      ["Glycine max", "Soya bean"],
      ["Linum usitatissimum", "Flax"],
      ["Medicago sativa", "Lucerne"],
      ["Phaseolus coccineus", "Runner bean"],
      ["Phaseolus vulgaris", "French bean"],
      ["Pisum sativum", "Garden pea"],
      ["Sinapis alba", "White mustard"],
      ["Solanum lycopersicum", "Tomato"],
      ["Lycopersicon esculentum", "Tomato"],
      ["Solanum tuberosum", "Potato"],
    ];

    for (const [botanical, common] of regulated) {
      expect(evaluateSeedPassport(botanical, common)).toBe("Required");
      expect(promptForSeedPassport(botanical, common)).toBe(true);
    }
  });

  it("flags explicit passport markers and regulated botanical names in descriptions", () => {
    expect(
      evaluateSeedPassport(null, null, "(PP A:Solanum lycopersicum)"),
    ).toBe("Required");
    expect(
      evaluateSeedPassport(
        null,
        "Sunflower",
        "(PP A.Helianthus annuus B.GB40557 C.Lot D.GB)",
      ),
    ).toBe("Required");
    expect(evaluateSeedPassport(null, null, "(PLANT PASSPORT GB 40557)")).toBe(
      "Required",
    );
    expect(
      evaluateSeedPassport(null, null, "Tomato Moneymaker PPPORT 12"),
    ).toBe("Required");
    expect(evaluateSeedPassport(null, null, "Onion Bedfordshire PPP")).toBe(
      "Required",
    );
    expect(
      evaluateSeedPassport(null, null, "Helianthus annuus Giant 50 seeds"),
    ).toBe("Required");
    expect(
      promptForSeedPassport(null, null, "(PP A:Solanum lycopersicum)"),
    ).toBe(true);
  });

  it("marks review species and unresolved partially regulated genera as NeedsReview", () => {
    expect(isReviewSeedSpecies("Vicia faba")).toBe(true);
    expect(evaluateSeedPassport("Vicia faba", "Broad bean")).toBe(
      "NeedsReview",
    );
    expect(promptForSeedPassport("Vicia faba", "Broad bean")).toBe(true);

    for (const genus of [
      "Allium",
      "Helianthus",
      "Solanum",
      "Brassica",
      "Phaseolus",
      "Pisum",
      "Vicia",
      "Allium sp.",
      "Helianthus sp.",
      "Solanum spp.",
    ]) {
      expect(evaluateSeedPassport(genus, null)).toBe("NeedsReview");
    }

    expect(evaluateSeedPassport(null, "Tomato")).toBe("NeedsReview");
  });

  it("does not raise false positives on non-regulated genera, sweet peas, or approx/spp", () => {
    expect(
      evaluateSeedPassport("Helianthus debilis", "Cucumber-leaf sunflower"),
    ).toBe("NotRequired");
    expect(evaluateSeedPassport("Allium schoenoprasum", "Chives")).toBe(
      "NotRequired",
    );
    expect(evaluateSeedPassport("Brassica oleracea", "Cabbage")).toBe(
      "NotRequired",
    );
    expect(
      evaluateSeedPassport(
        "Lathyrus",
        "Sweet peas and vetchlings",
        "SWE 004 SWEET PEA Mammoth Mixed",
      ),
    ).toBe("NotRequired");
    expect(
      evaluateSeedPassport(
        "Lathyrus odoratus",
        "Sweet pea",
        "SWE 408 SWEET PEA Old Spice",
      ),
    ).toBe("NotRequired");
    expect(
      evaluateSeedPassport(
        "Rudbeckia",
        "Coneflower",
        "Rudbeckia spp. approx. 250 seeds",
      ),
    ).toBe("NotRequired");
    expect(evaluateSeedPassport("Primula", "Primrose")).toBe("NotRequired");
    expect(evaluateSeedPassport("Scabiosa", "Scabious")).toBe("NotRequired");
    expect(evaluateSeedPassport("Centaurea cyanus", "Cornflower")).toBe(
      "NotRequired",
    );

    expect(evaluateSeedPassport(null, "Foxglove", "approx. 250 seeds")).toBe(
      "NeedsReview",
    );
    expect(
      hasRegulatedSeedHint("Sweet pea", "SWE 408 SWEET PEA Old Spice"),
    ).toBe(false);
    expect(hasRegulatedSeedHint("Chickpea", "Chickpeas 100 seeds")).toBe(false);
    expect(hasRegulatedSeedHint("Garden pea", "Peas Kelvedon Wonder")).toBe(
      true,
    );
  });
});

describe("promptForSeedPassport", () => {
  it("prompts for regulated botanical names, common names, and description markers", () => {
    expect(promptForSeedPassport("Capsicum annuum", "Sweet pepper")).toBe(true);
    expect(
      promptForSeedPassport(
        "Solanum lycopersicum",
        "Tomato 'Gardener's Delight'",
      ),
    ).toBe(true);
    expect(promptForSeedPassport("Lycopersicon esculentum", null)).toBe(true);
    expect(promptForSeedPassport("Helianthus annuus", "Sunflower")).toBe(true);
    expect(promptForSeedPassport("Allium cepa", "Onion")).toBe(true);
    expect(promptForSeedPassport("Allium porrum", "Leek")).toBe(true);
    expect(promptForSeedPassport("Phaseolus coccineus", "Runner bean")).toBe(
      true,
    );
    expect(promptForSeedPassport("Phaseolus vulgaris", "French bean")).toBe(
      true,
    );
    expect(promptForSeedPassport("Pisum sativum", "Garden pea")).toBe(true);
    expect(promptForSeedPassport("Brassica napus", "Swede")).toBe(true);
    expect(promptForSeedPassport("Brassica rapa", "Turnip")).toBe(true);
    expect(promptForSeedPassport("Sinapis alba", "White mustard")).toBe(true);
    expect(promptForSeedPassport("Castanea sativa", "Sweet chestnut")).toBe(
      true,
    );
    expect(promptForSeedPassport("Linum usitatissimum", "Flax")).toBe(true);
    expect(promptForSeedPassport("Medicago sativa", "Lucerne")).toBe(true);
    expect(promptForSeedPassport("Glycine max", "Soya bean")).toBe(true);
    expect(promptForSeedPassport("Solanum tuberosum", "Potato")).toBe(true);
    expect(promptForSeedPassport("Vicia faba", "Broad bean")).toBe(true);

    expect(promptForSeedPassport(null, "Chilli 'Jalapeno'")).toBe(true);
    expect(promptForSeedPassport(null, "Chilies mixed")).toBe(true);
    expect(promptForSeedPassport(null, "Tomatoes")).toBe(true);
    expect(promptForSeedPassport(null, "Sunflower Giant")).toBe(true);
    expect(promptForSeedPassport(null, "Runner beans")).toBe(true);
    expect(promptForSeedPassport(null, "Garden pea")).toBe(true);
    expect(promptForSeedPassport(null, "Onion Ailsa Craig")).toBe(true);
    expect(promptForSeedPassport(null, "Leek Musselburgh")).toBe(true);
    expect(promptForSeedPassport(null, "Turnip Snowball")).toBe(true);
    expect(promptForSeedPassport(null, "White mustard")).toBe(true);
    expect(promptForSeedPassport(null, "Flax blue")).toBe(true);
    expect(promptForSeedPassport(null, "Alfalfa")).toBe(true);
    expect(promptForSeedPassport(null, "Soybean")).toBe(true);
    expect(promptForSeedPassport(null, "Sweet chestnut")).toBe(true);
    expect(promptForSeedPassport(null, "Potato")).toBe(true);
  });

  it("stays quiet for ornamental and non-regulated plants", () => {
    expect(promptForSeedPassport("Lavandula angustifolia", "Lavender")).toBe(
      false,
    );
    expect(promptForSeedPassport("Digitalis purpurea", "Foxglove")).toBe(false);
    expect(
      promptForSeedPassport(
        "Lathyrus odoratus",
        "Sweet pea",
        "SWE 004 SWEET PEA Mammoth Mixed",
      ),
    ).toBe(false);
    expect(promptForSeedPassport("Centaurea cyanus", "Cornflower")).toBe(false);
    expect(promptForSeedPassport("Rudbeckia hirta", "Rudbeckia")).toBe(false);
    expect(promptForSeedPassport("Allium schoenoprasum", "Chives")).toBe(false);
    expect(promptForSeedPassport(null, "Sweet pea")).toBe(false);
    expect(promptForSeedPassport(null, null)).toBe(false);
  });
});
