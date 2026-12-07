export const GB_HIGH_RISK_XYLELLA_SUMMARY =
  "Coffea, Lavandula, Nerium oleander, Olea europaea, Polygala myrtifolia, Prunus dulcis and Salvia rosmarinus";

const HIGH_RISK_GENERA = new Set([
  "coffea",
  "lavandula",
  "nerium",
  "olea",
  "polygala",
  "rosmarinus",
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
    .replace(/\s+/g, " ")
    .trim();
}

function containsWholeWord(text: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?<!\\p{L})${escaped}s?(?!\\p{L})`, "u");
  return pattern.test(text);
}

/** Checks whether a plant matches a GB APHA high-risk Xylella fastidiosa host genus, species or common name. */
export function isHighRiskXylellaHost(
  botanicalName: string | null | undefined,
  commonName?: string | null,
): boolean {
  const botanical = normaliseName(botanicalName);
  if (botanical) {
    const genus = botanical.split(" ")[0].replace(/\.+$/, "");
    if (HIGH_RISK_GENERA.has(genus)) {
      return true;
    }

    return HIGH_RISK_SPECIES.some(
      (species) => botanical === species || botanical.startsWith(`${species} `),
    );
  }

  const common = normaliseName(commonName);
  return common
    ? HIGH_RISK_COMMON_HINTS.some((hint) => containsWholeWord(common, hint))
    : false;
}
