import { LOCALE_CATALOG, type LocaleCode } from "./types";

export const UK_TIME_ZONE = "Europe/London";

const numberFormatCache = new Map<string, Intl.NumberFormat>();
const poundsFormatCache = new Map<LocaleCode, Intl.NumberFormat>();
const percentFormatCache = new Map<LocaleCode, Intl.NumberFormat>();

function bcp47(locale: LocaleCode): string {
  return LOCALE_CATALOG[locale].bcp47;
}

export function formatNumber(
  value: number,
  locale: LocaleCode,
  options?: Intl.NumberFormatOptions,
): string {
  const key = options ? `${locale}:${JSON.stringify(options)}` : locale;
  let formatter = numberFormatCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(bcp47(locale), options);
    numberFormatCache.set(key, formatter);
  }
  return formatter.format(value);
}

/** Pounds and pence formatted for the active language, always in GBP with the £ symbol. */
export function formatPounds(value: number, locale: LocaleCode): string {
  let formatter = poundsFormatCache.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(bcp47(locale), {
      style: "currency",
      currency: "GBP",
      currencyDisplay: "narrowSymbol",
    });
    poundsFormatCache.set(locale, formatter);
  }
  return formatter.format(value);
}

/** Whole-number percentage formatted for the active language. */
export function formatPercent(rate: number, locale: LocaleCode): string {
  if (locale === "en") {
    return `${Math.round(rate * 100)}%`;
  }
  let formatter = percentFormatCache.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(bcp47(locale), {
      style: "percent",
      maximumFractionDigits: 0,
    });
    percentFormatCache.set(locale, formatter);
  }
  return formatter.format(rate);
}

function parseIsoDay(
  date: string,
): { year: number; month: number; day: number } | null {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) {
    return null;
  }
  return { year, month, day };
}

/** Calendar day in UK time, e.g. "2026-11-08". */
export function ukIsoDay(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: UK_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
}

/** Calendar year in UK time. */
function ukYear(date: Date): number {
  return Number(ukIsoDay(date).slice(0, 4));
}

/** A calendar date such as 2026-11-08 as people say it: "Sun 8 Nov", with the year if it isn't this year. */
export function formatDay(
  date: string,
  locale: LocaleCode,
  now = new Date(),
): string {
  const parsed = parseIsoDay(date);
  if (!parsed) {
    return date;
  }

  // Noon UTC ensures the calendar date never shifts across midnight in Europe/London.
  const value = new Date(
    Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0),
  );
  const sameYear = parsed.year === ukYear(now);

  if (locale === "en") {
    const part = (options: Intl.DateTimeFormatOptions) =>
      value.toLocaleDateString("en-GB", {
        ...options,
        timeZone: UK_TIME_ZONE,
      });
    const words = `${part({ weekday: "short" })} ${parsed.day} ${part({ month: "short" })}`;
    return sameYear ? words : `${words} ${parsed.year}`;
  }

  return new Intl.DateTimeFormat(bcp47(locale), {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: UK_TIME_ZONE,
  }).format(value);
}

/** A calendar date without its weekday, for a narrow column: "8 Nov", or "8 Nov 2025". */
export function formatShortDay(
  date: string,
  locale: LocaleCode,
  now = new Date(),
): string {
  const parsed = parseIsoDay(date);
  if (!parsed) {
    return date;
  }

  const value = new Date(
    Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0),
  );
  const sameYear = parsed.year === ukYear(now);

  if (locale === "en") {
    const month = value.toLocaleDateString("en-GB", {
      month: "short",
      timeZone: UK_TIME_ZONE,
    });
    const words = `${parsed.day} ${month}`;
    return sameYear ? words : `${words} ${parsed.year}`;
  }

  return new Intl.DateTimeFormat(bcp47(locale), {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: UK_TIME_ZONE,
  }).format(value);
}

/** Time of day always in UK time (Europe/London), 24-hour clock. */
export function formatTimeUk(date: Date, locale: LocaleCode): string {
  return new Intl.DateTimeFormat(bcp47(locale), {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: UK_TIME_ZONE,
  }).format(date);
}

/** "November 2026" in the active language. */
export function formatMonthYear(
  year: number,
  monthIndex: number,
  locale: LocaleCode,
): string {
  return new Intl.DateTimeFormat(bcp47(locale), {
    month: "long",
    year: "numeric",
    timeZone: UK_TIME_ZONE,
  }).format(new Date(Date.UTC(year, monthIndex, 15, 12, 0, 0)));
}

/** "Nov 2026" in the active language. */
export function formatMonthShort(
  year: number,
  monthIndex: number,
  locale: LocaleCode,
): string {
  return new Intl.DateTimeFormat(bcp47(locale), {
    month: "short",
    year: "numeric",
    timeZone: UK_TIME_ZONE,
  }).format(new Date(Date.UTC(year, monthIndex, 15, 12, 0, 0)));
}

/** "Thursday 12 November 2026", for screen readers and date summaries. */
export function formatLongDay(date: string, locale: LocaleCode): string {
  const parsed = parseIsoDay(date);
  if (!parsed) {
    return date;
  }

  return new Intl.DateTimeFormat(bcp47(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: UK_TIME_ZONE,
  }).format(
    new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0)),
  );
}

/** "12 November 2026" in the active language. */
export function formatPlainDay(date: string, locale: LocaleCode): string {
  const parsed = parseIsoDay(date);
  if (!parsed) {
    return date;
  }

  return new Intl.DateTimeFormat(bcp47(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: UK_TIME_ZONE,
  }).format(
    new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0)),
  );
}

/** "3 March" in the active language, with the year when it isn't this year. */
export function formatDayAndMonth(
  date: Date,
  locale: LocaleCode,
  today = new Date(),
): string {
  return date.toLocaleDateString(bcp47(locale), {
    day: "numeric",
    month: "long",
    ...(date.getFullYear() === today.getFullYear() ? {} : { year: "numeric" }),
  });
}

/** Seven short weekday labels starting on Monday, matching Hortiplanner's Monday-first calendars. */
export function mondayWeekdays(locale: LocaleCode): string[] {
  const formatter = new Intl.DateTimeFormat(bcp47(locale), {
    weekday: "short",
    timeZone: "UTC",
  });
  // 2026-01-05 is a Monday.
  return Array.from({ length: 7 }, (_, index) =>
    formatter.format(new Date(Date.UTC(2026, 0, 5 + index, 12, 0, 0))),
  );
}

/** Twelve full month names in the active language, January first. */
export function monthNames(locale: LocaleCode): string[] {
  const formatter = new Intl.DateTimeFormat(bcp47(locale), {
    month: "long",
    timeZone: "UTC",
  });
  return Array.from({ length: 12 }, (_, index) =>
    formatter.format(new Date(Date.UTC(2026, index, 15, 12, 0, 0))),
  );
}

/** "12 Nov 2026", always with the year, in UK time. */
export function formatDateWithYear(
  date: Date | string,
  locale: LocaleCode,
): string {
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) {
    return typeof date === "string" ? date : "";
  }
  return new Intl.DateTimeFormat(bcp47(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: UK_TIME_ZONE,
  }).format(value);
}

const listFormatCache = new Map<LocaleCode, Intl.ListFormat>();

/** Joins names cleanly in the active language: "A, B and C" in UK English. */
export function formatList(
  items: readonly string[],
  locale: LocaleCode,
): string {
  if (items.length <= 1) {
    return items[0] ?? "";
  }
  if (locale === "en") {
    return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
  }
  let formatter = listFormatCache.get(locale);
  if (!formatter) {
    formatter = new Intl.ListFormat(bcp47(locale), {
      style: "long",
      type: "conjunction",
    });
    listFormatCache.set(locale, formatter);
  }
  return formatter.format(items);
}

/** A sentence with its first letter made a capital, for one that opens with a filled-in name or list. */
export const capitalFirst = (sentence: string) =>
  sentence.charAt(0).toUpperCase() + sentence.slice(1);
