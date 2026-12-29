import type { Schemas } from "./types";
import { i18n } from "./i18n";

export type Place = Schemas["LocationResponse"];
export type PlaceKind = Schemas["LocationKind"];

/** A place just added or chosen for drawing on the map. */
export type AddedPlace = {
  id: string;
  name: string;
  kind: PlaceKind;
  parentId: string | null;
};

export const placeKinds: { kind: PlaceKind; label: string }[] = [
  {
    kind: "Site",
    get label() {
      return i18n.m.places.places.site;
    },
  },
  {
    kind: "Greenhouse",
    get label() {
      return i18n.m.places.places.greenhouse;
    },
  },
  {
    kind: "Polytunnel",
    get label() {
      return i18n.m.places.places.polytunnel;
    },
  },
  {
    kind: "Bench",
    get label() {
      return i18n.m.places.places.bench;
    },
  },
  {
    kind: "Bay",
    get label() {
      return i18n.m.places.places.bay;
    },
  },
  {
    kind: "StandingBed",
    get label() {
      return i18n.m.places.places.standingBed;
    },
  },
  {
    kind: "ColdFrame",
    get label() {
      return i18n.m.places.places.coldFrame;
    },
  },
  {
    kind: "SalesArea",
    get label() {
      return i18n.m.places.places.salesArea;
    },
  },
  {
    kind: "Area",
    get label() {
      return i18n.m.places.places.area;
    },
  },
  {
    kind: "SeedStore",
    get label() {
      return i18n.m.places.places.seedStore;
    },
  },
  {
    kind: "SeedBox",
    get label() {
      return i18n.m.places.places.seedBox;
    },
  },
];

export function seedOnly(kind: PlaceKind) {
  return kind === "SeedStore" || kind === "SeedBox";
}

export function mayContain(parent: PlaceKind, child: PlaceKind) {
  return child !== "Site" && seedOnly(parent) === (child === "SeedBox");
}

export function seedPlaces(places: Place[]) {
  return places
    .filter((p) => !p.archived)
    .sort(
      (a, b) =>
        Number(seedOnly(b.kind)) - Number(seedOnly(a.kind)) ||
        (a.path || a.name).localeCompare(b.path || b.name, "en-GB", {
          numeric: true,
        }),
    );
}

export function kindLabel(kind: PlaceKind): string {
  return placeKinds.find((item) => item.kind === kind)?.label ?? kind;
}

/** Codes printed on place labels look like P0001; tray labels start with C. */
export function isPlaceCode(code: string): boolean {
  return /^P\d{4,}$/iu.test(code.trim());
}

export function findPlaceByCode(
  code: string,
  places: Place[],
  purpose: "work" | "open" = "work",
): Place | undefined {
  const wanted = code.trim().toUpperCase();
  // A Record work scan opens any place. A scan during tray work must
  // never select seed storage, even from the offline cache.
  return places.find(
    (place) =>
      (purpose === "open" || !seedOnly(place.kind)) &&
      place.labelCode.toUpperCase() === wanted,
  );
}

/** The place and everything inside it, however deep. */
export function withEverythingInside(id: string, places: Place[]): Set<string> {
  const found = new Set([id]);
  let grew = true;

  while (grew) {
    grew = false;

    for (const place of places) {
      if (place.parentId && found.has(place.parentId) && !found.has(place.id)) {
        found.add(place.id);
        grew = true;
      }
    }
  }

  return found;
}

/** Where a place could be moved to: anywhere not inside itself. */
export function possibleParents(id: string, places: Place[]): Place[] {
  const inside = withEverythingInside(id, places);
  return places
    .filter((place) => !inside.has(place.id) && !place.archived)
    .sort((a, b) => a.path.localeCompare(b.path, "en-GB", { numeric: true }));
}

/** Places a tray can stand in, by their full names: the ones in use first, then in number order. */
export function trayPlaces(places: Place[]): { id: string; label: string }[] {
  return places
    .filter(
      (place) =>
        place.kind !== "Site" && !seedOnly(place.kind) && !place.archived,
    )
    .sort(
      (a, b) =>
        (b.lastUsedAt ?? "").localeCompare(a.lastUsedAt ?? "") ||
        (a.path || a.name).localeCompare(b.path || b.name, "en-GB", {
          numeric: true,
        }),
    )
    .map((place) => ({ id: place.id, label: place.path || place.name }));
}

/** Production rows gathered by tray, as one tray can hold several batches. */
export function byContainer<T extends { containerId: string }>(
  rows: T[],
): T[][] {
  const trays = new Map<string, T[]>();

  for (const row of rows) {
    const tray = trays.get(row.containerId);
    if (tray) tray.push(row);
    else trays.set(row.containerId, [row]);
  }

  return [...trays.values()];
}

const betweenPlaces = " › ";

/** A place's full name as the server sends it, "Tunnel 1, Bench A", written as a path: "Tunnel 1 › Bench A". */
export const pathWords = (path: string) => path.replaceAll(", ", betweenPlaces);

/**
 * Each place's name after the names of the places it's inside, outermost first, so two benches called Bench A can be
 * told apart. The site is left out, as most nurseries have one, unless two places would otherwise read the same.
 */
export function placeTrails(places: Place[]): Map<string, string[]> {
  const byId = new Map(places.map((place) => [place.id, place]));

  const trailOf = (place: Place, withSite: boolean) => {
    const names = [place.name];
    const seen = new Set([place.id]);
    let above = place.parentId ? byId.get(place.parentId) : undefined;

    while (above && !seen.has(above.id)) {
      seen.add(above.id);
      if (withSite || above.kind !== "Site") names.unshift(above.name);
      above = above.parentId ? byId.get(above.parentId) : undefined;
    }

    return names;
  };

  const trails = new Map(
    places.map((place) => [place.id, trailOf(place, false)]),
  );
  const alike = new Map<string, number>();
  const wordsOf = (trail: string[]) => trail.join(betweenPlaces).toLowerCase();

  for (const trail of trails.values()) {
    alike.set(wordsOf(trail), (alike.get(wordsOf(trail)) ?? 0) + 1);
  }

  return new Map(
    places.map((place) => {
      const trail = trails.get(place.id)!;
      return [
        place.id,
        alike.get(wordsOf(trail))! > 1 ? trailOf(place, true) : trail,
      ];
    }),
  );
}

/** A place's whole path: "Tunnel 1 › Bench A". */
export const trailWords = (trail: string[]) => trail.join(betweenPlaces);
