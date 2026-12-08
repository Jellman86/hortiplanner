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
        headline: "Bought from Chiltern Seeds",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "purchase", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "SeedStock",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        headline: "Logged 3 packets into seed stock",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "seed-stock", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "SeedAdjustment",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        headline: "Seed lot marked finished",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "finish", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "SeedAdjustment",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        headline: "Remaining seed discarded",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "discard", tone: "loss" });

    expect(
      resolveTimelineVisual({
        kind: "PassportReceived",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        headline: "Received passport",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "passport-received", tone: "office" });

    expect(
      resolveTimelineVisual({
        kind: "PassportIssued",
        segment: "Office",
        eventType: null,
        healthOutcome: null,
        headline: "Issued passport",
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
        headline: "Sown into C000010",
        actionNeeded: "UncertainBalance",
      }),
    ).toEqual({ icon: "sown", tone: "step-gap" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Treated",
        healthOutcome: null,
        headline: "Treated C000010 with SB Plant Invigorator",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "treated", tone: "care" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Examined",
        healthOutcome: "Suspected",
        headline: "Suspected pest or disease on C000010",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "health-hold", tone: "health-hold" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Examined",
        healthOutcome: "Clear",
        headline: "Plant health check clear on C000010",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "health-clear", tone: "health-clear" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "Lost",
        healthOutcome: null,
        headline: "Recorded loss of 6 plants",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "lost", tone: "loss" });

    expect(
      resolveTimelineVisual({
        kind: "WorkEvent",
        segment: "Growing",
        eventType: "PottedOn",
        healthOutcome: null,
        headline: "Potted on into 9cm Square",
        actionNeeded: null,
      }),
    ).toEqual({ icon: "potted-on", tone: "growing-current" });
  });
});
