import { addDays } from "./days";

export interface RateChange {
  band: string;
  percent: number | string;
  from: string;
  setBy?: string | null;
  setAt?: string | null;
}

export interface VatRatePair {
  standard: number;
  reduced: number;
}

/**
 * Compares two ISO timestamps to sub-millisecond precision so saves on the same day within a millisecond still
 * sort in server order.
 */
function compareSetAt(a?: string | null, b?: string | null): number {
  if (!a || !b) {
    return 0;
  }

  const aMs = Date.parse(a);
  const bMs = Date.parse(b);

  if (Number.isNaN(aMs) || Number.isNaN(bMs)) {
    return a.localeCompare(b);
  }

  if (aMs !== bMs) {
    return aMs - bMs;
  }

  const fraction = (value: string) =>
    /\.(\d+)/.exec(value)?.[1]?.padEnd(9, "0").slice(0, 9) ?? "000000000";
  return fraction(a).localeCompare(fraction(b));
}

function rateForBand(
  changes: readonly RateChange[],
  band: "Standard" | "Reduced",
  day: string,
  fallback: number,
): number {
  const matching = changes
    .map((change, index) => ({ change, index }))
    .filter(({ change }) => change.band === band);

  if (matching.length === 0) {
    return fallback;
  }

  const onOrBefore = matching.filter(({ change }) => change.from <= day);

  if (onOrBefore.length > 0) {
    // Latest effective change wins; ties go by setAt, then list order (id).
    onOrBefore.sort(
      (a, b) =>
        b.change.from.localeCompare(a.change.from) ||
        compareSetAt(b.change.setAt, a.change.setAt) ||
        b.index - a.index,
    );
    return Number(onOrBefore[0].change.percent);
  }

  // Before the first change, use the earliest one; ties on that day go by earliest setAt, then latest id.
  matching.sort(
    (a, b) =>
      a.change.from.localeCompare(b.change.from) ||
      compareSetAt(a.change.setAt, b.change.setAt) ||
      b.index - a.index,
  );
  return Number(matching[0].change.percent);
}

/**
 * The standard and reduced VAT rates in force on a day, mirroring VatRates.On on the server:
 * the latest change on or before the day wins; before the first change, the earliest one applies;
 * ties go by setAt, then list order (id).
 */
export function ratesOn(
  changes: readonly RateChange[],
  day: string,
  fallback: VatRatePair,
): VatRatePair {
  if (!day) {
    return { standard: fallback.standard, reduced: fallback.reduced };
  }

  return {
    standard: rateForBand(changes, "Standard", day, fallback.standard),
    reduced: rateForBand(changes, "Reduced", day, fallback.reduced),
  };
}

/** A day as "1 April 2027". */
export function plainDay(day: string): string {
  return new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Each change after the starting rates, newest first, as a sentence: what the rate was until when and who changed
 * it to what, or, for a second change on the same day, from what to what.
 */
export function rateHistory(changes: RateChange[]): string[] {
  return changes
    .map((change, index) => ({ change, index }))
    .filter(({ change }) => change.setBy)
    .map(({ change, index }) => {
      const band = change.band === "Standard" ? "standard" : "reduced";
      const before = changes
        .slice(0, index)
        .filter((earlier) => earlier.band === change.band)
        .at(-1);
      const to = Number(change.percent);

      if (!before) {
        return `${change.setBy} set the ${band} rate to ${to}% on ${plainDay(change.from)}.`;
      }

      return before.from === change.from
        ? `${change.setBy} changed the ${band} rate again on ${plainDay(change.from)}, from ${Number(before.percent)}% to ${to}%.`
        : `The ${band} rate was ${Number(before.percent)}% until ${plainDay(addDays(change.from, -1))}. ${change.setBy} changed it to ${to}% on ${plainDay(change.from)}.`;
    })
    .reverse();
}
