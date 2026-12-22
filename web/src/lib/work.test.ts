import { describe, expect, it } from "vitest";
import type { Schemas } from "./types";
import {
  canUndo,
  describeRecent,
  formatSpeciesBotanical,
  hasFullBotanicalName,
  money,
  outcomeProblem,
  percent,
  placeLabel,
  plantName,
  recentInBrief,
  repeatOf,
  retainIdentity,
  work,
  workPlaces,
  shortCredit,
} from "./work";

const line: Schemas["RecentLine"] = {
  containerId: "c1",
  batchId: "b1",
  quantityChange: 40,
  plantId: "p1",
  commonName: "Lavender",
  variety: "Hidcote",
  source: "SeedLot",
  sourceReference: "LOT-1",
  supplierId: "s1",
  originCountry: "GB",
};

const action = (
  overrides: Partial<Schemas["RecentAction"]>,
): Schemas["RecentAction"] => ({
  id: "e1",
  type: "Sown",
  occurredAt: "2026-11-08T10:00:00Z",
  containerId: "c1",
  labelCode: "C000001",
  containerKind: "Tray",
  locationId: "l1",
  locationName: "Bench 1",
  potSizeId: "z1",
  potSizeName: "9cm",
  details: {},
  lines: [line],
  recordedBy: "Jo Reed",
  ...overrides,
});

const loss = action({
  type: "Lost",
  details: { reason: "DampingOff" },
  lines: [{ ...line, quantityChange: -3 }],
});

describe("percent", () => {
  it("shows a whole percentage", () => {
    expect(percent(0.925)).toBe("93%");
    expect(percent(1)).toBe("100%");
    expect(percent(0)).toBe("0%");
  });

  it("shows a dash when there's nothing to go on", () => {
    expect(percent(null)).toBe("–");
  });
});

describe("money", () => {
  it("shows pounds and pence", () => {
    expect(money(4.5)).toBe("£4.50");
    expect(money(0)).toBe("£0.00");
    expect(money(1024.5)).toBe("£1,024.50");
    expect(money(-3)).toBe("-£3.00");
  });
});

describe("plantName", () => {
  it("adds a variety in quotes only when there is one", () => {
    expect(plantName("Lavender", "Hidcote")).toBe("Lavender 'Hidcote'");
    expect(plantName("Forking Larkspur", "“Exquisite” blue spire")).toBe(
      "Forking Larkspur 'Exquisite blue spire'",
    );
    expect(plantName("Lavender", "'Hidcote'")).toBe("Lavender 'Hidcote'");
    expect(plantName("Lavender", '"Hidcote"')).toBe("Lavender 'Hidcote'");
    expect(plantName("Lavender", "  ")).toBe("Lavender");
    expect(plantName("Lavandula", "Bowles's Mauve")).toBe(
      "Lavandula 'Bowles's Mauve'",
    );
    expect(plantName("Rosemary", null)).toBe("Rosemary");
  });

  it("formats genus-only species with sp. and validates full botanical names", () => {
    expect(formatSpeciesBotanical("Lavandula", "genus")).toBe("Lavandula sp.");
    expect(formatSpeciesBotanical("Lavandula angustifolia", "species")).toBe(
      "Lavandula angustifolia",
    );
    expect(hasFullBotanicalName("Rudbeckia hirta")).toBe(true);
    expect(hasFullBotanicalName("Primula sp.")).toBe(true);
    expect(hasFullBotanicalName("Rudbeckia")).toBe(false);
    expect(hasFullBotanicalName(null)).toBe(false);
  });
});

describe("a sale", () => {
  const sale = (details: Record<string, unknown>) =>
    action({ type: "Sold", details, lines: [{ ...line, quantityChange: -3 }] });

  it("says where it was recorded, and only a tray's can be undone here", () => {
    expect(
      describeRecent(sale({ sale: "tray", priceEach: 4.5, vatRate: 0 })),
    ).toMatch(/^Sold 3 .+ from C000001$/);
    expect(describeRecent(sale({}))).toMatch(/^Sold 3 .+ on an invoice$/);
    expect(
      describeRecent(
        action({
          type: "Sold",
          details: { creditNote: true, invoiceNumber: 42 },
          lines: [{ ...line, quantityChange: 3 }],
        }),
      ),
    ).toBe("Returned 3 Lavender 'Hidcote' when invoice 0042 was cancelled");
    expect(
      describeRecent(
        action({
          type: "Sold",
          details: {},
          lines: [{ ...line, quantityChange: 3 }],
        }),
      ),
    ).toBe("Returned 3 Lavender 'Hidcote' when an invoice was cancelled");
    expect(
      describeRecent(
        action({
          type: "Sold",
          details: { creditNote: true, invoiceNumber: 7 },
          lines: [{ ...line, quantityChange: -3 }],
        }),
      ),
    ).toBe("Returned 3 Lavender 'Hidcote' when invoice 0007 was cancelled");
    expect(canUndo("Sold", { sale: "tray" })).toBe(true);
    expect(canUndo("Sold", {})).toBe(false);
    expect(canUndo("Sold", { creditNote: true, invoiceNumber: 42 })).toBe(
      false,
    );
    expect(canUndo("Examined", { forPassport: true })).toBe(false);
    expect(canUndo("Lost", {})).toBe(true);
  });

  it("says a tray must be counted first in a sale's own words", () => {
    const refused = { kind: "refused" as const, problem: "NotCounted" };
    expect(outcomeProblem(refused, "/api/containers/c1/sold")).toBe(
      "This tray hasn't been counted yet, so please count it before recording a sale.",
    );
    expect(outcomeProblem(refused, "/api/containers/c1/transfer")).toMatch(
      /^Nobody has counted this tray yet/,
    );
  });
});

describe("describeRecent", () => {
  it("describes a sowing with where it went", () => {
    expect(describeRecent(action({}))).toBe(
      "Sowed 40 Lavender 'Hidcote', Bench 1",
    );
  });

  it("describes a loss in plain words, as a positive number", () => {
    expect(describeRecent(loss)).toBe(
      "Lost 3 Lavender 'Hidcote' (Damping off)",
    );
  });

  it("names the label for actions on a container", () => {
    expect(describeRecent(action({ type: "Germinated", lines: [] }))).toBe(
      "C000001 germinated",
    );
    expect(describeRecent(action({ type: "Ready", lines: [] }))).toBe(
      "C000001 marked ready",
    );
    expect(
      describeRecent(
        action({ type: "Treated", lines: [], details: { product: "Neem" } }),
      ),
    ).toBe("Treated C000001 with Neem");
  });
});

describe("repeatOf", () => {
  it("starts a new batch of the same thing, as new work", () => {
    const repeat = repeatOf(action({}));

    expect(repeat?.url).toBe("/api/batches");
    expect(repeat?.body).toMatchObject({
      plantId: "p1",
      quantity: 40,
      source: "SeedLot",
      sourceReference: "LOT-1",
      supplierId: "s1",
      originCountry: "GB",
      containerKind: "Tray",
      locationId: "l1",
      potSizeId: "z1",
    });
    expect(repeat?.body.eventId).not.toBe("e1");
  });

  it("fills the same trays again", () => {
    const repeat = repeatOf(action({ trays: 1.5, cellsPerTray: 104 }));

    expect(repeat?.body).toMatchObject({ trays: 1.5, cellsPerTray: 104 });
  });

  it("leaves the trays out when none were recorded", () => {
    const repeat = repeatOf(action({}));

    expect(repeat?.body).not.toHaveProperty("trays");
    expect(repeat?.body).not.toHaveProperty("cellsPerTray");
  });

  it("repeats a loss on the same container with a positive quantity", () => {
    const repeat = repeatOf(loss);

    expect(repeat?.url).toBe("/api/containers/c1/losses");
    expect(repeat?.body).toMatchObject({
      batchId: "b1",
      quantity: 3,
      reason: "DampingOff",
    });
  });

  it("repeats a treatment with the same details", () => {
    const repeat = repeatOf(
      action({
        type: "Treated",
        lines: [],
        details: { product: "Neem", dose: "5ml", area: "Tray" },
      }),
    );

    expect(repeat?.url).toBe("/api/containers/c1/treatments");
    expect(repeat?.body).toMatchObject({
      product: "Neem",
      dose: "5ml",
      area: "Tray",
    });
  });

  it("keeps the mother when repeating cuttings", () => {
    const repeat = repeatOf(
      action({
        type: "CuttingsTaken",
        lines: [
          {
            ...line,
            source: "Cuttings",
            motherPlant: "Hidcote mother",
            motherPlantId: "m1",
          },
        ],
      }),
    );
    expect(repeat?.body).toMatchObject({
      motherPlant: "Hidcote mother",
      motherPlantId: "m1",
    });
  });

  it("gives every repeat its own identifier", () => {
    expect(repeatOf(action({}))?.body.eventId).not.toBe(
      repeatOf(action({}))?.body.eventId,
    );
  });

  it("doesn't offer repeats that would make no sense", () => {
    expect(repeatOf(action({ type: "Moved", lines: [] }))).toBeNull();
    expect(repeatOf(action({ type: "StockCounted" }))).toBeNull();
  });
});

describe("work.undo", () => {
  it("is a correction with no replacement", () => {
    const undo = work.undo("e1");

    expect(undo.url).toBe("/api/events/e1/correct");
    expect(undo.body).toMatchObject({ quantity: null, locationId: null });
  });
});

describe("outcomeProblem", () => {
  it("explains a count that would go below zero", () => {
    expect(outcomeProblem({ kind: "refused", problem: "BelowZero" })).toContain(
      "aren't that many",
    );
  });

  it("explains a lost connection", () => {
    expect(outcomeProblem({ kind: "unreachable" })).toContain("can't reach");
  });

  it("tailors NowCounted refusal for transfer requests", () => {
    expect(
      outcomeProblem(
        { kind: "refused", problem: "NowCounted" },
        "/api/containers/c1/transfer",
      ),
    ).toContain("transfer from the counted total");
  });
});

const place = (
  id: string,
  name: string,
  kind: Schemas["LocationKind"],
  parentId: string | null,
): Schemas["LocationResponse"] => ({
  id,
  name,
  kind,
  parentId,
  archived: false,
  photoIds: [],
  // Left empty so the label is worked out here from the places it sits in.
  path: "",
  labelCode: `P${id}`,
  lastUsedAt: null,
});

describe("places", () => {
  const all = [
    place("s", "Croft", "Site", null),
    place("g", "Greenhouse 2", "Greenhouse", "s"),
    place("b", "Bench 1", "Bench", "g"),
  ];

  it("shows a bench with its greenhouse, but a greenhouse without its site", () => {
    expect(placeLabel(all[2], all)).toBe("Greenhouse 2, Bench 1");
    expect(placeLabel(all[1], all)).toBe("Greenhouse 2");
  });

  it("leaves sites out of the places a container can stand in", () => {
    expect(workPlaces(all).map((item) => item.id)).toEqual(["g", "b"]);
  });
});

describe("photo credits", () => {
  it("names the photographer once", () => {
    expect(
      shortCredit(
        "(c) Jo Reed, some rights reserved (CC BY), uploaded by Jo Reed",
      ),
    ).toBe("(c) Jo Reed, some rights reserved (CC BY)");
  });

  it("leaves other credits alone", () => {
    expect(shortCredit("(c) Jo Reed (CC BY)")).toBe("(c) Jo Reed (CC BY)");
  });
});

describe("retry identities", () => {
  it("keeps the first identifier and time across a lost reply", () => {
    const first = work.note(
      "tray",
      { note: "Checked" },
      "2026-11-13T10:00:00Z",
    );
    const later = {
      ...first,
      body: {
        ...first.body,
        eventId: "different",
        occurredAt: "2026-11-13T10:01:00Z",
      },
    };
    expect(retainIdentity(later, first)).toEqual(first);
    expect(retainIdentity(later, null)).toEqual(later);
  });
});

it.each([
  "Sown",
  "Received",
  "CuttingsTaken",
  "PottedOn",
  "PrickedOut",
] as const)("describes the tray layout for %s", (type) => {
  expect(
    describeRecent(action({ type, trays: "1.5", cellsPerTray: 104 })),
  ).toMatch(/\. In 1½ module trays of 104 cells\.$/);
});

it("leads a module tray layout with the cells used, when they're known", () => {
  expect(
    describeRecent(
      action({
        type: "PrickedOut",
        trays: "2.5",
        cellsPerTray: 104,
        cellsUsed: 210,
      }),
    ),
  ).toMatch(/\. 210 cells used in 2½ module trays of 104\.$/);
});

describe("plants moved out of a tray nobody has counted", () => {
  it("says how many moved, though the tray's own count didn't change", () => {
    const moved = (type: "PrickedOut" | "PottedOn", change: number) =>
      describeRecent(
        action({
          type,
          details: { uncountedSource: true, moved: 12 },
          lines: [{ ...line, quantityChange: change }],
        }),
      );

    expect(moved("PrickedOut", 0)).toMatch(/^Pricked out 12 /);
    expect(moved("PottedOn", 0)).toMatch(/^Potted on 12 /);
  });
});

describe("recent work in brief", () => {
  const sown = action({ id: "sown" });
  const moved = action({ id: "moved", type: "Moved", lines: [] });

  it("is the last thing done, when that can be done again", () => {
    expect(recentInBrief([sown, moved]).map(({ id }) => id)).toEqual(["sown"]);
  });

  it("adds the last thing that can be repeated when the latest can't", () => {
    expect(
      recentInBrief([moved, sown, action({ id: "older" })]).map(({ id }) => id),
    ).toEqual(["moved", "sown"]);
  });

  it("copes with nothing recorded, and nothing to repeat", () => {
    expect(recentInBrief([])).toEqual([]);
    expect(recentInBrief([moved])).toEqual([moved]);
  });
});
