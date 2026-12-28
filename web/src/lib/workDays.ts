import { dayWordsLower, isoDay } from "./days";
import { i18n } from "./i18n";

/** How long a chosen earlier day is remembered for a tray: long enough to write up several things in a row. */
const remembered = 30 * 60_000;

const chosen = new Map<string, { day: string; at: number }>();

/** The day work on a tray is being written up for, if one was chosen in the last half hour; otherwise today. */
export function workDayFor(label: string, now = new Date()): string {
  const kept = chosen.get(label);
  return kept && now.getTime() - kept.at < remembered ? kept.day : isoDay(now);
}

/** Remembers the day chosen for a tray, or forgets it when it's today again. */
export function chooseWorkDay(label: string, day: string, now = new Date()) {
  if (day === isoDay(now)) {
    chosen.delete(label);
  } else {
    chosen.set(label, { day, at: now.getTime() });
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

/** Adds the chosen earlier day to a confirmation message; leaves today's work unchanged. */
export function withRecordedDay(
  message: string,
  day: string,
  now = new Date(),
): string {
  if (day === isoDay(now)) {
    return message;
  }

  const m = i18n.m.work.workDays;
  const label = dayWordsLower(day, now);
  const suffix = i18n.t(m.datedSuffix, { day: label });
  if (message.includes(suffix)) {
    return message;
  }

  const trailingPrefixes = [
    m.newLabelPrefix,
    m.itsNewLabelPrefix,
    m.theNewLabelsPrefix,
    i18n.m.tray.outcomes.countedSinceNote.trim(),
  ]
    .filter(Boolean)
    .map(escapeRegExp);

  if (trailingPrefixes.length > 0) {
    const trailingSentence = new RegExp(
      `[.。](?=\\s*(?:${trailingPrefixes.join("|")}))`,
      "u",
    );
    const match = trailingSentence.exec(message);
    if (match && match.index !== undefined) {
      return `${message.slice(0, match.index)}${suffix}${message.slice(match.index)}`;
    }
  }

  // Japanese and Chinese end a sentence with their own full stop.
  const stop = /[.。]$/u.exec(message)?.[0] ?? ".";
  return `${message.replace(/[.。]$/u, "")}${suffix}${stop}`;
}
