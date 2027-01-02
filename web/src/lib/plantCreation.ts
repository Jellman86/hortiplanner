import { i18n } from "./i18n";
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

/** A stored category as the person reads it. One of ours is translated; anything the nursery typed itself stays as it is. */
export function plantCategoryWord(stored: string): string {
  const known = plantCategories.find(
    (each) => each.toLowerCase() === stored.trim().toLowerCase(),
  );
  return known && i18n.locale !== "en"
    ? i18n.m.production.plantCategories[known]
    : stored;
}

/** What to store for a category typed or picked in the person's language, so every rule still knows it. */
export function plantCategoryToStore(typed: string): string {
  const word = typed.trim().toLowerCase();
  return i18n.locale === "en"
    ? typed
    : (plantCategories.find(
        (each) =>
          i18n.m.production.plantCategories[each].toLowerCase() === word,
      ) ?? typed);
}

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

/** Extracts an initial plant draft from a Seed store description such as "Foxglove 'Dalmatian Peach' (50 seeds)". */
export function buildSeedItemPlantDraft(
  description: string,
  cleanedDescription: string,
): SeedLinePlantDraft {
  const source = cleanedDescription.trim() || description.trim();
  const quoted = /['\u2018]([^'\u2019]+)['\u2019]/u.exec(source);
  if (quoted) {
    const variety = stripVarietyQuotes(quoted[1]);
    const commonName = source
      .replace(quoted[0], " ")
      .replace(/\s+/gu, " ")
      .trim();
    return buildSeedLinePlantDraft({
      description,
      suggestedCommonName: commonName || source,
      suggestedVariety: variety,
    });
  }
  return buildSeedLinePlantDraft({
    description,
    suggestedCommonName: source,
  });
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

/**
 * Culinary herbs where HMRC VAT Notice 701/38 para 4.3 zero-rates plants only when grown and sold as
 * culinary herbs in individual pots under 2 litres (and for bay, no taller than 50 cm and not clipped or shaped).
 */
export function isConditionalCulinaryHerb(
  commonName: string | null | undefined,
  botanicalName?: string | null,
): boolean {
  const combined = `${commonName ?? ""} ${botanicalName ?? ""}`.toLowerCase();
  return (
    /\b(lavender|lavandula)\b/u.test(combined) ||
    /\b(bay|laurus\s+nobilis)\b/u.test(combined) ||
    /\b(chamomile|camomile|chamaemelum|matricaria)\b/u.test(combined) ||
    /\b(hyssop|hyssopus)\b/u.test(combined) ||
    /\b(lemon\s+balm|melissa\s+officinalis)\b/u.test(combined)
  );
}

export function getConditionalHerbVatNote(): string {
  return i18n.m.work.plantCreation.conditionalHerbVatNote;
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
