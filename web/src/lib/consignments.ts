import type { Schemas } from "./types";

export type ConsignmentKind = Schemas["ConsignmentKind"];

/** The four ways plants leave the nursery, each with whether a plant passport goes with them. */
export const kindChoices: {
  kind: ConsignmentKind;
  label: string;
  needed: boolean;
  why: string;
}[] = [
  {
    kind: "TradeSale",
    label: "To a business",
    needed: true,
    why: "Plants moved to another business need a UK plant passport.",
  },
  {
    kind: "DistanceSale",
    label: "Posted or couriered",
    needed: true,
    why: "Plants sold at a distance (post, courier or online) need a UK plant passport, even to a home gardener.",
  },
  {
    kind: "InPerson",
    label: "Sold in person",
    needed: false,
    why: "Plants sold in person to someone who will grow them themselves need no passport.",
  },
  {
    kind: "OwnSite",
    label: "To our other site",
    needed: false,
    why: "Moving plants between your own sites within 10 miles under the same registration needs no passport. Moves over 10 miles need a UK plant passport.",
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
  switch (problem) {
    case "InvoiceCancelled":
      return "That invoice has been cancelled, so these plants can't use it for a passport any more.";
    case "IdInUse":
      return "This form has already been used to record something else. Please start a new one.";
    case "TooMany":
      return "One of the trays doesn't hold that many plants now. Please check the numbers.";
    case "PlantHealthHold":
      return "One or more trays in this consignment are on a plant health hold. Keep them isolated and contact APHA before moving or selling them.";
    case "AuthorisationUnconfirmed":
      return "Confirm that your plant health authorisation is current today before issuing this passport.";
    case "NotExamined":
      return "Examine the plants in this package first, and tick to say so.";
    case "Issued":
      return "A passport has been issued for this consignment, so it has to be kept and can't be removed.";
    case "PassportPreviewChanged":
      return "The passport details have changed. Preview the passport again before issuing it.";
    case "CannotIssue":
      return "One of the trays in this package can't have a passport yet. Open the tray's plant passport to see what's missing, such as the nursery's registration number.";
    default:
      return status === 400
        ? "Say who the plants are going to, and put at least one tray in each package."
        : "That couldn't be recorded. Please try again.";
  }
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

  if (mismatched.length > 0) {
    const numbers = [
      ...new Set(mismatched.map((row) => String(row.invoiceNumber))),
    ];
    const customers = [
      ...new Set(mismatched.map((row) => row.customerName.trim())),
    ];
    const invoicesText =
      numbers.length === 1
        ? `Invoice ${numbers[0]} is`
        : `Invoices ${numbers.join(", ")} are`;
    return `${invoicesText} billed to ${customers.join(", ")} rather than ${targetName || "the chosen recipient"}. Check the recipient if this isn't a third-party delivery.`;
  }

  const distinctCustomers = [
    ...new Set(chosen.map((row) => row.customerName.trim())),
  ];
  if (distinctCustomers.length > 1) {
    return `These invoiced lines belong to different customers (${distinctCustomers.join(", ")}). Check before recording if they shouldn't share one consignment.`;
  }

  return null;
}
