import {
  formatDay,
  formatShortDay,
  formatTimeUk,
  i18n,
  ukIsoDay,
} from "./i18n";

/** A calendar date such as 2026-11-08 without its weekday, for a narrow column: "8 Nov", or "8 Nov 2025". */
export function shortDayLabel(date: string, now = new Date()): string {
  return formatShortDay(date, i18n.locale, now);
}

/** A calendar date such as 2026-11-08 as people say it: "Sun 8 Nov", with the year if it isn't this year. */
export function dayLabel(date: string, now = new Date()): string {
  return formatDay(date, i18n.locale, now);
}

/** A moment as people say it: "today at 14:25", "yesterday at 02:30" or "Sun 8 Nov at 09:00", always in UK time. */
export function momentLabel(moment: string, now = new Date()): string {
  const value = new Date(moment);

  if (Number.isNaN(value.getTime())) {
    return moment;
  }

  const time = formatTimeUk(value, i18n.locale);
  const valueDay = ukIsoDay(value);
  const todayDay = ukIsoDay(now);
  const yesterdayDate = new Date(now.getTime() - 86_400_000);
  const yesterdayDay = ukIsoDay(yesterdayDate);

  if (valueDay === todayDay) {
    return i18n.t(i18n.m.common.dates.todayAt, { time });
  }

  if (valueDay === yesterdayDay) {
    return i18n.t(i18n.m.common.dates.yesterdayAt, { time });
  }

  return i18n.t(i18n.m.common.dates.dayAt, {
    day: dayLabel(valueDay, now),
    time,
  });
}
