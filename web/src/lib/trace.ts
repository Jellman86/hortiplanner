import type { Schemas } from "./types";
import { isoDay } from "./days";
import {
  formatDay,
  formatMonthShort,
  formatTimeUk,
  ukIsoDay,
} from "./i18n/format";
import { sowByParts, sowByPassed } from "./sowBy";
import { isCreditReturn } from "./work";

export type BatchTrace = Schemas["BatchTrace"];
export type TraceStep = Schemas["TraceStep"];

/**
 * The batch traceability report is printed directly for UK APHA plant health inspectors,
 * so its headings, dates and event descriptions intentionally stay in UK English
 * regardless of the user's on-screen language.
 */
export const inspectorReport = {
  batchHeading: (code: string) => `Batch ${code}`,
  whereItCameFrom: "Where it came from",
  xylellaHost: "Xylella host",
  xylellaYes: "Yes",
  xylellaNo: "No",
  xylellaUnknown: "Not marked yet",
  grownFromBatch: "Grown from batch",
  passportsReceivedHeading: "Plant passports received",
  phytoTitle: (number: string) => `Phytosanitary certificate ${number}`,
  phytoDirectImportDated: (day: string) => `Direct import, dated ${day}.`,
  phytoDirectImport: "Direct import.",
  askedSupplier: (day: string, note?: string | null) =>
    `Asked supplier for missing passport on ${day}${note ? `: ${note}` : ""}.`,
  passportReceivedCaption: (supplier: string) =>
    `Passport received from ${supplier}`,
  passportReceivedFoot: (supplier: string, day: string) =>
    ` · from ${supplier}, ${day}`,
  noPassportsReceived: "No passports were received with this batch.",
  passportsIssuedHeading: "Plant passports issued",
  passportIssuedCaption: (issuedTo: string) => `Passport issued to ${issuedTo}`,
  passportIssuedFoot: (
    quantity: number | string,
    issuedTo: string,
    day: string,
    labelCode: string,
  ) => `${quantity} to ${issuedTo}, ${day}, from ${labelCode}`,
  originRulePrefix: (rule: string) => `D: ${rule}`,
  notUsedBadge: "Not used",
  markedNotUsed: (day: string, reason: string | null | undefined) =>
    `Marked not used on ${day}: ${reason ?? ""}`,
  noPassportsIssued: "No passports have been issued for this batch.",
  nowHeading: "Now",
  stillGrowingLabel: "Still growing",
  lostLabel: "Lost",
  soldLabel: "Sold",
  sownInMeasured: (seed: string, labelCode: string) =>
    `${seed} sown in ${labelCode}`,
  sownInUnknown: (labelCode: string) =>
    `Sown in ${labelCode}, amount not known`,
  nowInContainer: (nowCount: number | string, labelCode: string) =>
    `${nowCount} in ${labelCode}`,
  noPlaceRecorded: "No place recorded",
  whereItWentHeading: "Where it went",
  wentTo: (quantity: number | string, recipient: string) =>
    `${quantity} to ${recipient}`,
  certificateChangesHeading: "Certificates changed or removed",
  nothingSoldYet: "Nothing from this batch has been sold yet.",
  soldFromTray: (quantity: number, labelCode: string | null | undefined) =>
    `${quantity} sold from ${labelCode ?? "a tray"}`,
  correctedSuffix: " · corrected",
  propagatedBatchesHeading: "Propagated batches",
  fromParentCode: (code: string) => `from ${code}`,
  descendantGrowingUncounted: "Growing (not counted yet)",
  descendantStillGrowing: (nowCount: number | string) =>
    `${nowCount} still growing`,
  descendantNoneLeft: "None left in trays",
  descendantWentTo: (recipients: string[]) =>
    ` · Went to ${recipients.join(", ")}`,
  splitIntoBatch: (plural: boolean) => `Split into batch${plural ? "es" : ""}`,
  correctionsHeading: "Corrections to its details",
  photosHeading: "Photos",
  noPhotos: "Nobody has taken a photo of this batch yet.",
  whatWasDoneHeading: "What was done to it",
  undoneLeftOut: "Work that was undone is left out.",
} as const;

export function inspectorDayLabel(date: string, now = new Date()): string {
  return formatDay(date, "en", now);
}

export function inspectorMomentLabel(moment: string, now = new Date()): string {
  const value = new Date(moment);
  if (Number.isNaN(value.getTime())) return moment;
  const time = formatTimeUk(value, "en");
  const valueDay = ukIsoDay(value);
  const todayDay = ukIsoDay(now);
  const yesterdayDay = ukIsoDay(new Date(now.getTime() - 86_400_000));
  if (valueDay === todayDay) return `today at ${time}`;
  if (valueDay === yesterdayDay) return `yesterday at ${time}`;
  return `${formatDay(valueDay, "en", now)} at ${time}`;
}

/** How a delivery is recorded: its consignment, passports and invoices, who paid if that was somebody else, and the day. */
export function deliveryWords(
  delivery: Schemas["OnwardRecipient"],
  passportsOn: boolean,
  now = new Date(),
): string {
  const codes = passportsOn ? (delivery.passportCodes ?? []) : [];
  return [
    delivery.consignmentNumber
      ? `Consignment ${delivery.consignmentNumber}`
      : "",
    ...codes.map((code) => `Plant passport ${code}`),
    passportsOn && delivery.withoutPassport
      ? codes.length > 0
        ? "Some plants had no plant passport"
        : "No plant passport"
      : "",
    ...(delivery.invoiceNumbers ?? []).map(
      (number) => `Invoice ${String(number).padStart(4, "0")}`,
    ),
    delivery.credited ? "cancelled by a credit note" : "",
    delivery.billedTo ? `billed to ${delivery.billedTo}` : "",
    inspectorDayLabel(delivery.date, now),
  ]
    .filter(Boolean)
    .join(" · ");
}

/** One change to a phytosanitary certificate, as an inspector would read it. */
export function certificateChangeLine(
  change: Schemas["CertificateChange"],
  now = new Date(),
): string {
  const named = (number: string | null, date: string | null) =>
    `${number ?? ""}${date ? ` (${inspectorDayLabel(date, now)})` : ""}`;
  const who = change.changedBy ?? "Someone";
  const before = named(change.previousNumber, change.previousDate);
  const when = inspectorMomentLabel(change.changedAt, now);
  const what = change.newNumber
    ? `${who} replaced certificate ${before} with ${named(change.newNumber, change.newDate)}, ${when}.`
    : `${who} removed certificate ${before}, ${when}.`;
  return change.reason ? `${what} Reason: ${change.reason}` : what;
}

export function inspectorSowByWords(value: string | null | undefined): string {
  const parts = sowByParts(value);
  return parts ? formatMonthShort(parts.year, parts.month - 1, "en") : "";
}

export function inspectorSowingWords(sowing: {
  sownAs?: Schemas["SownMeasure"] | null;
  sownAmount?: number | string | null;
  packetShare?: Schemas["PacketShare"] | null;
  packetSays?: string | null;
}): string {
  const amount = Number(sowing.sownAmount ?? 0);
  switch (sowing.sownAs) {
    case "About":
      return `About ${amount} seeds`;
    case "Grams":
      return `${amount} g of seed`;
    case "Packet": {
      const share =
        sowing.packetShare === "Whole"
          ? amount > 1
            ? `${amount} whole packets`
            : "Whole packet"
          : sowing.packetShare === "Half"
            ? "Half a packet"
            : "Part of a packet";
      return sowing.packetSays ? `${share} (${sowing.packetSays})` : share;
    }
    case "Unknown":
      return "Amount not known";
    default:
      return "";
  }
}

export function inspectorSeedOnly(
  sown: Parameters<typeof inspectorSowingWords>[0],
): string {
  const words = inspectorSowingWords(sown);
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Not known";
}

const englishLossReasons: Record<string, string> = {
  FailedToGerminate: "Failed to germinate",
  DampingOff: "Damping off",
  Pest: "Pest",
  Disease: "Disease",
  Frost: "Frost",
  Other: "Other",
};

function englishCreditReturnWords(
  quantity: number,
  details: Record<string, unknown> | null | undefined,
): string {
  const invoiceNumber = details?.invoiceNumber;
  const number =
    typeof invoiceNumber === "number" ||
    (typeof invoiceNumber === "string" && /^\d+$/.test(invoiceNumber))
      ? String(invoiceNumber).padStart(4, "0")
      : "";
  return number
    ? `Returned ${quantity} when invoice ${number} was cancelled`
    : `Returned ${quantity} when an invoice was cancelled`;
}

export const sourceLabels: Record<Schemas["BatchSource"], string> = {
  SeedLot: "Sown from seed",
  BoughtIn: "Bought in as plants",
  Cuttings: "Raised from cuttings",
};

export const passportStatusLabels: Record<
  Schemas["ReceivedPassportStatus"],
  string
> = {
  Held: "Kept on file",
  UsedUp: "Used up",
  NoLongerValid: "No longer valid",
};

function inspectorWords(raw: unknown): string {
  if (!raw || typeof raw !== "object") return "";
  const info = raw as { who?: string; instructedOn?: string; note?: string };
  const parts = [
    info.who?.trim() ?? "",
    info.instructedOn?.trim()
      ? inspectorDayLabel(info.instructedOn.trim())
      : "",
    info.note?.trim() ?? "",
  ].filter(Boolean);
  return parts.length > 0 ? ` (APHA instruction: ${parts.join(", ")})` : "";
}

/** One line of the batch's record, as an inspector would read it. */
export function describeStep(step: TraceStep): string {
  const quantity = Math.abs(Number(step.quantity ?? 0));
  const details = step.details as Record<string, unknown> | null;
  const text = (name: string) =>
    typeof details?.[name] === "string" ? (details[name] as string) : "";
  const into = step.labelCode ? ` into ${step.labelCode}` : "";
  const from = step.fromLabelCode ? ` from ${step.fromLabelCode}` : "";

  if (details?.startDateUnknown === true) {
    switch (step.type) {
      case "Sown":
        return `${quantity} put in already growing from seed${into} (start date not known)`;
      case "Received":
        return `${quantity} put in already growing (bought in)${into} (start date not known)`;
      case "CuttingsTaken":
        return `${quantity} put in already growing from cuttings${into} (start date not known)`;
      default:
        return `${quantity} put in already growing${into} (start date not known)`;
    }
  }

  switch (step.type) {
    case "Sown":
      return quantity === 0 ? `Sown${into}` : `${quantity} sown${into}`;
    case "Received":
      return `${quantity} arrived${into}`;
    case "CuttingsTaken":
      return `${quantity} cuttings taken${into}`;
    case "Germinated":
      return "Germinated";
    case "PrickedOut":
      return `${quantity} pricked out${from}${into}`;
    case "PottedOn":
      return `${quantity} potted on${from}${into}`;
    case "Split":
      return `${quantity} split off${step.labelCode ? ` into ${step.labelCode}` : ""}`;
    case "Moved":
      return `Moved to ${step.place ?? "another place"}${inspectorWords(details?.inspectorInstruction)}`;
    case "Lost": {
      const reasonKey =
        typeof details?.reason === "string" ? details.reason : "";
      const reason = englishLossReasons[reasonKey];
      const all = details?.all;
      const how =
        all === true ? "All of them" : all === false ? "Some" : `${quantity}`;
      return reason ? `${how} lost (${reason})` : `${how} lost`;
    }
    case "Sold":
      if (isCreditReturn(step.quantity, details)) {
        return englishCreditReturnWords(quantity, details);
      }

      return details?.sale === "tray"
        ? `${quantity} sold from the tray`
        : `${quantity} sold`;
    case "Treated": {
      const dose = text("dose");
      const area = text("area");
      return (
        [
          `Treated with ${text("product") || "a product"}`,
          dose && `at ${dose}`,
          area && `on ${area}`,
        ]
          .filter(Boolean)
          .join(", ") + inspectorWords(details?.inspectorInstruction)
      );
    }
    case "Examined":
      if (details?.plantHealth === "Suspected")
        return `Plant health hold recorded. ${text("findings")}`.trim();
      if (details?.plantHealth === "Released")
        return `Plant health hold released. ${text("findings")}`.trim();
      return details?.forPassport
        ? `Examined for a plant passport: ${text("findings") || "no pests or diseases seen"}`
        : `Examined${text("findings") ? `: ${text("findings")}` : ""}`;
    case "StockCounted": {
      const counted = details?.counted;
      return typeof counted === "number" ? `Counted: ${counted}` : "Counted";
    }
    case "Note":
      return `Note: ${text("note")}`;
    case "Ready":
      return "Marked ready";
    default:
      return String(step.type);
  }
}

/** The container a step happened in, when its description doesn't already say. */
export function containerOf(step: TraceStep): string | null {
  return step.labelCode && !describeStep(step).includes(step.labelCode)
    ? step.labelCode
    : null;
}

const sourceNames: Record<string, string> = {
  SeedLot: "Seed",
  BoughtIn: "Bought in",
  Cuttings: "Cuttings",
};

/** A corrected value in words: moments as days, sources as people say them, and blanks as "not set". */
export function correctionValue(
  correction: Schemas["TraceCorrection"],
  side: "before" | "after",
): string {
  const value = correction[side];

  if (!value) {
    return correction.field === "Started" ? "not known" : "not set";
  }

  if (correction.field === "Started") {
    return inspectorMomentLabel(value);
  }

  return correction.field === "Source" ? (sourceNames[value] ?? value) : value;
}

/** One line of "Where it came from". Rows marked `lines` keep the line breaks people typed, such as a list of registrations. */
export type TraceOriginRow = { label: string; value: string; lines?: boolean };

const ordinal = (n: number) =>
  n % 100 >= 11 && n % 100 <= 13
    ? `${n}th`
    : `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

/** Where a batch came from, as an inspector reads it: how it started, the seed lot, the supplier and its registrations. */
export function originRows(
  trace: BatchTrace,
  now = new Date(),
): TraceOriginRow[] {
  const rows: TraceOriginRow[] = [
    { label: "How it started", value: sourceLabels[trace.source] },
    {
      label: "Started",
      value: trace.startedAt
        ? inspectorDayLabel(isoDay(new Date(trace.startedAt)), now)
        : "Not known",
    },
    { label: "Country of origin", value: trace.originCountry },
  ];

  if (trace.mother) {
    rows.push({
      label: "Cuttings from",
      value: `${trace.mother.name}, the ${ordinal(Number(trace.mother.round))} batch taken from it`,
    });
  }

  const sown = inspectorSowingWords(trace);
  if (sown) {
    rows.push({ label: "Seed sown", value: sown });
  }

  if (trace.sowBy) {
    rows.push({
      label: "Sow by, from the packet",
      value: `${inspectorSowByWords(trace.sowBy)}${sowByPassed(trace.sowBy, now) ? " (passed)" : ""}`,
    });
  }

  const lot = trace.sourceReference?.trim();
  if (lot) {
    rows.push({ label: "Seed lot or reference", value: lot });
  }

  if (trace.motherPlant && !trace.mother) {
    rows.push({ label: "Mother plant", value: trace.motherPlant });
  }

  if (trace.supplier) {
    const registration = trace.supplier.passportRegistrationNumber?.trim();
    rows.push({
      label: "Supplier",
      value: registration
        ? `${trace.supplier.name} (registration ${registration})`
        : trace.supplier.name,
    });

    const others = trace.supplier.otherRegistrations?.trim();
    if (others) {
      rows.push({
        label: "Other registrations",
        value: others,
        lines: true,
      });
    }
  }

  if (trace.purchase) {
    rows.push({
      label: "Bought",
      value: trace.purchase.reference
        ? `${inspectorDayLabel(trace.purchase.purchasedOn, now)}, ${trace.purchase.reference}`
        : inspectorDayLabel(trace.purchase.purchasedOn, now),
    });
  }

  return rows;
}

/** Plants still growing, in the containers that hold them. */
export const stillGrowing = (trace: BatchTrace) =>
  trace.containers.filter(
    (container) => Number(container.now) > 0 || container.notCounted,
  );
