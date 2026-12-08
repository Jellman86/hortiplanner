import type { Schemas } from "./types";

/** Canonical Hortiplanner plant categories matching backend SeedPlantSuggester and example data. */
export const plantCategories = [
  "Annual",
  "Biennial",
  "Perennial",
  "Vegetable",
  "Herb",
  "Fruit",
  "Climber",
  "Shrub",
  "Tree",
  "Bulb",
  "Grass",
  "Alpine",
] as const;

export interface SeedLinePlantDraft {
  commonName: string;
  variety: string;
  botanicalName: string;
  category: string;
  vatBand: Schemas["VatBand"];
}

export interface SeedLinePrefillSource {
  description: string;
  seedStockDescription?: string;
  seedDetails?: Schemas["DraftSeedDetails"] | null;
  suggestedCommonName?: string | null;
  suggestedVariety?: string | null;
  suggestedCategory?: string | null;
  suggestedVatBand?: Schemas["VatBand"] | null;
}

/** Strips surrounding single or double quotation marks from a cultivar/variety name. */
export function stripVarietyQuotes(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/["\u201C\u201D]/gu, "")
    .trim()
    .replace(/^['\u2018\u2019]+|['\u2018\u2019]+$/gu, "")
    .trim();
}

/** Builds initial plant creation fields from a purchase Seed line's parsed suggestions or typed description. */
export function buildSeedLinePlantDraft(
  line: SeedLinePrefillSource,
): SeedLinePlantDraft {
  const fallbackName =
    line.seedStockDescription?.trim() ||
    line.seedDetails?.displayName?.trim() ||
    line.seedDetails?.plantQuery?.trim() ||
    line.description.trim();

  const commonName = line.suggestedCommonName?.trim() || fallbackName;
  const variety = stripVarietyQuotes(line.suggestedVariety);
  const botanicalName =
    line.seedDetails?.inlinePassport?.botanicalName?.trim() ||
    line.seedDetails?.botanicalHint?.trim() ||
    "";
  const category = line.suggestedCategory?.trim() || "";
  const vatBand: Schemas["VatBand"] = line.suggestedVatBand ?? "Standard";

  return {
    commonName,
    variety,
    botanicalName,
    category,
    vatBand,
  };
}

/** Default UK VAT band for a plant category (zero-rated for edible veg, fruit and culinary herbs). */
export function defaultVatBandForCategory(
  category: string | null | undefined,
): Schemas["VatBand"] {
  switch ((category ?? "").trim().toLowerCase()) {
    case "vegetable":
    case "fruit":
    case "herb":
      return "Zero";
    default:
      return "Standard";
  }
}

/** Picks the best initial search term for species lookup given a plant draft. */
export function speciesLookupQuery(
  commonName: string,
  botanicalName: string,
): string {
  const botanical = botanicalName.trim();
  if (botanical.length >= 3) {
    return botanical;
  }
  return commonName.trim();
}
