export type SeedPassportRequirement =
  "Required" | "NeedsReview" | "NotRequired";

const REGULATED_GENERA = ["capsicum", "castanea"] as const;

const REGULATED_SPECIES = [
  "allium cepa",
  "allium porrum",
  "brassica napus",
  "brassica rapa",
  "glycine max",
  "helianthus annuus",
  "linum usitatissimum",
  "medicago sativa",
  "phaseolus coccineus",
  "phaseolus vulgaris",
  "pisum sativum",
  "sinapis alba",
  "solanum lycopersicum",
  "lycopersicon esculentum",
  "solanum tuberosum",
] as const;

// Vicia faba is regulated for vegetable/sowing use; common-name cues raise NeedsReview rather than assuming exempt.
const REVIEW_SPECIES = ["vicia faba"] as const;

// Genera containing at least one regulated or review species; a genus-only name stays NeedsReview.
const PARTIALLY_REGULATED_GENERA = [
  "allium",
  "brassica",
  "glycine",
  "helianthus",
  "linum",
  "medicago",
  "phaseolus",
  "pisum",
  "sinapis",
  "solanum",
  "lycopersicon",
  "vicia",
] as const;

const COMMON_REVIEW_HINTS = [
  "pepper",
  "chilli",
  "chili",
  "tomato",
  "onion",
  "shallot",
  "leek",
  "pea",
  "broad bean",
  "runner bean",
  "french bean",
  "dwarf bean",
  "climbing bean",
  "sunflower",
  "turnip",
  "swede",
  "oilseed",
  "rapeseed",
  "mustard",
  "lucerne",
  "alfalfa",
  "flax",
  "linseed",
  "soya",
  "soybean",
  "sweet chestnut",
  "potato",
] as const;

const EXPLICIT_PASSPORT_MARKER =
  /(?:^|[^a-z0-9])(?:plant\s+passport|ppport|ppp)(?=$|[^a-z])|(?:^|[^a-z0-9])pp[\s.:/-]+(?:a[:.]|gb(?![a-z]))/;

const NON_REGULATED_PEA = /\b(?:sweet[\s-]+peas?|chick[\s-]*peas?)\b/g;

function normalise(value: string | null | undefined): string | null {
  if (!value || !value.trim()) {
    return null;
  }

  const parts = value
    .trim()
    .toLowerCase()
    .replace(/['\u2019"\u00d7]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  return parts.length === 0 ? null : parts.join(" ");
}

function matchesGenus(botanical: string, genus: string): boolean {
  return botanical === genus || botanical.startsWith(`${genus} `);
}

function matchesPrefix(botanical: string, species: string): boolean {
  return botanical === species || botanical.startsWith(`${species} `);
}

function isUnresolvedPartiallyRegulatedGenus(botanical: string): boolean {
  const words = botanical.split(" ").filter(Boolean);
  if (words.length === 0) {
    return false;
  }

  const genus = words[0].replace(/\.+$/, "");
  if (
    !PARTIALLY_REGULATED_GENERA.includes(
      genus as (typeof PARTIALLY_REGULATED_GENERA)[number],
    )
  ) {
    return false;
  }

  return (
    words.length === 1 ||
    ["sp", "sp.", "spp", "spp.", "spec", "spec.", "species"].includes(words[1])
  );
}

function isLetter(ch: string | undefined): boolean {
  return !!ch && /\p{L}/u.test(ch);
}

function containsWord(text: string, phrase: string): boolean {
  let index = text.indexOf(phrase);
  while (index >= 0) {
    const beforeOk = index === 0 || !isLetter(text[index - 1]);
    const end = index + phrase.length;
    const afterOk = end === text.length || !isLetter(text[end]);
    if (beforeOk && afterOk) {
      return true;
    }

    index = text.indexOf(phrase, index + 1);
  }

  return false;
}

function matchesHintEnd(text: string, end: number): boolean {
  if (end === text.length || !isLetter(text[end])) {
    return true;
  }

  if (text[end] === "s") {
    return end + 1 === text.length || !isLetter(text[end + 1]);
  }

  return (
    text.startsWith("es", end) &&
    (end + 2 === text.length || !isLetter(text[end + 2]))
  );
}

function containsHintWord(text: string, phrase: string): boolean {
  let index = text.indexOf(phrase);
  while (index >= 0) {
    const beforeOk = index === 0 || !isLetter(text[index - 1]);
    const end = index + phrase.length;
    if (beforeOk && matchesHintEnd(text, end)) {
      return true;
    }

    index = text.indexOf(phrase, index + 1);
  }

  return false;
}

function hasRegulatedDescription(description?: string | null): boolean {
  const normalised = normalise(description);
  if (!normalised) {
    return false;
  }

  return (
    EXPLICIT_PASSPORT_MARKER.test(normalised) ||
    REGULATED_SPECIES.some((species) => containsWord(normalised, species)) ||
    REGULATED_GENERA.some((genus) => containsWord(normalised, genus))
  );
}

/** Whether a botanical name refers to a species whose sowing-seed rule requires confirmation. */
export function isReviewSeedSpecies(
  botanicalName: string | null | undefined,
): boolean {
  const botanical = normalise(botanicalName);
  if (!botanical) {
    return false;
  }

  return REVIEW_SPECIES.some((species) => matchesPrefix(botanical, species));
}

/** Whether a common name or seed description hints at a GB regulated seed crop. */
export function hasRegulatedSeedHint(
  commonName: string | null | undefined,
  description?: string | null,
): boolean {
  const combined = normalise(`${commonName ?? ""} ${description ?? ""}`);
  if (!combined) {
    return false;
  }

  const cleaned = combined.replace(NON_REGULATED_PEA, " ");
  return COMMON_REVIEW_HINTS.some((hint) => containsHintWord(cleaned, hint));
}

/** Evaluates GB internal movement plant passport rules for seeds (1:1 parity with SeedPassportRules). */
export function evaluateSeedPassport(
  botanicalName: string | null | undefined,
  commonName: string | null | undefined,
  description?: string | null,
): SeedPassportRequirement {
  if (hasRegulatedDescription(description)) {
    return "Required";
  }

  const botanical = normalise(botanicalName);
  if (botanical !== null) {
    if (
      REGULATED_SPECIES.some((species) => matchesPrefix(botanical, species)) ||
      REGULATED_GENERA.some((genus) => matchesGenus(botanical, genus))
    ) {
      return "Required";
    }

    if (
      REVIEW_SPECIES.some((species) => matchesPrefix(botanical, species)) ||
      isUnresolvedPartiallyRegulatedGenus(botanical)
    ) {
      return "NeedsReview";
    }

    return "NotRequired";
  }

  if (hasRegulatedSeedHint(commonName, description)) {
    return "NeedsReview";
  }

  return "NeedsReview";
}

/** Whether New batch should prompt for a supplier's received UK Plant Passport for this seed. */
export function promptForSeedPassport(
  botanicalName: string | null | undefined,
  commonName: string | null | undefined,
  description?: string | null,
): boolean {
  const requirement = evaluateSeedPassport(
    botanicalName,
    commonName,
    description,
  );
  if (requirement === "Required") {
    return true;
  }

  if (requirement === "NotRequired") {
    return false;
  }

  return (
    isReviewSeedSpecies(botanicalName) ||
    hasRegulatedSeedHint(commonName, description)
  );
}
