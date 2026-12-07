import { describe, expect, it } from "vitest";
import {
  highlight,
  moreText,
  oneSlipApart,
  resultsSaid,
  scoreOf,
  search,
  type SearchSources,
} from "./search";
import type { Schemas } from "./types";

const tray = (
  labelCode: string,
  lines: [
    batchId: string,
    code: string,
    plantId: string,
    name: string,
    variety: string | null,
  ][],
  locationName: string | null,
) =>
  ({
    id: `id-${labelCode}`,
    labelCode,
    kind: "Tray",
    contents: lines.map(
      ([batchId, traceabilityCode, plantId, commonName, variety]) => ({
        batchId,
        traceabilityCode,
        plantId,
        commonName,
        variety,
        quantity: 40,
        source: "SeedLot",
      }),
    ),
    locationId: null,
    locationName,
    potSizeId: null,
    potSizeName: null,
    stage: "Sown",
    stageSince: null,
  }) as unknown as Schemas["ContainerResponse"];

const plant = (
  id: string,
  commonName: string,
  variety: string | null,
  botanicalName: string | null,
  archived = false,
) =>
  ({
    id,
    commonName,
    variety,
    botanicalName,
    category: "Perennial",
    archived,
  }) as unknown as Schemas["PlantResponse"];

const place = (
  id: string,
  name: string,
  path: string,
  labelCode: string,
  kind = "Bench",
  archived = false,
) =>
  ({
    id,
    name,
    path,
    labelCode,
    kind,
    archived,
    parentId: null,
  }) as unknown as Schemas["LocationResponse"];

const sources: SearchSources = {
  containers: [
    tray(
      "C000012",
      [["b1", "B-2025-001", "lav", "Lavender", "Hidcote"]],
      "Greenhouse 2, Bench B",
    ),
    tray(
      "C000013",
      [["b1", "B-2025-001", "lav", "Lavender", "Hidcote"]],
      "Greenhouse 2, Bench B",
    ),
    tray(
      "C000120",
      [
        ["b2", "B-2025-002", "sal", "Salvia", "Hot Lips"],
        ["b2", "B-2025-002", "sal", "Salvia", "Hot Lips"],
      ],
      "Greenhouse 1, Bench A",
    ),
  ],
  plants: [
    plant("lav", "Lavender", "Hidcote", "Lavandula angustifolia"),
    plant("sea", "Sea lavender", null, "Limonium"),
    plant("sal", "Salvia", "Hot Lips", null),
    plant("old", "Lavender", "Munstead", null, true),
  ],
  places: [
    place("g2", "Greenhouse 2", "Greenhouse 2", "P0002", "Greenhouse"),
    place("bb", "Bench B", "Greenhouse 2, Bench B", "P0012"),
    place("gone", "Bench Z", "Greenhouse 2, Bench Z", "P0099", "Bench", true),
  ],
};

const owner = { isOwner: true, canAsk: true };
const staff = { isOwner: false, canAsk: false };

const keys = (query: string, context = owner) =>
  search(query, sources, context).flatMap((group) =>
    group.results.map((each) => each.key),
  );

const groupNames = (query: string, context = owner) =>
  search(query, sources, context).map((group) => group.name);

describe("scoring", () => {
  it("puts an exact code above everything", () => {
    expect(scoreOf("c000012", { codes: ["C000012"], name: "Lavender" })).toBe(
      1000,
    );
    expect(scoreOf("C 000-012", { codes: ["C000012"], name: "Lavender" })).toBe(
      1000,
    );
  });

  it("finds a code by the number on it", () => {
    expect(scoreOf("12", { codes: ["C000012"], name: "Lavender" })).toBe(650);
    expect(scoreOf("12", { codes: ["C000120"], name: "Salvia" })).toBe(0);
  });

  it("ranks an exact name, then the start of a name, then words in any order", () => {
    const exact = scoreOf("lavender", { name: "Lavender" });
    const start = scoreOf("lav", { name: "Lavender 'Hidcote'" });
    const anyOrder = scoreOf("hidcote lav", { name: "Lavender 'Hidcote'" });
    const elsewhere = scoreOf("lavender greenhouse", {
      name: "Lavender 'Hidcote'",
      other: ["Greenhouse 2, Bench B"],
    });
    const part = scoreOf("vender", { name: "Lavender" });

    expect(exact).toBeGreaterThan(start);
    expect(start).toBeGreaterThan(anyOrder);
    expect(anyOrder).toBeGreaterThan(elsewhere);
    expect(elsewhere).toBeGreaterThan(part);
    expect(part).toBeGreaterThan(0);
  });

  it("forgives one slip of the keyboard in a longer word", () => {
    expect(scoreOf("lavendar", { name: "Lavender" })).toBeGreaterThan(0);
    expect(scoreOf("lavnder", { name: "Lavender" })).toBeGreaterThan(0);
    expect(scoreOf("lvaender", { name: "Lavender" })).toBeGreaterThan(0);
    expect(scoreOf("sage", { name: "Lavender" })).toBe(0);
  });

  it("reads a name word by word, so a variety's quotation marks don't matter", () => {
    expect(scoreOf("lavender hidcote", { name: "Lavender 'Hidcote'" })).toBe(
      900,
    );
    expect(scoreOf("lavender hid", { name: "Lavender 'Hidcote'" })).toBe(550);
  });

  it("ignores accents and capitals", () => {
    expect(
      scoreOf("geranium rozanne", { name: "Géranium 'Rozanne'" }),
    ).toBeGreaterThan(0);
  });

  it("only matches a single letter at the start of a word", () => {
    expect(scoreOf("v", { name: "Lavender" })).toBe(0);
  });

  it("tells one slip apart from two", () => {
    expect(oneSlipApart("lavender", "lavendar")).toBe(true);
    expect(oneSlipApart("lavender", "lavendre")).toBe(true);
    expect(oneSlipApart("lavender", "lavendre!")).toBe(false);
    expect(oneSlipApart("salvia", "sage")).toBe(false);
  });
});

describe("search", () => {
  it("offers places to go before anything is typed", () => {
    const groups = search("  ", sources, owner);
    expect(groups.map((group) => group.heading)).toEqual(["Go to"]);
    expect(groups[0].results.map((each) => each.title)).toContain("Production");
    const seedStore = groups[0].results.find(
      (each) => each.key === "page:seed-stock",
    );
    expect(seedStore?.title).toBe("Seed store");
    expect(seedStore?.detail).toBe("It's in the sidebar.");
    const registerPage = groups[0].results.find(
      (each) => each.key === "page:register",
    );
    expect(registerPage?.title).toBe("Plant health register");
    expect(registerPage?.detail).toBe(
      "It's under Plant passports in the sidebar.",
    );
  });

  it("puts the tray with that exact code first, in a group of its own kind", () => {
    expect(keys("C000012")[0]).toBe("tray:id-C000012");
    expect(groupNames("C000012")[0]).toBe("trays");
  });

  it("finds trays, the plant and its place from a plant's name, without archived plants", () => {
    const found = keys("lavender");
    expect(found).toContain("tray:id-C000012");
    expect(found).toContain("plant:lav");
    expect(found).toContain("plant:sea");
    expect(found).not.toContain("plant:old");
    // The plant called exactly that comes before the one that only starts a word with it.
    expect(found.indexOf("plant:lav")).toBeLessThan(found.indexOf("plant:sea"));
  });

  it("says each plant in a tray once, with how many trays a plant is in", () => {
    const groups = search("salvia", sources, owner);
    const trayResult = groups.find((group) => group.name === "trays")!
      .results[0];
    expect(trayResult.title).toBe("Salvia 'Hot Lips'");

    const plantResult = groups.find((group) => group.name === "plants")!
      .results[0];
    expect(plantResult.detail).toBe("Growing in 1 tray");
    const lavender = search("lavender hidcote", sources, owner).find(
      (group) => group.name === "plants",
    )!.results[0];
    expect(lavender.detail).toBe("Lavandula angustifolia · Growing in 2 trays");
  });

  it("gives the owner each batch once, by its code, with the trays it's in", () => {
    const batches = search("B-2025-001", sources, owner).find(
      (group) => group.name === "batches",
    )!;
    expect(batches.results).toHaveLength(1);
    expect(batches.results[0]).toMatchObject({
      title: "Lavender 'Hidcote'",
      target: { kind: "batch", batchId: "b1" },
    });
    expect(batches.results[0].detail).toContain("2 trays");
  });

  it("gives staff a batch's trays rather than its trace report, saying why they matched", () => {
    expect(groupNames("B-2025-001", staff)).not.toContain("batches");
    const trays = search("B-2025-001", sources, staff).find(
      (group) => group.name === "trays",
    )!;
    expect(trays.results.map((each) => each.why)).toEqual([
      "From batch B-2025-001",
      "From batch B-2025-001",
    ]);
  });

  it("finds a place by name or code, saying where it is, and leaves out archived places", () => {
    const places = search("bench", sources, owner).find(
      (group) => group.name === "places",
    )!;
    expect(places.results.map((each) => each.key)).toEqual(["place:bb"]);
    expect(places.results[0].detail).toBe("Bench in Greenhouse 2");
    expect(keys("P0012")[0]).toBe("place:bb");
  });

  it("finds pages by their name and by everyday words", () => {
    expect(keys("invoices")).toContain("page:invoices");
    expect(keys("sales")).toContain("page:invoices");
    expect(keys("temperature")).toContain("page:climate");
    expect(keys("backups")).toContain("settings:data");
    expect(keys("new batch")).toContain("action:start");
  });

  it("shows staff only the pages staff can open", () => {
    expect(keys("invoices", staff)).not.toContain("page:invoices");
    expect(keys("staff", staff)).not.toContain("settings:staff");
    expect(keys("production", staff)).toContain("page:production");
    expect(keys("ask", staff)).not.toContain("action:ask");
    expect(keys("ask", owner)).toContain("action:ask");
  });

  it("offers to open a label that isn't in the lists, as scanning it would", () => {
    const groups = search("c000999", sources, owner);
    expect(groups[0].name).toBe("label");
    expect(groups[0].results[0]).toMatchObject({
      title: "Open the label C000999",
      target: { kind: "label", code: "C000999" },
    });
    expect(groupNames("C000012")).not.toContain("label");
  });

  it("shows a few of each kind and says how many more match", () => {
    const many: SearchSources = {
      ...sources,
      containers: Array.from({ length: 8 }, (_, index) =>
        tray(`C00010${index}`, [["b", "B-1", "lav", "Lavender", null]], null),
      ),
    };
    const trays = search("lavender", many, owner).find(
      (group) => group.name === "trays",
    )!;
    expect(trays.results).toHaveLength(5);
    expect(trays.more).toBe(3);
    expect(moreText(trays)).toBe(
      "3 more trays match. Type a little more to narrow them down.",
    );
    expect(moreText({ ...trays, more: 1 })).toBe(
      "1 more tray matches. Type a little more to narrow it down.",
    );
  });

  it("says how many matched for a screen reader", () => {
    expect(resultsSaid(search("zzzz", sources, owner), "zzzz")).toBe(
      "Nothing matches that.",
    );
    expect(resultsSaid(search("P0012", sources, staff), "P0012")).toBe(
      "There is 1 match.",
    );
  });
});

describe("highlight", () => {
  it("marks the start of each word that was typed", () => {
    expect(highlight("Lavender 'Hidcote'", "hid lav")).toEqual([
      { text: "Lav", hit: true },
      { text: "ender '", hit: false },
      { text: "Hid", hit: true },
      { text: "cote'", hit: false },
    ]);
  });

  it("leaves the text alone when nothing is typed", () => {
    expect(highlight("Lavender", "")).toEqual([
      { text: "Lavender", hit: false },
    ]);
  });
});

describe("search with codes as Hortiplanner makes them", () => {
  // Tray codes are C and six figures, batch codes B and six, place codes P and four.
  const sources: SearchSources = {
    containers: [
      tray("C000012", [["b1", "B000001", "lav", "Lavender", "Hidcote"]], null),
      tray("C000030", [["b12", "B000012", "sal", "Salvia", null]], null),
    ],
    plants: [
      plant("lav", "Lavender", "Hidcote", null),
      plant("money", "Tomato", "Moneymaker", null),
    ],
    places: [place("p12", "Bench 12", "Croft, Bench 12", "P0012")],
  };
  const owner = { isOwner: true, canAsk: false };
  const first = (query: string) => search(query, sources, owner)[0].results[0];

  it("puts a tray's own code above another tray whose batch has the same number", () => {
    const trays = search("12", sources, owner).find(
      (group) => group.name === "trays",
    )!;
    expect(trays.results.map((each) => each.code)).toEqual([
      "C000012",
      "C000030",
    ]);
    expect(trays.results[1].why).toBe("From batch B000012");
  });

  it("finds a code by its letter and number", () => {
    expect(first("c12").code).toBe("C000012");
    expect(first("p12").code).toBe("P0012");
  });

  it("doesn't offer to open a half-typed code that could still be a tray", () => {
    const groups = search("C0000", sources, owner);
    expect(groups.some((group) => group.name === "label")).toBe(false);
    expect(
      search("C999999", sources, owner).find((group) => group.name === "label")
        ?.results[0].title,
    ).toBe("Open the label C999999");
  });

  it("offers Settings itself for settings", () => {
    expect(first("settings")).toMatchObject({
      title: "Settings",
      target: { kind: "settings", page: null },
    });
  });

  it("doesn't take a short word's slip against the start of a longer one", () => {
    const titles = search("move", sources, owner).flatMap((group) =>
      group.results.map((each) => each.title),
    );
    expect(titles).not.toContain("Money");
    expect(titles).not.toContain("Tomato 'Moneymaker'");
  });

  it("finds trays by their stage", () => {
    const trays = search("sown", sources, owner).find(
      (group) => group.name === "trays",
    );
    expect(trays?.results).toHaveLength(2);
  });

  it("says how many matched when only the best are shown", () => {
    const groups = [
      {
        name: "trays" as const,
        heading: "Trays",
        results: Array.from({ length: 5 }, () => first("c12")),
        more: 9,
      },
    ];
    expect(resultsSaid(groups, "lav")).toBe(
      "There are 14 matches, and the best 5 are shown.",
    );
  });
});
