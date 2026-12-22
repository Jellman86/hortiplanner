import { describe, expect, it } from "vitest";
import {
  findPlaceByCode,
  seedPlaces,
  mayContain,
  isPlaceCode,
  pathWords,
  placeTrails,
  possibleParents,
  trailWords,
  trayPlaces,
  withEverythingInside,
  type Place,
} from "./places";

const place = (
  id: string,
  name: string,
  parentId: string | null,
  kind: Place["kind"] = "Bench",
): Place => ({
  id,
  name,
  kind,
  parentId,
  archived: false,
  photoIds: [],
  path: name,
  labelCode: `P000${id}`,
  lastUsedAt: null,
});

const farm = place("1", "Farm", null, "Site");
const house = { ...place("2", "Greenhouse 1", "1", "Greenhouse") };
const bench10 = {
  ...place("3", "Bench 10", "2"),
  path: "Greenhouse 1, Bench 10",
};
const bench2 = { ...place("4", "Bench 2", "2"), path: "Greenhouse 1, Bench 2" };
const all = [farm, house, bench10, bench2];

describe("place codes", () => {
  it("tells place labels from tray labels", () => {
    expect(isPlaceCode("P0001")).toBe(true);
    expect(isPlaceCode(" p0012 ")).toBe(true);
    expect(isPlaceCode("C000001")).toBe(false);
  });

  it("finds a place by its code, ignoring capitals", () => {
    expect(findPlaceByCode("p0003", all)?.name).toBe("Bench 10");
  });
});

describe("nesting", () => {
  it("keeps seed boxes available for opening, but out of every work destination", () => {
    const store = place("5", "Cupboard", farm.id, "SeedStore");
    const box = place("6", "Top box", store.id, "SeedBox");
    const small = place("7", "Inside", box.id, "SeedBox");
    const mixed = [...all, box, store, small];
    expect(findPlaceByCode(box.labelCode, mixed, "open")).toBe(box);
    expect(findPlaceByCode(box.labelCode, mixed)).toBeUndefined();
    expect(trayPlaces(mixed)).toEqual(trayPlaces(all));
    expect(
      seedPlaces(mixed)
        .slice(0, 3)
        .map((p) => p.id),
    ).toEqual(["5", "7", "6"]);
    expect(mayContain(box.kind, small.kind)).toBe(true);
    expect(mayContain(store.kind, "Bench")).toBe(false);
    expect(mayContain(farm.kind, box.kind)).toBe(false);
    expect(mayContain(box.kind, store.kind)).toBe(false);
    expect([...withEverythingInside(store.id, mixed)]).toEqual(["5", "6", "7"]);
  });
  it("finds everything inside a place", () => {
    expect([...withEverythingInside("1", all)].sort()).toEqual([
      "1",
      "2",
      "3",
      "4",
    ]);
  });

  it("never offers to put a place inside itself", () => {
    expect(possibleParents("2", all).map((item) => item.id)).toEqual(["1"]);
  });

  it("lists places for trays in number order, without the site", () => {
    expect(trayPlaces(all).map((item) => item.label)).toEqual([
      "Greenhouse 1",
      "Greenhouse 1, Bench 2",
      "Greenhouse 1, Bench 10",
    ]);
  });

  it("puts places in use first", () => {
    const used = { ...bench10, lastUsedAt: "2026-11-09T10:00:00Z" };
    expect(
      trayPlaces([farm, house, used, bench2]).map((item) => item.label)[0],
    ).toBe("Greenhouse 1, Bench 10");
  });
});

describe("where a place is", () => {
  const words = (places: Place[], id: string) =>
    trailWords(placeTrails(places).get(id)!);

  it("names the places it's inside, so same-named benches differ", () => {
    const tunnel = place("5", "Tunnel 1", "1", "Polytunnel");
    const benches = [
      place("6", "Bench A", "2"),
      place("7", "Bench A", "5"),
      place("8", "Bay 1", "7", "Bay"),
    ];
    const places = [farm, house, tunnel, ...benches];
    expect(words(places, "6")).toBe("Greenhouse 1 › Bench A");
    expect(words(places, "7")).toBe("Tunnel 1 › Bench A");
    expect(words(places, "8")).toBe("Tunnel 1 › Bench A › Bay 1");
    expect(words(places, "5")).toBe("Tunnel 1");
    expect(words(places, "1")).toBe("Farm");
  });

  it("adds the site when two sites have a place of the same name", () => {
    const places = [
      farm,
      place("9", "Yard", null, "Site"),
      place("5", "Tunnel 1", "1", "Polytunnel"),
      place("6", "Tunnel 1", "9", "Polytunnel"),
    ];
    expect(words(places, "5")).toBe("Farm › Tunnel 1");
    expect(words(places, "6")).toBe("Yard › Tunnel 1");
  });

  it("stops at a place recorded inside itself", () => {
    const places = [place("5", "A", "6"), place("6", "B", "5")];
    expect(words(places, "5")).toBe("B › A");
  });

  it("writes the server's full name the same way", () => {
    expect(pathWords("Tunnel 1, Bench A")).toBe("Tunnel 1 › Bench A");
    expect(pathWords("Tunnel 1")).toBe("Tunnel 1");
  });
});
