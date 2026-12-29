export const ALL_LOCALE_CODES = [
  "en",
  "de",
  "es",
  "fr",
  "it",
  "ja",
  "pl",
  "pt",
  "ru",
  "vi",
  "zh",
] as const;

export type LocaleCode = (typeof ALL_LOCALE_CODES)[number];

export interface LocaleInfo {
  readonly code: LocaleCode;
  /** Endonym shown in the language picker. */
  readonly name: string;
  /** BCP-47 tag used for document.documentElement.lang, Intl formatters and Accept-Language. */
  readonly bcp47: string;
}

export const LOCALE_CATALOG: Readonly<Record<LocaleCode, LocaleInfo>> = {
  en: { code: "en", name: "English", bcp47: "en-GB" },
  de: { code: "de", name: "Deutsch", bcp47: "de" },
  es: { code: "es", name: "Español", bcp47: "es" },
  fr: { code: "fr", name: "Français", bcp47: "fr" },
  it: { code: "it", name: "Italiano", bcp47: "it" },
  ja: { code: "ja", name: "日本語", bcp47: "ja" },
  pl: { code: "pl", name: "Polski", bcp47: "pl" },
  pt: { code: "pt", name: "Português", bcp47: "pt-PT" },
  ru: { code: "ru", name: "Русский", bcp47: "ru" },
  vi: { code: "vi", name: "Tiếng Việt", bcp47: "vi" },
  zh: { code: "zh", name: "简体中文", bcp47: "zh-Hans" },
};

/**
 * The languages in the picker. locales.audit.test.ts fails while any language here is missing a sentence, so take a
 * language out of this list if it can't be finished.
 */
export const OFFERED_LOCALE_CODES: readonly LocaleCode[] = ALL_LOCALE_CODES;

export const AVAILABLE_LOCALES: readonly LocaleInfo[] =
  OFFERED_LOCALE_CODES.map((code) => LOCALE_CATALOG[code]);

export type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";

export interface PluralMessage {
  readonly zero?: string;
  readonly one?: string;
  readonly two?: string;
  readonly few?: string;
  readonly many?: string;
  readonly other: string;
}

/**
 * The CLDR plural forms every pluralised message must provide in each language.
 * Polish and Russian need all four forms (one, few, many, other).
 */
export const REQUIRED_PLURAL_FORMS: Readonly<
  Record<LocaleCode, readonly PluralCategory[]>
> = {
  en: ["one", "other"],
  de: ["one", "other"],
  es: ["one", "other"],
  fr: ["one", "other"],
  it: ["one", "other"],
  ja: ["other"],
  pl: ["one", "few", "many", "other"],
  pt: ["one", "other"],
  ru: ["one", "few", "many", "other"],
  vi: ["other"],
  zh: ["other"],
};

export function isPluralMessage(value: unknown): value is PluralMessage {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0 || !("other" in value)) {
    return false;
  }
  const allowed = new Set<string>([
    "zero",
    "one",
    "two",
    "few",
    "many",
    "other",
  ]);
  return entries.every(
    ([key, val]) => allowed.has(key) && typeof val === "string",
  );
}

/**
 * Recursively widens string literals in the English source tree to `string` and plural literal
 * records to `PluralMessage`, so every locale module is strictly checked against `Messages`.
 */
export type MessageTree<T> = T extends string
  ? string
  : T extends { readonly other: string }
    ? keyof T extends PluralCategory
      ? PluralMessage
      : { readonly [K in keyof T]: MessageTree<T[K]> }
    : { readonly [K in keyof T]: MessageTree<T[K]> };
