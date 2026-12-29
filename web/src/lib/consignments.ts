import { dayLabel, momentLabel } from "./dates";
import { i18n } from "./i18n";
import type { Schemas } from "./types";

export type ConsignmentKind = Schemas["ConsignmentKind"];

/** The four ways plants leave the nursery, each with whether a plant passport goes with them. */
export const kindChoices: {
  kind: ConsignmentKind;
  readonly label: string;
  needed: boolean;
  readonly why: string;
}[] = [
  {
    kind: "TradeSale",
    get label() {
      return i18n.m.compliance.consignments.kinds.TradeSale.label;
    },
    needed: true,
    get why() {
      return i18n.m.compliance.consignments.kinds.TradeSale.why;
    },
  },
  {
    kind: "DistanceSale",
    get label() {
      return i18n.m.compliance.consignments.kinds.DistanceSale.label;
    },
    needed: true,
    get why() {
      return i18n.m.compliance.consignments.kinds.DistanceSale.why;
    },
  },
  {
    kind: "InPerson",
    get label() {
      return i18n.m.compliance.consignments.kinds.InPerson.label;
    },
    needed: false,
    get why() {
      return i18n.m.compliance.consignments.kinds.InPerson.why;
    },
  },
  {
    kind: "OwnSite",
    get label() {
      return i18n.m.compliance.consignments.kinds.OwnSite.label;
    },
    needed: false,
    get why() {
      return i18n.m.compliance.consignments.kinds.OwnSite.why;
    },
  },
];

export const kindLabel = (kind: ConsignmentKind) =>
  kindChoices.find((choice) => choice.kind === kind)?.label ?? kind;

export type DraftLine = { tray: string; quantity: number };

/**
 * Trays asked for more plants, across every package, than they hold. The key of a tray is its
 * container and batch together, as one tray can hold more than one batch.
 */
export function overdrawn(
  packages: DraftLine[][],
  holds: (tray: string) => number,
): string[] {
  const asked = new Map<string, number>();

  for (const line of packages.flat()) {
    if (line.tray) {
      asked.set(line.tray, (asked.get(line.tray) ?? 0) + line.quantity);
    }
  }

  return [...asked]
    .filter(([tray, quantity]) => quantity > holds(tray))
    .map(([tray]) => tray);
}

/** Whether a consignment's packages are ready to record: each has a line, each line a tray and at least one plant. */
export const packagesReady = (packages: DraftLine[][]) =>
  packages.length > 0 &&
  packages.every(
    (lines) =>
      lines.length > 0 &&
      lines.every(
        (line) =>
          line.tray && Number.isInteger(line.quantity) && line.quantity >= 1,
      ),
  );

/** Why a consignment or a package passport wasn't recorded, in words. */
export function consignmentProblem(status: number, problem?: string): string {
  const copy = i18n.m.compliance.consignments.problems;
  switch (problem) {
    case "InvoiceCancelled":
      return copy.invoiceCancelled;
    case "IdInUse":
      return copy.idInUse;
    case "TooMany":
      return copy.tooMany;
    case "PlantHealthHold":
      return copy.plantHealthHold;
    case "AuthorisationUnconfirmed":
      return copy.authorisationUnconfirmed;
    case "MissingReceivedPassportUnconfirmed":
      return copy.missingReceivedPassportUnconfirmed;
    case "NoActivePassport":
      return copy.noActivePassport;
    case "NotExamined":
      return copy.notExamined;
    case "SentInPast":
      return copy.sentInPast;
    case "NotLate":
      return copy.notLate;
    case "NotSent":
      return copy.notSent;
    case "AlreadyNotSent":
      return copy.alreadyNotSent;
    case "AlreadySent":
      return copy.alreadySent;
    case "ReasonNeeded":
      return copy.reasonNeeded;
    case "Issued":
      return copy.issued;
    case "PassportPreviewChanged":
      return copy.previewChanged;
    case "CannotIssue":
      return copy.cannotIssue;
    default:
      return status === 400 ? copy.badRequest : copy.generic;
  }
}

/** One change to a date sent, in words: what it was, what it became, who changed it and why. */
export function dateChangeWords(
  change: Schemas["DateChange"],
  now?: Date,
): string {
  const copy = i18n.m.compliance.consignments;
  const said = {
    before: dayLabel(change.before, now),
    after: dayLabel(change.after, now),
    by: change.changedBy ?? i18n.m.common.someone,
    at: momentLabel(change.changedAt),
    reason: change.reason ?? "",
  };
  return [
    i18n.t(copy.dateChanged, said),
    change.reason ? i18n.t(copy.changeReason, said) : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** A package's passport is still to issue when one is needed and none has been. */
export const passportsLeft = (consignment: {
  passportNeeded: boolean;
  packages: number | string;
  packagesPassported: number | string;
}) =>
  consignment.passportNeeded
    ? Number(consignment.packages) - Number(consignment.packagesPassported)
    : 0;

/**
 * Non-blocking heads-up when an invoiced line in a draft consignment is billed to a different
 * customer than the recipient, or when lines come from more than one customer.
 */
export function recipientMismatchWarning(
  packages: DraftLine[][],
  invoiced: readonly {
    invoiceLineId: string;
    invoiceNumber: number | string;
    customerId: string;
    customerName: string;
  }[],
  recipient: { customerId: string; name: string },
): string | null {
  const chosen = packages
    .flat()
    .filter((line) => line.tray.startsWith("invoice:"))
    .map((line) =>
      invoiced.find((row) => `invoice:${row.invoiceLineId}` === line.tray),
    )
    .filter((row): row is NonNullable<typeof row> => row !== undefined);

  if (chosen.length === 0) return null;

  const targetName = recipient.name.trim();
  const hasRecipient = recipient.customerId !== "" || targetName !== "";
  const mismatched = hasRecipient
    ? chosen.filter((row) =>
        recipient.customerId
          ? row.customerId !== recipient.customerId
          : row.customerName.trim().toLowerCase() !== targetName.toLowerCase(),
      )
    : [];

  const copy = i18n.m.compliance.consignments;
  if (mismatched.length > 0) {
    const numbers = [
      ...new Set(mismatched.map((row) => String(row.invoiceNumber))),
    ];
    const customers = [
      ...new Set(mismatched.map((row) => row.customerName.trim())),
    ];
    return i18n.t(
      numbers.length === 1
        ? copy.recipientMismatchOne
        : copy.recipientMismatchMany,
      {
        invoices: numbers.join(", "),
        customers: customers.join(", "),
        recipient: targetName || copy.chosenRecipientFallback,
      },
    );
  }

  const distinctCustomers = [
    ...new Set(chosen.map((row) => row.customerName.trim())),
  ];
  if (distinctCustomers.length > 1) {
    return i18n.t(copy.multipleCustomersWarning, {
      customers: distinctCustomers.join(", "),
    });
  }

  return null;
}

/** Notice when a consignment left before today and can no longer receive a passport (Reg 2016/2031 art 88). */
export function latePassportNotice(sentOn: string, now = new Date()): string {
  const [year, month, day] = sentOn.split("-").map(Number);
  const date = new Date(Date.UTC(year, (month || 1) - 1, day || 1));
  const sameYear = year === now.getFullYear();
  const formatted = date.toLocaleDateString(i18n.bcp47, {
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  });
  return i18n.t(i18n.m.compliance.consignments.latePassportNotice, {
    date: formatted,
  });
}
