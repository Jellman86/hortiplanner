import { describe, expect, it } from "vitest";
import {
  certificateChangeLine,
  containerOf,
  correctionValue,
  deliveryWords,
  describeStep,
  originRows,
  stillGrowing,
  type BatchTrace,
  type TraceStep,
} from "./trace";

const step = (type: TraceStep["type"], extra: Partial<TraceStep> = {}) =>
  ({
    eventId: "e",
    type,
    occurredAt: "2026-11-01T09:00:00Z",
    labelCode: null,
    fromLabelCode: null,
    quantity: null,
    place: null,
    recordedBy: "Sam",
    details: {},
    corrected: false,
    ...extra,
  }) as TraceStep;

describe("describeStep", () => {
  it("says where plants went when they move into a new container", () => {
    expect(
      describeStep(
        step("PrickedOut", {
          quantity: 30,
          labelCode: "C000002",
          fromLabelCode: "C000001",
        }),
      ),
    ).toBe("30 pricked out from C000001 into C000002");
  });

  it("gives losses as a number with the reason", () => {
    expect(
      describeStep(
        step("Lost", { quantity: -4, details: { reason: "Frost" } }),
      ),
    ).toBe("4 lost (Frost)");
    expect(describeStep(step("Sold", { quantity: -20 }))).toBe("20 sold");
    expect(
      describeStep(
        step("Sold", {
          quantity: -3,
          details: { sale: "tray", priceEach: 4.5, vatRate: 0 },
        }),
      ),
    ).toBe("3 sold from the tray");
    expect(
      describeStep(
        step("Sold", {
          quantity: 12,
          details: { creditNote: true, invoiceNumber: 18 },
        }),
      ),
    ).toBe("Returned 12 when invoice 0018 was cancelled");
    expect(
      describeStep(
        step("Sold", { quantity: 12, details: { creditNote: true } }),
      ),
    ).toBe("Returned 12 when an invoice was cancelled");
    expect(describeStep(step("Sold", { quantity: 5, details: {} }))).toBe(
      "Returned 5 when an invoice was cancelled",
    );
  });

  it("gives a treatment's product, dose and area when they were recorded", () => {
    expect(
      describeStep(
        step("Treated", {
          details: { product: "Neem oil", dose: "5ml/L", area: "Whole tray" },
        }),
      ),
    ).toBe("Treated with Neem oil, at 5ml/L, on Whole tray");
    expect(
      describeStep(step("Treated", { details: { product: "Neem oil" } })),
    ).toBe("Treated with Neem oil");
  });

  it("names the place a container moved to", () => {
    expect(
      describeStep(step("Moved", { place: "Greenhouse 1, Bench A" })),
    ).toBe("Moved to Greenhouse 1, Bench A");
  });

  it("includes inspector instruction details on treatments and moves", () => {
    const treated = describeStep(
      step("Treated", {
        details: {
          product: "Neem oil",
          dose: "5ml/L",
          area: "Bench A",
          inspectorInstruction: {
            who: "Inspector Jones",
            instructedOn: "2026-11-01",
            note: "Apply under APHA notice",
          },
        },
      }),
    );
    expect(treated).toContain("Inspector Jones");
    expect(treated).toContain("Apply under APHA notice");

    const moved = describeStep(
      step("Moved", {
        place: "Isolation bay",
        details: {
          inspectorInstruction: {
            who: "Inspector Patel",
            instructedOn: "2026-11-01",
            note: "Isolate immediately",
          },
        },
      }),
    );
    expect(moved).toContain("Inspector Patel");
    expect(moved).toContain("Isolate immediately");
  });
});

describe("containerOf", () => {
  it("names the container only where the description doesn't", () => {
    expect(
      containerOf(step("Sown", { quantity: 40, labelCode: "C000001" })),
    ).toBeNull();
    expect(
      containerOf(step("Lost", { quantity: -2, labelCode: "C000001" })),
    ).toBe("C000001");
  });
});

describe("stillGrowing", () => {
  it("leaves out containers the batch has left", () => {
    const trace = {
      containers: [
        { labelCode: "C1", kind: "Tray", now: 0, place: null },
        { labelCode: "C2", kind: "Tray", now: 6, place: "Bench A" },
      ],
    } as unknown as BatchTrace;

    expect(stillGrowing(trace).map((container) => container.labelCode)).toEqual(
      ["C2"],
    );
  });
});

describe("originRows", () => {
  const now = new Date(2026, 11, 23);
  const seedBatch = (extra: Partial<BatchTrace> = {}) =>
    ({
      source: "SeedLot",
      startedAt: "2026-11-02T09:00:00Z",
      originCountry: "GB",
      mother: null,
      sownAs: null,
      sownAmount: null,
      packetShare: null,
      packetSays: null,
      sowBy: null,
      sourceReference: null,
      motherPlant: null,
      supplier: null,
      purchase: null,
      ...extra,
    }) as unknown as BatchTrace;
  const labels = (trace: BatchTrace) =>
    originRows(trace, now).map((row) => row.label);

  it("shows the seed lot from the packet and the supplier's other registrations below the supplier", () => {
    const rows = originRows(
      seedBatch({
        sourceReference: "  LOT-2291  ",
        supplier: {
          id: "s1",
          name: "Moles Seeds",
          passportRegistrationNumber: "GB-12345",
          otherRegistrations: "APHA seed packer 0123\nOrganic GB-ORG-05",
        },
      }),
      now,
    );

    expect(rows.map((row) => row.label)).toEqual([
      "How it started",
      "Started",
      "Country of origin",
      "Seed lot or reference",
      "Supplier",
      "Other registrations",
    ]);
    expect(rows.find((row) => row.label === "Seed lot or reference")).toEqual({
      label: "Seed lot or reference",
      value: "LOT-2291",
    });
    expect(rows.find((row) => row.label === "Supplier")?.value).toBe(
      "Moles Seeds (registration GB-12345)",
    );
    expect(rows.find((row) => row.label === "Other registrations")).toEqual({
      label: "Other registrations",
      value: "APHA seed packer 0123\nOrganic GB-ORG-05",
      lines: true,
    });
  });

  it("names a seed-only supplier without a plant passport number and still shows its seed packer number", () => {
    const rows = originRows(
      seedBatch({
        supplier: {
          id: "s2",
          name: "Seed Packers Ltd",
          passportRegistrationNumber: null,
          otherRegistrations: "APHA seed packer 4567",
        },
      }),
      now,
    );

    expect(rows.find((row) => row.label === "Supplier")?.value).toBe(
      "Seed Packers Ltd",
    );
    expect(rows.find((row) => row.label === "Other registrations")?.value).toBe(
      "APHA seed packer 4567",
    );
  });

  it("leaves out empty lots and registrations, including suppliers from before registrations were returned", () => {
    expect(
      labels(
        seedBatch({
          sourceReference: "   ",
          supplier: {
            id: "s3",
            name: "Old Supplier",
            passportRegistrationNumber: "",
          },
        }),
      ),
    ).toEqual(["How it started", "Started", "Country of origin", "Supplier"]);
    expect(
      labels(
        seedBatch({
          supplier: {
            id: "s4",
            name: "Blank Supplier",
            passportRegistrationNumber: null,
            otherRegistrations: "  ",
          },
        }),
      ),
    ).not.toContain("Other registrations");
  });

  it("keeps the rest of where a batch came from in the order an inspector reads it", () => {
    const rows = originRows(
      seedBatch({
        source: "Cuttings",
        mother: { id: "m1", name: "Salvia Hot Lips", round: 2 },
        motherPlant: "Should not show",
        purchase: {
          id: "p1",
          purchasedOn: "2026-10-01",
          reference: "INV-88",
        },
      } as unknown as Partial<BatchTrace>),
      now,
    );

    expect(rows.map((row) => row.label)).toEqual([
      "How it started",
      "Started",
      "Country of origin",
      "Cuttings from",
      "Bought",
    ]);
    expect(rows[3].value).toBe("Salvia Hot Lips, the 2nd batch taken from it");
    expect(rows[4].value).toBe("Thu 1 Oct, INV-88");
  });
});

describe("correctionValue", () => {
  it("puts sources and blanks into words", () => {
    const correction = {
      changedAt: "2026-11-12T10:00:00Z",
      changedBy: "Sam",
      field: "Source",
      before: "SeedLot",
      after: null,
    };

    expect(correctionValue(correction, "before")).toBe("Seed");
    expect(correctionValue(correction, "after")).toBe("not set");
  });
});

describe("where a batch went", () => {
  const now = new Date("2026-12-28T12:00:00Z");
  const delivery = {
    date: "2026-12-20",
    recipient: "Hilltop Garden Centre",
    quantity: 12,
    reference: "Consignment 4",
    credited: false,
    consignmentNumber: 4,
    withoutPassport: false,
    billedTo: null,
    passportCodes: ["LAV-1"],
    invoiceNumbers: [7],
  };

  it("names the consignment, its passports and its invoices once, with the day", () => {
    expect(deliveryWords(delivery, true, now)).toMatch(
      /^Consignment 4 · Plant passport LAV-1 · Invoice 0007 · .*20 Dec/,
    );
  });

  it("says when plants went without a passport, and who paid if that was somebody else", () => {
    const words = deliveryWords(
      {
        ...delivery,
        passportCodes: [],
        withoutPassport: true,
        billedTo: "Hilltop Head Office",
      },
      true,
      now,
    );
    expect(words).toContain("No plant passport");
    expect(words).toContain("billed to Hilltop Head Office");
    expect(
      deliveryWords({ ...delivery, withoutPassport: true }, true, now),
    ).toContain("Some plants had no plant passport");
  });

  it("leaves passports out when the nursery doesn't use them", () => {
    expect(
      deliveryWords({ ...delivery, withoutPassport: true }, false, now),
    ).not.toMatch(/passport/i);
  });
});

describe("changes to a phytosanitary certificate", () => {
  const change = {
    previousNumber: "NL-1",
    previousDate: "2026-12-01",
    newNumber: "NL-2",
    newDate: "2026-12-02",
    reason: "Copied wrongly",
    changedAt: "2026-12-28T10:00:00Z",
    changedBy: "Sam Fielding",
  };
  const now = new Date("2026-12-28T12:00:00Z");

  it("says what replaced it and why", () => {
    expect(certificateChangeLine(change, now)).toMatch(
      /^Sam Fielding replaced certificate NL-1 \(.*1 Dec\) with NL-2 \(.*2 Dec\), today at 10:00\. Reason: Copied wrongly$/,
    );
  });

  it("says when it was removed", () => {
    expect(
      certificateChangeLine({ ...change, newNumber: null, newDate: null }, now),
    ).toMatch(/^Sam Fielding removed certificate NL-1/);
  });
});
