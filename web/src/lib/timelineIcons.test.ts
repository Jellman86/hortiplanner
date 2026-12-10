import { describe, expect, it } from "vitest";
import { resolveTimelineVisual } from "./timelineIcons";

describe("timeline icon and tone resolution", () => {
  it("maps office, seed-store and passport events to distinct icons", () => {
    expect(
      resolveTimelineVisual({
        kind: "Purchase",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "purchase", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "SeedStock",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "seed-stock", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "SeedAdjustment",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        adjustmentKind: "Finish",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "finish", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "SeedAdjustment",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        adjustmentKind: "Discard",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "discard", tone: "loss" });

    expect(
      resolveTimelineVisual({
        kind: "SeedAdjustment",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        adjustmentKind: "Confirm",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "confirm", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "PassportReceived",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "passport-received", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "PassportIssued",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "passport-issued", tone: "sold" });
  });

  it("maps plant health, care treatments, losses and growing stages distinctly", () => {
    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Sown",
        healthOutcome: null,
        adjustmentKind: null,
        actionNeeded: "UncertainBalance",
      }),
    ).toEqual({ icon: "sown", tone: "step-gap" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Treated",
        healthOutcome: null,
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "treated", tone: "care" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Examined",
        healthOutcome: "Suspected",
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "health-hold", tone: "health-hold" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Examined",
        healthOutcome: "Clear",
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "health-clear", tone: "health-clear" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Examined",
        healthOutcome: "MinorProblem",
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "health-problem", tone: "care" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Lost",
        healthOutcome: null,
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "lost", tone: "loss" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "PottedOn",
        healthOutcome: null,
        adjustmentKind: null,
        actionNeeded: null,
      }),
    ).toEqual({ icon: "potted-on", tone: "growing-current" });
  });
});
