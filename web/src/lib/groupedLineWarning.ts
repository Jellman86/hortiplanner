import type { Schemas } from "./types";

export const GROUPED_LINE_WARNING =
  "This looks like a grouped line rather than a single plant or seed variety. Enter each variety on its own line so Hortiplanner can track sowing, losses and UK Plant Passports properly.";

const SEE_DOCUMENT_PATTERN =
  /\b(?:see|as\s+per|per)\s+(?:the\s+)?(?:receipt|invoice|attached|attachment|list|packing\s+list|delivery\s+note|order)\b/i;

const EXPLICIT_GROUP_PATTERN =
  /\b(?:(?:a\s+)?(?:group|bundle|collection|assortment|selection)\s+of\s+(?:mixed\s+|assorted\s+|various\s+)?(?:seeds?|plants?|plugs?|varieties|cultivars|flowers?|herbs?|veg(?:etables?)?)|(?:seeds?|plants?|plugs?)\s+(?:bundle|collection|assortment|selection|multipack)|bulk\s+(?:seeds?|plants?|plugs?)|(?:mixed|assorted|various)\s+(?:varieties|cultivars)|job\s+lot)\b/i;

const UNIT_OR_COUNT_TOKEN =
  /^\d+(?:[.,]\d+)?(?:x|g|kg|ml|l|lt|cm|mm|p|pk|pkt|pkts)?$/i;

const GROUP_CUE_WORDS = new Set([
  "assorted",
  "assortment",
  "bulk",
  "bundle",
  "collection",
  "cultivars",
  "group",
  "misc",
  "miscellaneous",
  "mix",
  "mixed",
  "mixture",
  "multipack",
  "selection",
  "varieties",
  "various",
]);

const GENERIC_WORDS = new Set([
  ...GROUP_CUE_WORDS,
  "a",
  "an",
  "and",
  "annual",
  "annuals",
  "bedding",
  "box",
  "boxes",
  "cutting",
  "cuttings",
  "flower",
  "flowers",
  "for",
  "garden",
  "general",
  "herb",
  "herbs",
  "item",
  "items",
  "job",
  "lot",
  "nursery",
  "of",
  "order",
  "pack",
  "packet",
  "packets",
  "packs",
  "perennial",
  "perennials",
  "pkt",
  "pkts",
  "plant",
  "plants",
  "plug",
  "plugs",
  "pot",
  "pots",
  "seed",
  "seedling",
  "seedlings",
  "seeds",
  "shrub",
  "shrubs",
  "some",
  "stock",
  "the",
  "tray",
  "trays",
  "variety",
  "veg",
  "vegetable",
  "vegetables",
  "with",
]);

/**
 * Flags vague, grouped or umbrella seed and plant invoice lines so growers know
 * to split each variety onto its own line, without flagging genuine named
 * plant or cultivar colour mixes.
 */
export function groupedLineWarning(
  description: string,
  kind: Schemas["PurchaseLineKind"],
): string | null {
  if (kind !== "Seed" && kind !== "Plants") {
    return null;
  }

  const trimmed = description.trim();
  if (trimmed.length === 0) {
    return null;
  }

  if (
    SEE_DOCUMENT_PATTERN.test(trimmed) ||
    EXPLICIT_GROUP_PATTERN.test(trimmed)
  ) {
    return GROUPED_LINE_WARNING;
  }

  const tokens = trimmed
    .toLowerCase()
    .replaceAll(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 0 && !UNIT_OR_COUNT_TOKEN.test(token));

  if (tokens.length === 0) {
    return null;
  }

  const hasGroupCue = tokens.some((token) => GROUP_CUE_WORDS.has(token));
  const allGeneric = tokens.every((token) => GENERIC_WORDS.has(token));

  return hasGroupCue && allGeneric ? GROUPED_LINE_WARNING : null;
}
