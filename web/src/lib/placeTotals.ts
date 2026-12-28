import {
  containerKindLabel,
  containerKindPlural,
  type ContainerKind,
} from "./batchPurpose";
import { capitalFirst, formatList, formatNumber, i18n } from "./i18n";
import { byContainer, withEverythingInside, type Place } from "./places";
import {
  chipTotal,
  plantsByStage,
  stages,
  totalPlants,
  uncountedTrays,
  type ProductionRow,
} from "./production";
import { measured, seedOnly } from "./sowing";

// What's growing in a place, counting every place inside it. The place's own page, the list of places and Production
// all work it out here, so they always agree.

/** A place's plants, the trays and pots holding them, the different plants, and the trays nobody has counted yet. */
export type GrowingTotals = {
  plants: number;
  trays: number;
  crops: number;
  uncounted: number;
};

export const formatCount = (count: number) => formatNumber(count, i18n.locale);

/** The rows standing in a place or in any place inside it. Goes by id, as two greenhouses can each have a Bench 1. */
export function rowsIn(
  placeId: string,
  places: Place[],
  rows: ProductionRow[],
): ProductionRow[] {
  const inside = withEverythingInside(placeId, places);
  return rows.filter((row) => row.locationId && inside.has(row.locationId));
}

export const growingTotals = (rows: ProductionRow[]): GrowingTotals => ({
  plants: totalPlants(rows),
  trays: new Set(rows.map((row) => row.containerId)).size,
  crops: new Set(rows.map((row) => row.plantId)).size,
  uncounted: uncountedTrays(rows).all,
});

/** The rows in each place, places inside it included, for showing many places at once. */
export function rowsByPlace<Row extends { locationId?: string | null }>(
  places: Place[],
  rows: Row[],
): Map<string, Row[]> {
  const parents = new Map(places.map((place) => [place.id, place.parentId]));
  const found = new Map<string, Row[]>(places.map((place) => [place.id, []]));

  for (const row of rows) {
    const seen = new Set<string>();
    let at = row.locationId;

    while (at && found.has(at) && !seen.has(at)) {
      seen.add(at);
      found.get(at)!.push(row);
      at = parents.get(at) ?? null;
    }
  }

  return found;
}

export const totalsByPlace = (
  places: Place[],
  rows: ProductionRow[],
): Map<string, GrowingTotals> =>
  new Map(
    [...rowsByPlace(places, rows)].map(([id, inside]) => [
      id,
      growingTotals(inside),
    ]),
  );

/** How many trays, or garden beds or groups of pots if that's all they are: "3 trays", "1 garden bed", "5 trays and pots". */
export function containersWords(rows: ProductionRow[]): string {
  const kinds = new Map<string, ContainerKind>(
    rows.map((row) => [row.containerId, row.containerKind ?? "Tray"]),
  );
  const counts = new Map<ContainerKind, number>();
  for (const kind of kinds.values()) {
    counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }

  if (counts.size === 2 && counts.has("Tray") && counts.has("PotGroup")) {
    return i18n.plural(i18n.m.places.placeTotals.traysAndPots, kinds.size);
  }

  return formatList(
    [...counts].map(([kind, count]) =>
      i18n.plural(i18n.m.places.placeTotals.containers[kind], count),
    ),
    i18n.locale,
  );
}

/** The container figure for a summary: the number of trays, beds and pot groups, and a label naming the kinds there, such as 8 "Trays", 1 "Garden bed" or 4 "Trays and garden beds". */
export function containersFigure(rows: ProductionRow[]): {
  count: number;
  label: string;
} {
  const kinds = new Map<string, ContainerKind>(
    rows.map((row) => [row.containerId, row.containerKind ?? "Tray"]),
  );
  const present = [...new Set(kinds.values())];
  const count = kinds.size;
  const label =
    present.length === 2 &&
    present.includes("Tray") &&
    present.includes("PotGroup")
      ? i18n.plural(i18n.m.places.placeTotals.traysAndPots2, present.length, {
          present:
            count === 1
              ? containerKindLabel(present[0])
              : containerKindPlural(present[0]),
        })
      : present.length === 1
        ? count === 1
          ? containerKindLabel(present[0])
          : containerKindPlural(present[0])
        : formatList(
            present.map((kind) => containerKindPlural(kind)),
            i18n.locale,
          );
  return {
    count,
    label: capitalFirst(label),
  };
}

export const plantsWords = (count: number) =>
  i18n.plural(i18n.m.places.placeTotals.plants, count);

/** What's growing, in a few words: "340 plants in 3 trays", "1 tray, not counted yet", or "Nothing growing". */
export function totalsWords(rows: ProductionRow[]): string {
  if (rows.length === 0) {
    return i18n.m.places.placeTotals.nothingGrowing;
  }

  const { plants, uncounted } = growingTotals(rows);
  const containers = containersWords(rows);

  if (plants === 0 && uncounted > 0) {
    return i18n.t(i18n.m.places.placeTotals.notCountedYet, { containers });
  }

  return i18n.plural(
    uncounted > 0
      ? i18n.m.places.placeTotals.plantsInSomeNotCounted
      : i18n.m.places.placeTotals.plantsIn,
    plants,
    { containers, uncounted: formatCount(uncounted) },
  );
}

/** The plants at each stage that has any, in growing order, counted as Production counts them. */
export function stageTotals(
  rows: ProductionRow[],
): { label: string; total: string }[] {
  const counts = plantsByStage(rows);
  const uncounted = uncountedTrays(rows).byStage;
  const unstaged = rows.filter((row) => !row.stage);

  return [
    ...stages
      .filter(({ stage }) => counts.has(stage) || uncounted.has(stage))
      .map(({ stage, label }) => ({
        label,
        total: chipTotal(counts.get(stage) ?? 0, uncounted.get(stage) ?? 0),
      })),
    ...(unstaged.length > 0
      ? [
          {
            label: i18n.m.places.placeTotals.stageNotRecorded,
            total: chipTotal(
              totalPlants(unstaged),
              uncountedTrays(unstaged).all,
            ),
          },
        ]
      : []),
  ];
}

/** The places Production can be filtered to: those with something growing in them or inside them, and the one chosen. */
export function growingPlaces(
  places: Place[],
  rows: { locationId?: string | null }[],
  chosen?: string,
): { id: string; label: string }[] {
  const inside = rowsByPlace(places, rows);

  const labelOf = (place: Place) => place.path || place.name;
  const counts = new Map<string, number>();
  for (const place of places) {
    if (place.archived) continue;
    const label = labelOf(place);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return places
    .filter(
      (place) =>
        !place.archived &&
        (place.id === chosen || inside.get(place.id)!.length > 0),
    )
    .map((place) => {
      const label = labelOf(place);
      return {
        id: place.id,
        label:
          (counts.get(label) ?? 0) > 1
            ? `${label} (${place.labelCode})`
            : label,
      };
    })
    .sort((a, b) =>
      a.label.localeCompare(b.label, i18n.locale, { numeric: true }),
    );
}

/** One tray of a crop: its lines for that crop only, and whether it holds other plants too. */
export type CropTray = {
  id: string;
  labelCode: string;
  lines: ProductionRow[];
  shared: boolean;
};

export type Crop = {
  plantId: string;
  commonName: string;
  variety: string | null;
  hasPhoto: boolean;
  rows: ProductionRow[];
  trays: CropTray[];
};

const inNumberOrder = (a: string, b: string) =>
  a.localeCompare(b, i18n.locale, { numeric: true });

/** What's growing, gathered by plant, with the most plants first. Each crop's trays are in order of where they stand. */
export function cropsIn(rows: ProductionRow[]): Crop[] {
  const plantsIn = new Map<string, Set<string>>();
  const byPlant = new Map<string, ProductionRow[]>();

  for (const row of rows) {
    const plants = plantsIn.get(row.containerId) ?? new Set();
    plantsIn.set(row.containerId, plants.add(row.plantId));
    const lines = byPlant.get(row.plantId);
    if (lines) lines.push(row);
    else byPlant.set(row.plantId, [row]);
  }

  return [...byPlant.values()]
    .map((lines) => ({
      plantId: lines[0].plantId,
      commonName: lines[0].commonName,
      variety: lines[0].variety,
      hasPhoto: lines[0].hasPhoto,
      rows: lines,
      trays: byContainer(lines)
        .map((tray) => ({
          id: tray[0].containerId,
          labelCode: tray[0].labelCode,
          lines: tray,
          shared: plantsIn.get(tray[0].containerId)!.size > 1,
        }))
        .sort(
          (a, b) =>
            inNumberOrder(
              a.lines[0].locationName ?? "",
              b.lines[0].locationName ?? "",
            ) || inNumberOrder(a.labelCode, b.labelCode),
        ),
    }))
    .sort(
      (a, b) =>
        totalPlants(b.rows) - totalPlants(a.rows) ||
        a.commonName.localeCompare(b.commonName, "en-GB") ||
        (a.variety ?? "").localeCompare(b.variety ?? "", "en-GB"),
    );
}

/** How much of a crop is in one tray: "120 plants", or the seed sown if nobody has counted it. */
export function trayAmount(lines: ProductionRow[]): string {
  const counted = lines.filter((line) => !line.notCounted);

  if (counted.length === 0) {
    const [line] = lines;
    return lines.length === 1 && measured(line.sown)
      ? seedOnly(line.sown)
      : i18n.m.places.placeTotals.notCountedYet2;
  }

  const amount = plantsWords(totalPlants(counted));
  return counted.length < lines.length
    ? i18n.t(i18n.m.places.placeTotals.andSomeNotCountedYet, { amount })
    : amount;
}

/** Where a tray stands inside a place, such as "Bench 1, Bay A", or null when it stands in the place itself. */
export function insideName(
  locationId: string | null,
  here: Place,
  places: ReadonlyMap<string, Place>,
): string | null {
  if (!locationId || locationId === here.id) {
    return null;
  }

  const at = places.get(locationId);
  const path = at?.path || at?.name || null;
  const prefix = `${here.path || here.name}, `;
  return here.kind !== "Site" && path?.startsWith(prefix)
    ? path.slice(prefix.length)
    : path;
}
