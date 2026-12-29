import type { BenchChoice } from "./benchHealth";
import { listWords } from "./familyTree";
import { i18n } from "./i18n";
import { nestLocations } from "./locations";
import { byContainer, withEverythingInside, type Place } from "./places";
import type { ProductionRow } from "./production";
import { lineAmount } from "./sowing";
import { plantName } from "./work";

// The plant health check wizard: which places can be checked, which trays that means, and what was found, in words.

/** A place that can be checked, with how deep it sits and how many trays are in it, including places inside it. */
export type CheckablePlace = { place: Place; depth: number; trays: number };

/** A tray on the check list: its label and what grows in it. */
export type TrayToCheck = { id: string; labelCode: string; plants: string[] };

/** Every place holding trays, here or inside it, in the order they're kept in. Put-away places are left out. */
export function checkablePlaces(
  places: Place[],
  rows: ProductionRow[],
): CheckablePlace[] {
  const kept = places.filter((place) => !place.archived);

  return nestLocations(kept)
    .map(({ place, depth }) => {
      const inside = withEverythingInside(place.id, kept);
      const trays = new Set(
        rows
          .filter((row) => row.locationId && inside.has(row.locationId))
          .map((row) => row.containerId),
      );
      return { place, depth, trays: trays.size };
    })
    .filter((item) => item.trays > 0);
}

/** The places with trays due a check, matched by their full name, as that's how the list of due places gives them. */
export function duePlaces(
  options: CheckablePlace[],
  due: { name: string; trayCount: number | string }[],
): CheckablePlace[] {
  const waiting = new Map(
    due.map((item) => [item.name.toLowerCase(), Number(item.trayCount)]),
  );
  return options
    .filter(({ place }) =>
      waiting.has((place.path ?? place.name).toLowerCase()),
    )
    .map((option) => ({
      ...option,
      depth: 0,
      trays:
        waiting.get((option.place.path ?? option.place.name).toLowerCase()) ??
        option.trays,
    }));
}

/** The ticked place that already takes in this one, so ticking it again would add nothing. */
export function coveredBy(
  id: string,
  ticked: string[],
  places: Place[],
): Place | undefined {
  return places.find(
    (place) =>
      place.id !== id &&
      ticked.includes(place.id) &&
      withEverythingInside(place.id, places).has(id),
  );
}

/** What to call each of these places: its name, or its whole path where two share a name, such as a "Bench 1" in each greenhouse. */
export function placeLabels(places: Place[]): Map<string, string> {
  const named = (name: string) =>
    places.filter((place) => place.name === name).length;

  return new Map(
    places.map((place) => [
      place.id,
      named(place.name) > 1 ? (place.path ?? place.name) : place.name,
    ]),
  );
}

/** The trays in the ticked places, each once, under the place it stands in, in the order places are kept in. */
export function traysInPlaces(
  ticked: string[],
  places: Place[],
  rows: ProductionRow[],
): { placeId: string; placeName: string; trays: TrayToCheck[] }[] {
  const inside = new Set(
    ticked.flatMap((id) => [...withEverythingInside(id, places)]),
  );
  const trays = byContainer(
    rows.filter((row) => row.locationId && inside.has(row.locationId)),
  );

  const labels = placeLabels(places);

  return nestLocations(places)
    .map(({ place }) => ({
      placeId: place.id,
      placeName: labels.get(place.id) ?? place.name,
      trays: trays
        .filter((lines) => lines[0].locationId === place.id)
        .map((lines) => ({
          id: lines[0].containerId,
          labelCode: lines[0].labelCode,
          plants: lines.map(
            (line) =>
              `${lineAmount(line)} ${plantName(line.commonName, line.variety)}`,
          ),
        })),
    }))
    .filter((group) => group.trays.length > 0);
}

/** A note as part of a sentence: no full stop at the end, and lower case unless it starts with a name like BCMV. */
function inSentence(note: string): string {
  const bare = note.trim().replace(/\.+$/u, "");
  return /^.\p{Lu}/u.test(bare)
    ? bare
    : bare.charAt(0).toLowerCase() + bare.slice(1);
}

/** What was found, with the trays that share a note named together: "aphids on C2 and C3; scorch on C4". */
function whatWasFound(checks: { labelCode: string; findings: string }[]) {
  const m = i18n.m.work.healthCheck;
  const byNote = new Map<string, string[]>();

  for (const check of checks) {
    const note = inSentence(check.findings);
    byNote.set(note, [...(byNote.get(note) ?? []), check.labelCode]);
  }

  return [...byNote]
    .map(([note, labels]) =>
      labels.length > 3
        ? i18n.plural(m.findingOnTraysCount, labels.length, { note })
        : i18n.t(m.findingOnLabels, { note, labels: listWords(labels) }),
    )
    .join("; ");
}

/** The whole check in one sentence, such as "23 trays checked: 22 with no concerns and 1 minor problem (aphids on C000041)." */
export function checkSummary(
  checks: { labelCode: string; outcome: BenchChoice; findings: string }[],
): string {
  const m = i18n.m.work.healthCheck;
  const clear = checks.filter((check) => check.outcome === "Clear").length;
  const minor = checks.filter((check) => check.outcome === "MinorProblem");
  const suspected = checks.filter((check) => check.outcome === "Suspected");

  if (clear === checks.length) {
    return i18n.plural(m.summaryAllClear, checks.length);
  }

  const parts = [
    clear > 0 ? i18n.t(m.summaryClearPart, { count: clear }) : "",
    minor.length > 0
      ? i18n.plural(m.summaryMinorPart, minor.length, {
          details: whatWasFound(minor),
        })
      : "",
    suspected.length > 0
      ? i18n.plural(m.summarySuspectedPart, suspected.length, {
          details: whatWasFound(suspected),
        })
      : "",
  ].filter(Boolean);

  return i18n.plural(m.summaryWithFindings, checks.length, {
    findings: listWords(parts),
  });
}
