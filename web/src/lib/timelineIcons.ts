import type { LifecycleTimelineItem } from "./lifecycles";

export type TimelineIconKey =
  | "gap"
  | "purchase"
  | "seed-stock"
  | "confirm"
  | "finish"
  | "discard"
  | "adjust"
  | "sown"
  | "arrived"
  | "cuttings"
  | "germinated"
  | "pricked-out"
  | "potted-on"
  | "moved"
  | "treated"
  | "health-clear"
  | "health-hold"
  | "health-problem"
  | "health-released"
  | "counted"
  | "note"
  | "lost"
  | "ready"
  | "sold"
  | "passport-received"
  | "passport-issued"
  | "cost";

export type TimelineTone =
  | "office"
  | "growing"
  | "growing-current"
  | "care"
  | "health-hold"
  | "health-clear"
  | "loss"
  | "sold"
  | "gap"
  | "step-gap"
  | "next";

export interface TimelineVisual {
  icon: TimelineIconKey;
  tone: TimelineTone;
}

export function resolveTimelineVisual(
  item: Pick<
    LifecycleTimelineItem,
    | "kind"
    | "segment"
    | "eventType"
    | "healthOutcome"
    | "adjustmentKind"
    | "actionNeeded"
  >,
  calmedGap = false,
): TimelineVisual {
  const icon = resolveIcon(item);

  if (item.kind === "ProvenanceGap") {
    return { icon, tone: "gap" };
  }
  if (item.eventType === "Examined") {
    if (item.healthOutcome === "Suspected") {
      return { icon: "health-hold", tone: "health-hold" };
    }
    if (item.healthOutcome === "Released" || item.healthOutcome === "Clear") {
      return { icon, tone: "health-clear" };
    }
    if (item.healthOutcome === "MinorProblem") {
      return { icon, tone: "care" };
    }
  }
  if (item.eventType === "Lost" || item.adjustmentKind === "Discard") {
    return { icon, tone: "loss" };
  }
  if (item.actionNeeded && !calmedGap) {
    return { icon, tone: "step-gap" };
  }
  if (item.eventType === "Treated") {
    return { icon: "treated", tone: "care" };
  }
  if (item.kind === "PassportIssued" || item.eventType === "Sold") {
    return { icon, tone: "sold" };
  }
  if (item.segment === "Growing") {
    const tone =
      item.eventType === "PottedOn" || item.eventType === "Ready"
        ? "growing-current"
        : "growing";
    return { icon, tone };
  }
  return { icon, tone: "office" };
}

function resolveIcon(
  item: Pick<
    LifecycleTimelineItem,
    "kind" | "eventType" | "healthOutcome" | "adjustmentKind"
  >,
): TimelineIconKey {
  switch (item.kind) {
    case "ProvenanceGap":
      return "gap";
    case "Purchase":
      return "purchase";
    case "SeedStock":
      return "seed-stock";
    case "SeedAdjustment":
      if (item.adjustmentKind === "Confirm") return "confirm";
      if (item.adjustmentKind === "Finish") return "finish";
      if (item.adjustmentKind === "Discard") return "discard";
      return "adjust";
    case "Input":
      return "adjust";
    case "BatchCost":
      return "cost";
    case "Sale":
      return "sold";
    case "PassportReceived":
      return "passport-received";
    case "PassportIssued":
      return "passport-issued";
    case "WorkEvent":
      return resolveWorkIcon(item.eventType, item.healthOutcome);
  }
}

function resolveWorkIcon(
  eventType: LifecycleTimelineItem["eventType"],
  healthOutcome: string | null | undefined,
): TimelineIconKey {
  switch (eventType) {
    case "Sown":
      return "sown";
    case "Received":
      return "arrived";
    case "CuttingsTaken":
      return "cuttings";
    case "Germinated":
      return "germinated";
    case "PrickedOut":
    case "Split":
      return "pricked-out";
    case "PottedOn":
      return "potted-on";
    case "Moved":
      return "moved";
    case "Treated":
      return "treated";
    case "Examined":
      if (healthOutcome === "Suspected") return "health-hold";
      if (healthOutcome === "Released") return "health-released";
      if (healthOutcome === "MinorProblem") return "health-problem";
      return "health-clear";
    case "StockCounted":
      return "counted";
    case "Note":
      return "note";
    case "Lost":
      return "lost";
    case "Ready":
      return "ready";
    case "Sold":
      return "sold";
    default:
      return "counted";
  }
}
