import { describe, expect, it } from "vitest";
import {
  checkablePlaces,
  checkSummary,
  coveredBy,
  duePlaces,
  traysInPlaces,
} from "./healthCheck";
import type { Place } from "./places";
import type { ProductionRow } from "./production";

const place = (
  id: string,
  name: string,
  parentId: string | null = null,
  archived = false,
): Place => ({
  id,
  name,
  kind: "Bench",
  parentId,
  archived,
  photoIds: [],
  path: name,
  labelCode: `P000${id}`,
  lastUsedAt: null,
});

const row = (
  containerId: string,
  locationId: string | null,
  commonName = "Basil",
  batch = "b1",
): ProductionRow => ({
  containerId,
  labelCode: `C0000${containerId}`,
  batchId: `${containerId}-${batch}`,
  traceabilityCode: "T",
  plantId: "p",
  commonName,
  variety: null,
  botanicalName: null,
  quantity: 24,
  stage: "Germinated",
  stageSince: null,
  locationName: null,
  potSizeName: null,
  supplierName: null,
  hasPhoto: false,
  locationId,
  notCounted: false,
});

// A greenhouse with two benches, one with a bay in it; a polytunnel with nothing growing; an old bench put away.
const places = [
  place("10", "Greenhouse"),
  place("11", "Bench 2", "10"),
  place("12", "Bench 1", "10"),
  place("13", "Bay A", "12"),
  place("20", "Polytunnel"),
  place("30", "Old bench", null, true),
];

describe("checkablePlaces", () => {
  const rows = [
    row("1", "12"),
    row("1", "12", "Lettuce", "b2"),
    row("2", "13"),
    row("3", "11"),
    row("4", "30"),
    row("5", null),
  ];

  it("offers places holding trays, in the order they're kept in, counting trays inside them once", () => {
    expect(
      checkablePlaces(places, rows).map(({ place, depth, trays }) => [
        place.name,
        depth,
        trays,
      ]),
    ).toEqual([
      ["Greenhouse", 0, 3],
      ["Bench 1", 1, 2],
      ["Bay A", 2, 1],
      ["Bench 2", 1, 1],
    ]);
  });

  it("leaves out an empty place and a place that's been put away", () => {
    const names = checkablePlaces(places, rows).map(({ place }) => place.name);
    expect(names).not.toContain("Polytunnel");
    expect(names).not.toContain("Old bench");
  });

  it("offers nothing when nothing is growing anywhere", () => {
    expect(checkablePlaces(places, [])).toEqual([]);
  });
});

describe("duePlaces", () => {
  const shed = { ...place("40", "Bench 1", "20"), path: "Polytunnel, Bench 1" };
  const options = checkablePlaces(
    [...places, shed],
    [row("1", "12"), row("2", "40"), row("3", "11")],
  );

  it("picks the places waiting for a check by their full name, with how many trays are due", () => {
    expect(
      duePlaces(options, [{ name: "Polytunnel, Bench 1", trayCount: 4 }]).map(
        ({ place, depth, trays }) => [place.id, depth, trays],
      ),
    ).toEqual([["40", 0, 4]]);
  });

  it("is empty when nothing is due", () => {
    expect(duePlaces(options, [])).toEqual([]);
  });
});

describe("coveredBy", () => {
  it("names the ticked place a place is already inside", () => {
    expect(coveredBy("13", ["10"], places)?.name).toBe("Greenhouse");
    expect(coveredBy("13", ["11"], places)).toBeUndefined();
    expect(coveredBy("10", ["10"], places)).toBeUndefined();
  });
});

describe("traysInPlaces", () => {
  const rows = [
    row("1", "12"),
    row("1", "12", "Lettuce", "b2"),
    row("2", "13"),
    row("3", "11"),
  ];

  it("lists each tray once under its own place, even with a place and the place inside it both ticked", () => {
    expect(traysInPlaces(["13", "10"], places, rows)).toEqual([
      {
        placeId: "12",
        placeName: "Bench 1",
        trays: [
          { id: "1", labelCode: "C00001", plants: ["24 Basil", "24 Lettuce"] },
        ],
      },
      {
        placeId: "13",
        placeName: "Bay A",
        trays: [{ id: "2", labelCode: "C00002", plants: ["24 Basil"] }],
      },
      {
        placeId: "11",
        placeName: "Bench 2",
        trays: [{ id: "3", labelCode: "C00003", plants: ["24 Basil"] }],
      },
    ]);
  });

  it("lists only the ticked places' trays", () => {
    expect(
      traysInPlaces(["11"], places, rows).flatMap((group) =>
        group.trays.map((tray) => tray.labelCode),
      ),
    ).toEqual(["C00003"]);
  });

  it("says which is which when two places share a name", () => {
    const twoBenchOnes = [
      place("1", "Greenhouse 1"),
      { ...place("2", "Bench 1", "1"), path: "Greenhouse 1, Bench 1" },
      place("3", "Greenhouse 2"),
      { ...place("4", "Bench 1", "3"), path: "Greenhouse 2, Bench 1" },
      place("5", "Bench 2", "3"),
    ];
    expect(
      traysInPlaces(["1", "3"], twoBenchOnes, [
        row("1", "2"),
        row("2", "4"),
        row("3", "5"),
      ]).map((group) => group.placeName),
    ).toEqual(["Greenhouse 1, Bench 1", "Greenhouse 2, Bench 1", "Bench 2"]);
  });
});

describe("checkSummary", () => {
  const clear = (labelCode: string) => ({
    labelCode,
    outcome: "Clear" as const,
    findings: "",
  });

  it("says how many were checked and what was found, in one sentence", () => {
    expect(
      checkSummary([
        ...Array.from({ length: 22 }, (_, index) => clear(`C${index}`)),
        { labelCode: "C000041", outcome: "MinorProblem", findings: "Aphids." },
      ]),
    ).toBe(
      "23 trays checked: 22 with no concerns and 1 minor problem (aphids on C000041).",
    );
  });

  it("says so when every tray had no concerns", () => {
    expect(checkSummary([clear("C1"), clear("C2"), clear("C3")])).toBe(
      "3 trays checked: all with no concerns.",
    );
    expect(checkSummary([clear("C1")])).toBe("1 tray checked: no concerns.");
  });

  it("names a suspected notifiable pest or disease, in the singular and plural", () => {
    expect(
      checkSummary([
        clear("C1"),
        {
          labelCode: "C000103",
          outcome: "Suspected",
          findings: "Leaf scorch on several plants",
        },
      ]),
    ).toBe(
      "2 trays checked: 1 with no concerns and 1 suspected serious pest or disease that must be reported (leaf scorch on several plants on C000103).",
    );
    expect(
      checkSummary([
        { labelCode: "C1", outcome: "Suspected", findings: "Scorch" },
        { labelCode: "C2", outcome: "Suspected", findings: "Scorch" },
      ]),
    ).toBe(
      "2 trays checked: 2 suspected serious pests or diseases that must be reported (scorch on C1 and C2).",
    );
  });

  it("names trays sharing a note together, counts more than three, and keeps capitals that start a name", () => {
    expect(
      checkSummary([
        clear("C1"),
        { labelCode: "C2", outcome: "MinorProblem", findings: "aphids" },
        { labelCode: "C3", outcome: "MinorProblem", findings: "aphids" },
        { labelCode: "C4", outcome: "MinorProblem", findings: "BCMV spots" },
      ]),
    ).toBe(
      "4 trays checked: 1 with no concerns and 3 minor problems (aphids on C2 and C3; BCMV spots on C4).",
    );
    expect(
      checkSummary(
        ["C1", "C2", "C3", "C4", "C5"].map((labelCode) => ({
          labelCode,
          outcome: "MinorProblem" as const,
          findings: "Aphids",
        })),
      ),
    ).toBe("5 trays checked: 5 minor problems (aphids on 5 trays).");
  });

  it("lists no concerns, minor problems and suspected ones together", () => {
    expect(
      checkSummary([
        clear("C1"),
        { labelCode: "C2", outcome: "MinorProblem", findings: "Aphids" },
        { labelCode: "C3", outcome: "Suspected", findings: "Scorch" },
      ]),
    ).toBe(
      "3 trays checked: 1 with no concerns, 1 minor problem (aphids on C2) and 1 suspected serious pest or disease that must be reported (scorch on C3).",
    );
  });
});
