import { formatNumber } from "./format";
import { LOCALE_CATALOG, type LocaleCode, type PluralMessage } from "./types";

/** Values that fill `{tokens}`. A missing value reads as nothing, as it does in a Svelte template. */
export type MessageParams = Record<string, string | number | null | undefined>;

const pluralRulesCache = new Map<LocaleCode, Intl.PluralRules>();

function pluralRulesFor(locale: LocaleCode): Intl.PluralRules {
  let rules = pluralRulesCache.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(LOCALE_CATALOG[locale].bcp47);
    pluralRulesCache.set(locale, rules);
  }
  return rules;
}

/**
 * Fill `{token}` placeholders in a message template.
 * Unknown placeholders stay visible rather than disappearing silently.
 */
export function t(template: string, params?: MessageParams): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key] ?? "") : match,
  );
}

function pluralForm(
  locale: LocaleCode,
  forms: PluralMessage,
  count: number,
): string {
  return count === 0 && forms.zero !== undefined
    ? forms.zero
    : (forms[pluralRulesFor(locale).select(count)] ?? forms.other);
}

/**
 * Pick the CLDR plural form for `count` in `locale` and interpolate `{count}` and any extra params.
 * Exact `zero` is used when provided and `count === 0`. Otherwise `Intl.PluralRules` selects the
 * language's category (`one`, `few`, `many`, `other`) with fallback to `other`.
 */
export function plural(
  locale: LocaleCode,
  forms: PluralMessage,
  count: number,
  params?: MessageParams,
): string {
  return t(pluralForm(locale, forms, count), {
    count: formatNumber(count, locale),
    ...params,
  });
}

export type RichPart = { text: string; key?: string };

/**
 * Split a translated template into plain-text and placeholder runs so callers can wrap
 * interpolated segments in `<strong>` or `<kbd>` without `@html` or fixed word order.
 */
export function parts(template: string, params: MessageParams): RichPart[] {
  const result: RichPart[] = [];
  const pattern = /\{(\w+)\}/g;
  let lastIndex = 0;

  for (const match of template.matchAll(pattern)) {
    const start = match.index;
    const key = match[1];
    if (start > lastIndex) {
      result.push({ text: template.slice(lastIndex, start) });
    }
    if (key in params) {
      result.push({ text: String(params[key] ?? ""), key });
    } else {
      result.push({ text: match[0] });
    }
    lastIndex = start + match[0].length;
  }

  if (lastIndex < template.length) {
    result.push({ text: template.slice(lastIndex) });
  }

  return result;
}

/** `plural`, split into runs like `parts` so a filled-in value can be styled. */
export function pluralParts(
  locale: LocaleCode,
  forms: PluralMessage,
  count: number,
  params?: MessageParams,
): RichPart[] {
  return parts(pluralForm(locale, forms, count), {
    count: formatNumber(count, locale),
    ...params,
  });
}
