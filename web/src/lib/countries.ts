import { i18n } from "./i18n";

const codes = [
  "GB",
  "IE",
  "NL",
  "BE",
  "DE",
  "DK",
  "FR",
  "IT",
  "ES",
  "PT",
  "PL",
] as const;

const englishNames: Record<(typeof codes)[number], string> = {
  GB: "Great Britain",
  IE: "Ireland",
  NL: "Netherlands",
  BE: "Belgium",
  DE: "Germany",
  DK: "Denmark",
  FR: "France",
  IT: "Italy",
  ES: "Spain",
  PT: "Portugal",
  PL: "Poland",
};

const displayCache = new Map<string, Intl.DisplayNames>();

function countryName(code: (typeof codes)[number]): string {
  if (i18n.locale === "en") {
    return englishNames[code];
  }
  const tag = i18n.bcp47;
  let names = displayCache.get(tag);
  if (!names) {
    names = new Intl.DisplayNames([tag], { type: "region" });
    displayCache.set(tag, names);
  }
  return names.of(code) ?? englishNames[code];
}

/** Countries plants commonly come from, for choosing a passport's country of origin. Others are typed as a code. */
export const originCountries: readonly {
  readonly code: (typeof codes)[number];
  readonly name: string;
}[] = codes.map((code) => ({
  code,
  get name() {
    return countryName(code);
  },
}));

export function originCountryName(code: string | null | undefined): string {
  const clean = (code ?? "").trim().toUpperCase();
  if (!clean) return "";
  return originCountries.find((item) => item.code === clean)?.name ?? clean;
}

export function originCountryWords(code: string | null | undefined): string {
  const clean = (code ?? "").trim().toUpperCase();
  if (!clean) return "";
  if (clean === "NL") return i18n.m.compliance.countries.grownInNetherlands;
  return i18n.t(i18n.m.compliance.countries.grownIn, {
    country: originCountryName(clean),
  });
}
