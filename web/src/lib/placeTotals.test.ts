import { describe, expect, it } from "vitest";
import {
  containersFigure,
  cropsIn,
  growingPlaces,
  growingTotals,
  insideName,
  rowsIn,
  stageTotals,
  totalsByPlace,
  totalsWords,
  trayAmount,
} from "./placeTotals";
import type { Place } from "./places";
import type { ProductionRow } from "./production";

const place = (
  id: string,
  name: string,
  parentId: string | null,
  path: string,
  kind: Place["kind"] = "Bench",
): Place => ({
  id,
  name,
  kind,
  parentId,
  archived: false,
  photoIds: [],
  path,
  labelCode: `P-${id}`,
  lastUsedAt: null,
});

// Two greenhouses, each with a Bench 1.
const site = place("site", "Example Farm", null, "Example Farm", "Site");
const house1 = place("g1", "Greenhouse 1", "site", "Greenhouse 1");
const house2 = place("g2", "Greenhouse 2", "site", "Greenhouse 2");
const bench1a = place("g1b1", "Bench 1", "g1", "Greenhouse 1, Bench 1");
const bench1b = place("g2b1", "Bench 1", "g2", "Greenhouse 2, Bench 1");
const bay = place("g2b1a", "Bay A", "g2b1", "Greenhouse 2, Bench 1, Bay A");
const store = place("store", "Cold frame", "site", "Cold frame");
const places = [site, house1, house2, bench1a, bench1b, bay, store];

let next = 0;
const row = (over: Partial<ProductionRow>): ProductionRow => {
  next += 1;
  return {
    containerId: `c${next}`,
    labelCode: `C${String(next).padStart(6, "0")}`,
    batchId: `b${next}`,
    traceabilityCode: `B${next}`,
    plantId: "lavender",
    commonName: "Lavender",
    variety: "Hidcote",
    botanicalName: null,
    quantity: 10,
    stage: "Sown",
    stageSince: "2026-12-01T10:00:00Z",
    locationName: null,
    potSizeName: null,
    supplierName: null,
    hasPhoto: false,
    locationId: "g2",
    notCounted: false,
    ...over,
  };
};

describe("rowsIn", () => {
  const rows = [
    row({ locationId: "g1b1", labelCode: "A" }),
    row({ locationId: "g2b1", labelCode: "B" }),
    row({ locationId: "g2b1a", labelCode: "C" }),
    row({ locationId: "g2", labelCode: "D" }),
    row({ locationId: null, labelCode: "E" }),
  ];
  const labels = (id: string) =>
    rowsIn(id, places, rows).map((item) => item.labelCode);

  it("takes in every place inside, and tells two benches of one name apart", () => {
    expect(labels("g2")).toEqual(["B", "C", "D"]);
    expect(labels("g1b1")).toEqual(["A"]);
    expect(labels("g2b1")).toEqual(["B", "C"]);
    expect(labels("site")).toEqual(["A", "B", "C", "D"]);
    expect(labels("store")).toEqual([]);
  });
});

describe("growingTotals", () => {
  it("counts a tray with two crops once, and trays nobody has counted apart", () => {
    const shared = { containerId: "shared" };
    expect(
      growingTotals([
        row({ ...shared, quantity: 12 }),
        row({ ...shared, quantity: 8, plantId: "thyme" }),
        row({ quantity: 0, notCounted: true }),
      ]),
    ).toEqual({ plants: 20, trays: 2, crops: 2, uncounted: 1 });
  });

  it("gives every place the totals its own page shows", () => {
    const rows = [
      row({ locationId: "g2", quantity: 5 }),
      row({ locationId: "g2b1", quantity: 7 }),
      row({ locationId: "g2b1a", quantity: 11 }),
      row({ locationId: "g1b1", quantity: 100 }),
    ];
    const totals = totalsByPlace(places, rows);

    for (const { id } of places) {
      expect(totals.get(id)).toEqual(growingTotals(rowsIn(id, places, rows)));
    }
    expect(totals.get("g2")?.plants).toBe(23);
    expect(totals.get("store")?.trays).toBe(0);
  });
});

describe("totalsWords", () => {
  const counted = (quantity: number) => row({ quantity });
  const uncounted = () => row({ quantity: 0, notCounted: true });

  it.each<[string, ProductionRow[]]>([
    ["1 plant in 1 tray", [counted(1)]],
    ["30 plants in 2 trays", [counted(10), counted(20)]],
    ["1,250 plants in 1 tray", [counted(1250)]],
    ["1 tray, not counted yet", [uncounted()]],
    ["2 trays, not counted yet", [uncounted(), uncounted()]],
    ["10 plants in 2 trays, 1 not counted yet", [counted(10), uncounted()]],
    ["Nothing growing", []],
    [
      "5 plants in 1 group of pots",
      [row({ quantity: 5, containerKind: "PotGroup" })],
    ],
    [
      "5 plants in 1 garden bed",
      [row({ quantity: 5, containerKind: "GardenBed" })],
    ],
    [
      "15 plants in 1 tray and 1 garden bed",
      [counted(10), row({ quantity: 5, containerKind: "GardenBed" })],
    ],
    [
      "9 plants in 2 garden beds",
      [
        row({ quantity: 5, containerKind: "GardenBed" }),
        row({ quantity: 4, containerKind: "GardenBed" }),
      ],
    ],
    [
      "15 plants in 2 trays and pots",
      [counted(10), row({ quantity: 5, containerKind: "PotGroup" })],
    ],
  ])("says %s", (words, rows) => {
    expect(totalsWords(rows)).toBe(words);
  });
});

describe("containersFigure", () => {
  it.each<[string, Partial<ProductionRow>[], number, string]>([
    ["one tray", [{}], 1, "Tray"],
    ["several trays", [{}, {}, {}], 3, "Trays"],
    ["one garden bed", [{ containerKind: "GardenBed" }], 1, "Garden bed"],
    [
      "trays and pots",
      [{}, { containerKind: "PotGroup" }],
      2,
      "Trays and pots",
    ],
    [
      "trays and garden beds",
      [{}, { containerKind: "GardenBed" }, { containerKind: "GardenBed" }],
      3,
      "Trays and garden beds",
    ],
  ])("names %s by what is there", (_, rows, count, label) => {
    expect(containersFigure(rows.map(row))).toEqual({ count, label });
  });

  it("counts a tray holding two crops once", () => {
    const shared = row({});
    expect(
      containersFigure([
        shared,
        { ...shared, batchId: "b-other", plantId: "salvia" },
      ]),
    ).toEqual({ count: 1, label: "Tray" });
  });
});

describe("stageTotals", () => {
  it("puts the stages in growing order and leaves none of the plants out", () => {
    expect(
      stageTotals([
        row({ stage: "Ready", quantity: 30 }),
        row({ stage: "Sown", quantity: 40 }),
        row({ stage: "Sown", quantity: 0, notCounted: true }),
        row({ stage: null, quantity: 3 }),
      ]),
    ).toEqual([
      { label: "Sown", total: "40 + 1 tray" },
      { label: "Ready", total: "30" },
      { label: "Stage not recorded", total: "3" },
    ]);
  });
});

describe("growingPlaces", () => {
  it("offers places with something growing in them or inside them, by their full paths in number order", () => {
    const tenth = place("g2b10", "Bench 10", "g2", "Greenhouse 2, Bench 10");
    const rows = [
      row({ locationId: "g2b1a" }),
      row({ locationId: "g1b1" }),
      row({ locationId: "g2b10" }),
    ];
    expect(
      growingPlaces([...places, tenth], rows).map((item) => item.label),
    ).toEqual([
      "Example Farm",
      "Greenhouse 1",
      "Greenhouse 1, Bench 1",
      "Greenhouse 2",
      "Greenhouse 2, Bench 1",
      "Greenhouse 2, Bench 1, Bay A",
      "Greenhouse 2, Bench 10",
    ]);
  });

  it("keeps the chosen place on offer once it has been emptied", () => {
    expect(growingPlaces(places, [], "store")).toEqual([
      { id: "store", label: "Cold frame" },
    ]);
  });
});

describe("cropsIn", () => {
  it("groups trays by plant, with the most plants first", () => {
    const crops = cropsIn([
      row({ plantId: "thyme", commonName: "Thyme", quantity: 5 }),
      row({ quantity: 20 }),
      row({ plantId: "thyme", commonName: "Thyme", quantity: 30 }),
      row({ plantId: "basil", commonName: "Basil", quantity: 20 }),
    ]);

    expect(crops.map((crop) => [crop.commonName, crop.trays.length])).toEqual([
      ["Thyme", 2],
      ["Basil", 1],
      ["Lavender", 1],
    ]);
  });

  it("lists a tray shared by two crops under each, and says so", () => {
    const shared = { containerId: "shared", labelCode: "C000900" };
    const crops = cropsIn([
      row({ ...shared, quantity: 12 }),
      row({ ...shared, quantity: 8, plantId: "thyme", commonName: "Thyme" }),
      row({ quantity: 1 }),
    ]);

    expect(
      crops.map((crop) =>
        crop.trays.map((tray) => [tray.lines[0].quantity, tray.shared]),
      ),
    ).toEqual([
      [
        [1, false],
        [12, true],
      ],
      [[8, true]],
    ]);
  });

  it("keeps trays in the same place together, in number order", () => {
    const [crop] = cropsIn([
      row({ labelCode: "C3", locationName: "Greenhouse 2, Bench 10" }),
      row({ labelCode: "C2", locationName: "Greenhouse 2, Bench 2" }),
      row({ labelCode: "C1", locationName: "Greenhouse 2, Bench 10" }),
      row({ labelCode: "C4", locationName: "Greenhouse 2" }),
    ]);

    expect(crop.trays.map((tray) => tray.labelCode)).toEqual([
      "C4",
      "C2",
      "C1",
      "C3",
    ]);
  });
});

describe("trayAmount", () => {
  it.each<[string, Partial<ProductionRow>[]]>([
    ["120 plants", [{ quantity: 120 }]],
    ["1 plant", [{ quantity: 1 }]],
    ["32 plants", [{ quantity: 12 }, { quantity: 20 }]],
    [
      "About 200 seeds",
      [
        {
          quantity: 0,
          notCounted: true,
          sown: {
            sownAs: "About",
            sownAmount: 200,
            packetShare: null,
            packetSays: null,
          },
        },
      ],
    ],
    ["Not counted yet", [{ quantity: 0, notCounted: true }]],
    [
      "12 plants, and some not counted yet",
      [{ quantity: 12 }, { quantity: 0, notCounted: true }],
    ],
  ])("says %s", (words, lines) => {
    expect(trayAmount(lines.map(row))).toBe(words);
  });
});

describe("insideName", () => {
  const byId = new Map(places.map((place) => [place.id, place]));
  it("names a place inside this one without repeating this one", () => {
    expect(insideName("g2b1a", house2, byId)).toBe("Bench 1, Bay A");
    expect(insideName("g2b1", site, byId)).toBe("Greenhouse 2, Bench 1");
  });

  it("says nothing for a tray standing in this place itself", () => {
    expect(insideName("g2", house2, byId)).toBeNull();
  });
});
