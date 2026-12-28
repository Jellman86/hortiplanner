import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ALL_LOCALE_CODES,
  AVAILABLE_LOCALES,
  detectBrowserLocale,
  detectInitialLocale,
  formatDay,
  formatMonthYear,
  formatNumber,
  formatPercent,
  formatPounds,
  formatShortDay,
  formatTimeUk,
  i18n,
  LANGUAGE_STORAGE_KEY,
  LOCALE_CATALOG,
  mondayWeekdays,
  normalizeLocale,
  plural,
  t,
  TEST_LANGUAGE_STORAGE_KEY,
  type PluralMessage,
} from "./index";

describe("interpolation", () => {
  it("fills named placeholders and leaves unknown tokens visible", () => {
    expect(t("Signed in as {name}.", { name: "Sam" })).toBe(
      "Signed in as Sam.",
    );
    expect(t("Keep {known} and {unknown}", { known: 3 })).toBe(
      "Keep 3 and {unknown}",
    );
  });
});

describe("CLDR plural rules", () => {
  const enTrays: PluralMessage = {
    zero: "No trays",
    one: "{count} tray",
    other: "{count} trays",
  };
  const plTrays: PluralMessage = {
    one: "{count} taca",
    few: "{count} tace",
    many: "{count} tac",
    other: "{count} tacy",
  };
  const ruTrays: PluralMessage = {
    one: "{count} кассета",
    few: "{count} кассеты",
    many: "{count} кассет",
    other: "{count} кассеты",
  };
  const jaTrays: PluralMessage = {
    other: "トレイ{count}枚",
  };

  it("handles English singular, plural and exact zero", () => {
    expect(plural("en", enTrays, 0)).toBe("No trays");
    expect(plural("en", enTrays, 1)).toBe("1 tray");
    expect(plural("en", enTrays, 2)).toBe("2 trays");
    expect(plural("en", enTrays, 1200)).toBe("1,200 trays");
  });

  it("handles all four Polish plural forms", () => {
    expect(plural("pl", plTrays, 1)).toBe("1 taca");
    expect(plural("pl", plTrays, 2)).toBe("2 tace");
    expect(plural("pl", plTrays, 4)).toBe("4 tace");
    expect(plural("pl", plTrays, 5)).toBe("5 tac");
    expect(plural("pl", plTrays, 12)).toBe("12 tac");
    expect(plural("pl", plTrays, 21)).toBe("21 tac");
    expect(plural("pl", plTrays, 22)).toBe("22 tace");
    expect(plural("pl", plTrays, 1.5)).toBe("1,5 tacy");
  });

  it("handles all four Russian plural forms", () => {
    expect(plural("ru", ruTrays, 1)).toBe("1 кассета");
    expect(plural("ru", ruTrays, 2)).toBe("2 кассеты");
    expect(plural("ru", ruTrays, 5)).toBe("5 кассет");
    expect(plural("ru", ruTrays, 11)).toBe("11 кассет");
    expect(plural("ru", ruTrays, 21)).toBe("21 кассета");
    expect(plural("ru", ruTrays, 22)).toBe("22 кассеты");
    expect(plural("ru", ruTrays, 25)).toBe("25 кассет");
    expect(plural("ru", ruTrays, 1.5)).toBe("1,5 кассеты");
  });

  it("handles Japanese other-only plural form", () => {
    expect(plural("ja", jaTrays, 1)).toBe("トレイ1枚");
    expect(plural("ja", jaTrays, 12)).toBe("トレイ12枚");
  });
});

describe("locale formatting", () => {
  const now = new Date(Date.UTC(2026, 10, 10, 12, 0, 0));

  it("keeps exact English day and short day output", () => {
    expect(formatDay("2026-11-08", "en", now)).toBe("Sun 8 Nov");
    expect(formatDay("2025-12-24", "en", now)).toBe("Wed 24 Dec 2025");
    expect(formatShortDay("2026-11-08", "en", now)).toBe("8 Nov");
    expect(formatShortDay("2025-12-24", "en", now)).toBe("24 Dec 2025");
  });

  it("formats dates in other languages", () => {
    expect(formatDay("2026-11-08", "de", now)).toContain("Nov");
    expect(formatDay("2026-11-08", "ja", now)).toContain("11月8日");
    expect(formatMonthYear(2026, 10, "en")).toBe("November 2026");
    expect(formatMonthYear(2026, 10, "fr")).toContain("2026");
    expect(mondayWeekdays("en")).toHaveLength(7);
    expect(mondayWeekdays("en")[0]).toBe("Mon");
    expect(mondayWeekdays("de")[0]).toMatch(/^Mo/);
  });

  it("keeps money in GBP pounds while following each language's number format", () => {
    expect(formatPounds(1024.5, "en")).toBe("£1,024.50");
    expect(formatPounds(1024.5, "de")).toContain("£");
    expect(formatPounds(1024.5, "de")).toContain("1.024,50");
    expect(formatPounds(1024.5, "fr")).toContain("£");
    expect(formatPounds(1024.5, "pl")).toContain("£");
    expect(formatPounds(1024.5, "ja")).toBe("£1,024.50");
  });

  it("keeps times in UK time (Europe/London) including BST", () => {
    // 8 July is British Summer Time (UTC+1), so 13:25 UTC is 14:25 UK time.
    const summer = new Date("2026-07-08T13:25:00Z");
    expect(formatTimeUk(summer, "en")).toBe("14:25");
    expect(formatTimeUk(summer, "ja")).toBe("14:25");
    expect(formatTimeUk(summer, "de")).toBe("14:25");
    // 8 November is GMT (UTC+0), so 13:25 UTC is 13:25 UK time.
    const winter = new Date("2026-11-08T13:25:00Z");
    expect(formatTimeUk(winter, "en")).toBe("13:25");
  });

  it("formats numbers and percentages per language", () => {
    expect(formatNumber(12345, "en")).toBe("12,345");
    expect(formatNumber(12345, "de")).toBe("12.345");
    expect(formatPercent(0.75, "en")).toBe("75%");
    expect(formatPercent(0.75, "de")).toContain("75");
  });
});

describe("locale detection and catalog", () => {
  afterEach(async () => {
    await i18n._useForTest("en");
  });

  it("lists every language in its own endonym", () => {
    expect(LOCALE_CATALOG.en.name).toBe("English");
    expect(LOCALE_CATALOG.de.name).toBe("Deutsch");
    expect(LOCALE_CATALOG.es.name).toBe("Español");
    expect(LOCALE_CATALOG.fr.name).toBe("Français");
    expect(LOCALE_CATALOG.it.name).toBe("Italiano");
    expect(LOCALE_CATALOG.ja.name).toBe("日本語");
    expect(LOCALE_CATALOG.pl.name).toBe("Polski");
    expect(LOCALE_CATALOG.pt.name).toBe("Português");
    expect(LOCALE_CATALOG.ru.name).toBe("Русский");
    expect(LOCALE_CATALOG.vi.name).toBe("Tiếng Việt");
    expect(LOCALE_CATALOG.zh.name).toBe("简体中文");
    expect(LOCALE_CATALOG.zh.bcp47).toBe("zh-Hans");
  });

  it("normalises regional tags and falls back to English for unsupported languages", () => {
    expect(normalizeLocale("en-GB")).toBe("en");
    expect(normalizeLocale("en_US")).toBe("en");
    expect(normalizeLocale("xx-YY")).toBeNull();
    expect(detectBrowserLocale(["xx-YY", "en-GB"])).toBe("en");
    expect(detectBrowserLocale(["xx-YY"])).toBe("en");
    expect(AVAILABLE_LOCALES.length).toBeGreaterThanOrEqual(1);
  });

  it("offers every language in the picker, follows the browser, remembers a choice and lets tests switch language", async () => {
    const makeStorage = () => {
      const store = new Map<string, string>();
      return {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      };
    };
    const local = makeStorage();
    const session = makeStorage();
    vi.stubGlobal("localStorage", local);
    vi.stubGlobal("sessionStorage", session);
    try {
      expect(AVAILABLE_LOCALES.map((item) => item.code)).toEqual([
        ...ALL_LOCALE_CODES,
      ]);
      expect(normalizeLocale("de-DE")).toBe("de");
      expect(normalizeLocale("nl-NL")).toBeNull();
      expect(detectBrowserLocale(["nl-NL", "ru-RU", "ja-JP"])).toBe("ru");
      expect(detectBrowserLocale(["nl-NL"])).toBe("en");

      expect(await i18n.set("de")).toBe(true);
      expect(i18n.locale).toBe("de");
      expect(local.getItem(LANGUAGE_STORAGE_KEY)).toBe("de");
      expect(detectInitialLocale()).toBe("de");

      session.setItem(TEST_LANGUAGE_STORAGE_KEY, "ru");
      expect(detectInitialLocale()).toBe("ru");
    } finally {
      vi.unstubAllGlobals();
    }

    for (const code of ALL_LOCALE_CODES) {
      await i18n._useForTest(code);
      expect(i18n.locale).toBe(code);
      expect(i18n.bcp47).toBe(LOCALE_CATALOG[code].bcp47);
      expect(i18n.m.home.screenTitles.home.trim().length).toBeGreaterThan(0);
    }
  });
});
