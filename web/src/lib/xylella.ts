export const GB_HIGH_RISK_XYLELLA_SUMMARY =
  "Coffea, Lavandula, Nerium oleander, Olea europaea, Polygala myrtifolia, Prunus dulcis and Salvia rosmarinus";

const WHOLE_HOST_GENERA = new Set([
  "coffea",
  "lavandula",
  "nerium",
  "rosmarinus",
]);

const PARTIALLY_REGULATED_GENERA = new Set([
  "olea",
  "polygala",
  "prunus",
  "salvia",
]);

const HIGH_RISK_GENERA = new Set([
  "coffea",
  "lavandula",
  "nerium",
  "olea",
  "polygala",
  "prunus",
  "rosmarinus",
  "salvia",
]);

const HIGH_RISK_SPECIES = [
  "prunus dulcis",
  "salvia rosmarinus",
  "rosmarinus officinalis",
  "nerium oleander",
  "olea europaea",
  "polygala myrtifolia",
];

const HIGH_RISK_COMMON_HINTS = [
  "lavender",
  "rosemary",
  "olive",
  "oleander",
  "almond",
  "coffee plant",
  "polygala",
];

function normaliseName(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .trim()
    .toLowerCase()
    .replace(/['’"×]/g, " ")
    .split(/\s+/)
    .map((token) => token.replace(/^[,;:)(]+|[.,;:)(]+$/g, ""))
    .filter(Boolean)
    .join(" ");
}

function matchesHighRiskSpecies(botanical: string): boolean {
  return HIGH_RISK_SPECIES.some(
    (species) => botanical === species || botanical.startsWith(`${species} `),
  );
}

function hasBotanicalBinomialStructure(raw: string): boolean {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  return (
    words.length >= 2 &&
    /^[\p{L}-]+$/u.test(words[0]) &&
    /\p{L}/u.test(words[1])
  );
}

function isMissingSpeciesEpithet(rawSecondToken: string): boolean {
  const trimmed = rawSecondToken.trim();
  if (
    trimmed.startsWith("'") ||
    trimmed.startsWith("’") ||
    trimmed.startsWith('"')
  ) {
    return true;
  }

  const word = trimmed.replace(/^[.,;:)(]+|[.,;:)(]+$/g, "").toLowerCase();
  return (
    word === "sp" ||
    word === "spp" ||
    word === "cv" ||
    word === "x" ||
    word === "×"
  );
}

function containsWholeWord(text: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?<!\\p{L})${escaped}s?(?!\\p{L})`, "u");
  return pattern.test(text);
}

/** Automatically determines whether a plant is a GB high-risk Xylella fastidiosa host from its botanical name, or returns null when ambiguous or missing. */
export function tryDetermineXylellaHost(
  botanicalName: string | null | undefined,
): boolean | null {
  const botanical = normaliseName(botanicalName);
  if (!botanical || !botanicalName) return null;

  const rawTokens = botanicalName.trim().split(/\s+/).filter(Boolean);
  const parts = botanical.split(" ").filter(Boolean);
  const genus = parts[0].replace(/\.+$/, "");
  if (WHOLE_HOST_GENERA.has(genus)) {
    return true;
  }

  if (matchesHighRiskSpecies(botanical)) {
    return true;
  }

  if (!hasBotanicalBinomialStructure(botanicalName)) {
    return null;
  }

  return PARTIALLY_REGULATED_GENERA.has(genus) &&
    rawTokens.length >= 2 &&
    isMissingSpeciesEpithet(rawTokens[1])
    ? null
    : false;
}

/** Checks whether a plant matches a GB APHA high-risk Xylella fastidiosa host genus, species or common name. */
export function isHighRiskXylellaHost(
  botanicalName: string | null | undefined,
  commonName?: string | null,
): boolean {
  const botanical = normaliseName(botanicalName);
  if (botanical) {
    const determined = tryDetermineXylellaHost(botanicalName);
    if (determined !== null) {
      return determined;
    }

    const genus = botanical.split(" ")[0].replace(/\.+$/, "");
    return HIGH_RISK_GENERA.has(genus);
  }

  const common = normaliseName(commonName);
  return common
    ? HIGH_RISK_COMMON_HINTS.some((hint) => containsWholeWord(common, hint))
    : false;
}
