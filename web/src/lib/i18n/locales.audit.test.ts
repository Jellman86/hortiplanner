import { describe, expect, it } from "vitest";
import { en } from "./locales/en";
import {
  ALL_LOCALE_CODES,
  AVAILABLE_LOCALES,
  isPluralMessage,
  OFFERED_LOCALE_CODES,
  REQUIRED_PLURAL_FORMS,
  type LocaleCode,
  type PluralCategory,
  type PluralMessage,
} from "./types";

type FlatEntry =
  { kind: "string"; value: string } | { kind: "plural"; value: PluralMessage };

function flatten(
  node: Record<string, unknown>,
  prefix = "",
  out = new Map<string, FlatEntry>(),
): Map<string, FlatEntry> {
  for (const [key, value] of Object.entries(node)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      out.set(path, { kind: "string", value });
    } else if (isPluralMessage(value)) {
      out.set(path, { kind: "plural", value });
    } else if (typeof value === "object" && value !== null) {
      flatten(value as Record<string, unknown>, path, out);
    } else {
      throw new Error(`Unsupported locale entry at ${path}`);
    }
  }
  return out;
}

function placeholders(text: string): string[] {
  return [...new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
}

function looksLikeEnglishProse(text: string): boolean {
  return text.length >= 28 && /[A-Za-z]{4,}\s+[A-Za-z]{4,}/.test(text);
}

/** Proper nouns, legal terms and technical identifiers that legitimately match English across locales. */
const ALLOWED_IDENTICAL = new Set<string>([
  "common.appName",
  "nav.brand",
  "auth.appName",
  // A made-up British address, as an example of how to write one.
  "work.gettingStarted.addressPlaceholder",
  // A message to send to a supplier in Great Britain, who reads English.
  "production.timeline.passportRequestMessage",
  // Names of websites.
  "compliance.resolveGuides.PlantXylellaUnchecked.link3",
  "compliance.resolveGuides.PlantXylellaUnchecked.link5",
]);

/** English counts whose words read the same for one and for many. */
const SAME_FOR_ONE_AND_MANY = new Set<string>([
  // "1 seed" and "40 seed" here are lines on an invoice, sorted by kind.
  "buying.purchases.itemWords.seedLines",
  // Only shown when a place holds at least one tray and one pot.
  "places.placeTotals.traysAndPots",
  // "1 live", "2 lost", "3 sold": the counted word is left out.
  "production.lifecycles.stops.liveCount",
  "production.lifecycles.stops.lostCount",
  "production.lifecycles.stops.soldCount",
  "production.lifecycles.soldCountText",
]);

/**
 * "One" in Russian and French also covers other numbers (21, or 0), so a
 * translation has to show the number even where the English says "a tray".
 */
const ONE_COVERS_MORE_THAN_ONE = new Set<LocaleCode>(["ru", "fr"]);

const LOCALE_MODULES = import.meta.glob<{
  [key: string]: Record<string, unknown>;
}>("./locales/*/index.ts", { eager: true });

function loadLocaleDict(code: LocaleCode): Record<string, unknown> | null {
  const mod = LOCALE_MODULES[`./locales/${code}/index.ts`];
  if (!mod) {
    return null;
  }
  return (mod[code] ?? mod.default ?? null) as Record<string, unknown> | null;
}

/** A "one" form may leave out what the English "one" leaves out. */
function matchesEnglishOne(
  code: LocaleCode,
  source: PluralMessage,
  text: string,
): boolean {
  const expected = placeholders(source.one ?? source.other);
  if (
    ONE_COVERS_MORE_THAN_ONE.has(code) &&
    !expected.includes("count") &&
    placeholders(source.other).includes("count")
  ) {
    expected.push("count");
    expected.sort();
  }
  return expected.join(",") === placeholders(text).join(",");
}

describe("locale completeness, placeholders and CLDR plurals", () => {
  const english = flatten(en as unknown as Record<string, unknown>);

  it("has valid, non-blank English source strings and required English plural forms", () => {
    expect(english.size).toBeGreaterThan(0);
    const failures: string[] = [];

    for (const [key, entry] of english) {
      if (entry.kind === "string") {
        if (entry.value.trim().length === 0) {
          failures.push(`en.${key}: blank source string`);
        }
      } else {
        for (const form of REQUIRED_PLURAL_FORMS.en) {
          const text = entry.value[form];
          if (typeof text !== "string" || text.trim().length === 0) {
            failures.push(`en.${key}: missing required plural form "${form}"`);
          }
        }
      }
    }

    expect(failures).toEqual([]);
  });

  it("words one thing differently from many in English", () => {
    const failures: string[] = [];
    for (const [key, entry] of english) {
      if (
        entry.kind === "plural" &&
        entry.value.one === entry.value.other &&
        !SAME_FOR_ONE_AND_MANY.has(key)
      ) {
        failures.push(`en.${key}: "one" is the same as "other"`);
      }
    }
    expect(failures).toEqual([]);
  });

  it("only offers complete languages in AVAILABLE_LOCALES", () => {
    expect(AVAILABLE_LOCALES.map((item) => item.code)).toEqual([
      ...OFFERED_LOCALE_CODES,
    ]);
    for (const code of OFFERED_LOCALE_CODES) {
      expect(
        loadLocaleDict(code),
        `Missing locale module for ${code}`,
      ).not.toBeNull();
    }
  });

  it("verifies all 11 languages have complete keys, matching placeholders, required CLDR plural forms and no untranslated prose", () => {
    const failures: string[] = [];

    for (const code of ALL_LOCALE_CODES) {
      if (code === "en") {
        continue;
      }
      const dict = loadLocaleDict(code);
      if (!dict) {
        failures.push(`${code}: missing locale module`);
        continue;
      }

      const translated = flatten(dict);

      for (const key of translated.keys()) {
        if (!english.has(key)) {
          failures.push(`${code}.${key}: extra key not present in en`);
        }
      }

      for (const [key, source] of english) {
        const target = translated.get(key);
        if (!target) {
          failures.push(`${code}.${key}: missing translation`);
          continue;
        }

        if (source.kind !== target.kind) {
          failures.push(
            `${code}.${key}: expected ${source.kind}, found ${target.kind}`,
          );
          continue;
        }

        if (source.kind === "string" && target.kind === "string") {
          if (target.value.trim().length === 0) {
            failures.push(`${code}.${key}: blank translation`);
            continue;
          }
          const expected = placeholders(source.value);
          const actual = placeholders(target.value);
          if (expected.join(",") !== actual.join(",")) {
            failures.push(
              `${code}.${key}: placeholder mismatch: expected [${expected.join(", ")}], found [${actual.join(", ")}]`,
            );
          }
          if (
            target.value === source.value &&
            !ALLOWED_IDENTICAL.has(key) &&
            looksLikeEnglishProse(source.value)
          ) {
            failures.push(`${code}.${key}: untranslated English prose`);
          }
        } else if (source.kind === "plural" && target.kind === "plural") {
          const expectedPlaceholders = placeholders(source.value.other);
          const requiredForms = REQUIRED_PLURAL_FORMS[code];

          for (const form of requiredForms) {
            const text = target.value[form];
            if (typeof text !== "string" || text.trim().length === 0) {
              failures.push(
                `${code}.${key}: missing required plural form "${form}"`,
              );
            }
          }

          if (source.value.zero !== undefined && !target.value.zero?.trim()) {
            failures.push(`${code}.${key}: missing exact zero form`);
          }

          for (const [form, text] of Object.entries(target.value) as [
            PluralCategory,
            string | undefined,
          ][]) {
            if (text === undefined) {
              continue;
            }
            if (text.trim().length === 0) {
              failures.push(`${code}.${key}.${form}: blank plural form`);
              continue;
            }
            const formExpected =
              form === "zero" && source.value.zero !== undefined
                ? placeholders(source.value.zero)
                : expectedPlaceholders;
            const actual = placeholders(text);
            if (form === "one" && matchesEnglishOne(code, source.value, text)) {
              continue;
            }
            if (formExpected.join(",") !== actual.join(",")) {
              failures.push(
                `${code}.${key}.${form}: placeholder mismatch: expected [${formExpected.join(", ")}], found [${actual.join(", ")}]`,
              );
            }
            if (text === source.value[form] && looksLikeEnglishProse(text)) {
              failures.push(
                `${code}.${key}.${form}: untranslated English prose`,
              );
            }
          }
        }
      }
    }

    expect(failures).toEqual([]);
  });
});
