import { sessionEnded } from "../api/client";
import { invoiceNumber } from "./invoices";
import { trayPlaces } from "./places";
import { trayLayoutText } from "./trayLayout";
import type { Schemas } from "./types";

/** A piece of work ready to send. Plain data, so it can wait in a queue. */
export interface WorkRequest {
  url: string;
  body: { eventId: string; occurredAt: string };
  /** The person who recorded this work, verified against the active session before any write. */
  actor?: string;
}

export type Outcome =
  | {
      kind: "stored";
      eventId: string;
      labelCode?: string;
      /** The labels made for the other sizes of tray, when there was more than one. */
      otherSizes?: { eventId: string; labelCode: string }[];
      batchId?: string;
      /** Dated before the tray's latest count, which still stands. */
      countedSince?: boolean;
    }
  | { kind: "queued"; eventId: string }
  | { kind: "signedOut" }
  | { kind: "refused"; problem: string }
  | { kind: "rejected" }
  | { kind: "unreachable" }
  | { kind: "storageFailed" };

type Details<T> = Omit<T, "eventId" | "occurredAt">;

/** Work is recorded as done now, unless someone said when it was done. */
function request<T extends object>(
  url: string,
  details: T,
  occurredAt = new Date().toISOString(),
): WorkRequest {
  return {
    url,
    body: {
      eventId: crypto.randomUUID(),
      occurredAt,
      ...details,
    },
  };
}

/** Keep the original identity and time while allowing a refused form's details to be corrected. */
export function retainIdentity(
  next: WorkRequest,
  previous: WorkRequest | null,
): WorkRequest {
  return previous
    ? {
        ...next,
        body: {
          ...next.body,
          eventId: previous.body.eventId,
          occurredAt: previous.body.occurredAt,
        },
      }
    : next;
}

const onContainer = (id: string, action: string) =>
  `/api/containers/${id}/${action}`;

export const work = {
  startBatch: (
    details: Details<Schemas["StartBatchRequest"]>,
    occurredAt?: string,
  ) => request("/api/batches", details, occurredAt),
  // Each takes the moment the work was done, when it wasn't just now.
  germinated: (
    id: string,
    occurredAt?: string,
    details: Partial<Details<Schemas["GerminatedRequest"]>> = {},
  ) => request(onContainer(id, "germinated"), details, occurredAt),
  germinatedWithoutCount: (id: string) =>
    work.germinated(id, undefined, { onlyIfSown: true }),
  ready: (id: string, occurredAt?: string) =>
    request(onContainer(id, "ready"), {}, occurredAt),
  lose: (
    id: string,
    details: Details<Schemas["LossRequest"]>,
    occurredAt?: string,
  ) => request(onContainer(id, "losses"), details, occurredAt),
  move: (
    id: string,
    details: Details<Schemas["MoveRequest"]>,
    occurredAt?: string,
  ) => request(onContainer(id, "move"), details, occurredAt),
  transfer: (
    id: string,
    details: Details<Schemas["TransferRequest"]>,
    occurredAt?: string,
  ) => request(onContainer(id, "transfer"), details, occurredAt),
  count: (
    id: string,
    details: Details<Schemas["CountRequest"]>,
    occurredAt?: string,
  ) => request(onContainer(id, "count"), details, occurredAt),
  treat: (
    id: string,
    details: Details<Schemas["TreatmentRequest"]>,
    occurredAt?: string,
  ) => request(onContainer(id, "treatments"), details, occurredAt),
  note: (
    id: string,
    details: Details<Schemas["NoteRequest"]>,
    occurredAt?: string,
  ) => request(onContainer(id, "notes"), details, occurredAt),
  sell: (
    id: string,
    details: Details<Schemas["SaleRequest"]>,
    occurredAt?: string,
  ) => request(onContainer(id, "sold"), details, occurredAt),
  undo: (eventId: string) =>
    request(`/api/events/${eventId}/correct`, {
      quantity: null,
      locationId: null,
    }),
};

const passingTrouble = [408, 425, 429, 502, 503, 504];

export async function submit(
  item: WorkRequest,
  actor?: string,
): Promise<Outcome> {
  const expectedActor = item.actor ?? actor;
  let response: Response;

  try {
    response = await fetch(item.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // When this was sent by this device's clock, so a clock that's out can be allowed for.
        "X-Device-Time": new Date().toISOString(),
        ...(expectedActor ? { "X-Expected-Actor": expectedActor } : {}),
      },
      body: JSON.stringify(item.body),
    });
  } catch {
    return { kind: "unreachable" };
  }

  if (response.status === 401) {
    window.dispatchEvent(new Event(sessionEnded));
    return { kind: "signedOut" };
  }

  // The server is restarting or busy, as during an update: keep the work and send it later.
  if (response.status >= 500 || passingTrouble.includes(response.status)) {
    return { kind: "unreachable" };
  }

  if (response.ok) {
    try {
      const result = (await response.json()) as {
        labelCode?: string;
        otherSizes?: { eventId: string; labelCode: string }[];
        batchId?: string;
        countedSince?: boolean;
      };
      return {
        kind: "stored",
        eventId: item.body.eventId,
        labelCode: result.labelCode,
        otherSizes: result.otherSizes,
        batchId: result.batchId,
        countedSince: result.countedSince,
      };
    } catch {
      // Headers arrived, then the connection broke before the body: retry safely with the same eventId.
      return { kind: "unreachable" };
    }
  }

  if (response.status === 409) {
    let result: { problem?: string };
    try {
      result = (await response.json()) as { problem?: string };
    } catch {
      return { kind: "unreachable" };
    }

    if (result?.problem === "actor_mismatch") {
      window.dispatchEvent(new Event(sessionEnded));
      return { kind: "signedOut" };
    }

    return { kind: "refused", problem: result?.problem ?? "conflict" };
  }

  return { kind: "rejected" };
}

/** Said after work dated before the tray's latest count, which is left as it stands. */
export const countedSinceNote = (outcome: Outcome) =>
  outcome.kind === "stored" && outcome.countedSince
    ? " The tray was counted after then, so its number stays as counted."
    : "";

export function isRecorded(
  outcome: Outcome,
): outcome is Extract<Outcome, { kind: "stored" | "queued" }> {
  return outcome.kind === "stored" || outcome.kind === "queued";
}

/**
 * Whether a piece of work can be undone from Record or a tray: not an invoice's sale or credit return,
 * and not an examination for a plant passport. A sale recorded from a tray can be.
 */
export function canUndo(type: string, details: unknown): boolean {
  const said = details as {
    sale?: string;
    forPassport?: boolean;
    plantHealth?: string;
    creditNote?: boolean;
  } | null;
  return (
    (type !== "Sold" || (said?.sale === "tray" && !said?.creditNote)) &&
    !said?.forPassport &&
    !said?.plantHealth
  );
}

/** Whether a Sold event is a credit note putting plants back rather than taking them out. */
export function isCreditReturn(
  quantity: number | string | null | undefined,
  details: unknown,
): boolean {
  const said = details as { creditNote?: unknown } | null;
  return Number(quantity ?? 0) > 0 || Boolean(said?.creditNote);
}

/** Plain words for plants returned to stock when a credit note cancelled their invoice. The number is the invoice's. */
export function creditReturnWords(
  quantity: number,
  details: unknown,
  plant = "",
): string {
  const number = (details as { invoiceNumber?: unknown } | null)?.invoiceNumber;
  const text =
    number === null || number === undefined ? "" : String(number).trim();
  const what = plant ? `${quantity} ${plant}` : `${quantity}`;
  return text
    ? `Returned ${what} when invoice ${invoiceNumber(text)} was cancelled`
    : `Returned ${what} when an invoice was cancelled`;
}

/** Plain words for an outcome that didn't record anything. */
export function outcomeProblem(outcome: Outcome, url = ""): string {
  switch (outcome.kind) {
    case "stored":
    case "queued":
      return "";
    case "signedOut":
      return "You've been signed out. Please sign in again.";
    case "refused":
      switch (outcome.problem) {
        case "BelowZero":
          return "There aren't that many here. Check the number, or count the stock.";
        case "NotInContainer":
          return "That plant isn't in this tray. Please start again from the label.";
        case "IdInUse":
          return "That got mixed up with something else being recorded. Please record it again.";
        case "SoldByInvoice":
          return "A sale can't be undone here. Cancel it with a credit note, under Invoices.";
        case "BeforeStart":
          return "That day is before this tray was started. Choose a later day.";
        case "SeedOnly":
          return "That would leave a tray in a seed store or box. Move it to a greenhouse, bench or bed first.";
        case "OnSite":
          return "That would leave a tray on a site, and trays can't stand on a site. Move it to a greenhouse, bench or bed first.";
        case "NotCounted":
          if (url.endsWith("/sold")) {
            return "This tray hasn't been counted yet, so please count it before recording a sale.";
          }
          return "Nobody has counted this tray yet. Open it again and say how many you took and how many are left.";
        case "NowCounted":
          if (url.endsWith("/transfer")) {
            return "Someone has counted this tray since. Open it again to transfer from the counted total.";
          }
          return "Someone has counted this tray since. Open it again and say how many were lost.";
        case "NoLongerSown":
          return "This tray is no longer in Production at the Sown stage. Open the tray to see what's been recorded.";
        case "Answered":
          return "Someone has already said what this batch cost, so yours wasn't saved. The owner can change it if it's wrong.";
        case "SuppliesUsed":
          return "Undo the supplies used on this batch in Production before undoing its start.";
        case "ExaminedForPassport":
          return "That examination belongs to a plant passport, so it can't be undone.";
        case "SeedStockUnavailable":
          return "That seed stock is already finished or discarded. Choose another packet or check Seed stock.";
        case "ExceedsRemainingSeed":
          return "That seed lot doesn't have enough remaining seed recorded for that sowing. Confirm the balance or record it as unmeasured.";
        case "PlantHealthHold":
          return "These plants are on a plant health hold. Keep them isolated and contact APHA before moving, selling or treating them.";
        case "NotForSale":
          if (url.endsWith("/sold")) {
            return "Display, seed saving and personal use batches cannot be sold. Edit the batch purpose first if you want to offer these plants for sale.";
          }
          return "Display, seed saving and personal use batches cannot be marked ready for sale.";
        default:
          return "That has already been corrected.";
      }
    case "storageFailed":
      return "This device could not save the work. Keep this screen open and try again with a connection.";
    case "unreachable":
      return "This device can't reach Hortiplanner. Please check the connection and try again.";
    case "rejected":
      return "That wasn't accepted. Please check it and try again.";
  }
}

/** Plain words for an undo that didn't happen. */
export function undoProblem(outcome: Outcome): string {
  return outcome.kind === "refused" && outcome.problem === "BelowZero"
    ? "This can't be undone, because later work depends on it."
    : outcomeProblem(outcome);
}

export function plantName(commonName: string, variety?: string | null): string {
  // A variety typed with its own quotation marks gets the usual single ones instead, never two pairs. Double
  // quotation marks go wherever they are; single ones only at the ends, as an apostrophe can be part of the name.
  const bare = variety
    ?.replace(/["“”]/gu, "")
    .trim()
    .replace(/^['‘’]+|['‘’]+$/gu, "")
    .trim();
  return bare ? `${commonName} '${bare}'` : commonName;
}

/** A rate as a whole percentage, or a dash when there's nothing to go on yet. */
export function percent(rate: number | string | null | undefined): string {
  return rate === null || rate === undefined
    ? "–"
    : `${Math.round(Number(rate) * 100)}%`;
}

/** What a purchase line already knows about the batch it becomes. */
/** What someone chose in the first step of a new batch. */
export type PickedPlant =
  | {
      kind: "plant";
      id: string;
      commonName: string;
      variety: string | null;
      botanicalName: string | null;
      photoUrl: string | null;
    }
  | {
      kind: "species";
      id: string;
      commonName: string | null;
      scientificName: string;
      rank?: string;
      photoUrl: string | null;
      credit: string | null;
    }
  | {
      kind: "new";
      commonName: string;
      variety: string | null;
      botanicalName: string | null;
    };

export interface BatchPrefill {
  supplierId: string;
  quantity: number;
  purchaseLineId?: string | null;
  description: string;
  /** When the purchase was made, as the day the plants most likely arrived. */
  receivedOn?: string;
  /** A seed line starts a seed lot sown here; a plants line starts plants bought in. */
  source?: Schemas["BatchSource"];
  seedStockId?: string;
  plantId?: string | null;
  plantName?: string | null;
  unit?: Schemas["SeedStockUnit"];
  remainingAmount?: number;
  remainingUncertain?: boolean;
  seedsPerPacket?: number | null;
  packetSays?: string | null;
  sourceReference?: string | null;
  sowBy?: string | null;
  originCountry?: string | null;
  hasValidPassport?: boolean;
  ownSavedSeed?: boolean;
}

const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

/** Pounds and pence, with thousands separated: "£1,024.50". */
export function money(value: number): string {
  return pounds.format(value);
}

export const lossReasons: { reason: Schemas["LossReason"]; label: string }[] = [
  { reason: "FailedToGerminate", label: "Didn't germinate" },
  { reason: "DampingOff", label: "Damping off" },
  { reason: "Pest", label: "Pest" },
  { reason: "Disease", label: "Disease" },
  { reason: "Frost", label: "Frost" },
  { reason: "Other", label: "Other" },
];

const startTypes = ["Sown", "Received", "CuttingsTaken"];

function lossLabel(reason: unknown): string {
  return lossReasons.find((item) => item.reason === reason)?.label ?? "";
}

/** How many plants moved: a tray left uncounted loses none on paper, so the number that moved is kept beside it. */
function movedCount(details: unknown, quantity: number): number {
  const moved = (details as { moved?: unknown } | null)?.moved;
  return moved == null ? quantity : Number(moved);
}

/** One line a person can read about something they recorded. */
export function describeRecent(action: Schemas["RecentAction"]): string {
  const line = action.lines[0];
  const plant = line ? plantName(line.commonName, line.variety) : "";
  const quantity = line ? Math.abs(Number(line.quantityChange)) : 0;
  const where = action.locationName ? `, ${action.locationName}` : "";
  const details = action.details as Record<string, string> | null;

  const layout = trayLayoutText(
    action.trays == null ? null : Number(action.trays),
    action.cellsPerTray == null ? null : Number(action.cellsPerTray),
    action.cellsUsed,
  );
  const inTrays = layout ? `. ${layout}.` : "";

  switch (action.type) {
    case "Sown":
      return quantity === 0
        ? `Sowed ${plant}${where}${inTrays}`
        : `Sowed ${quantity} ${plant}${where}${inTrays}`;
    case "Received":
      return `Received ${quantity} ${plant}${where}${inTrays}`;
    case "CuttingsTaken":
      return `Took ${quantity} cuttings of ${plant}${where}${inTrays}`;
    case "Lost": {
      const all = (action.details as { all?: boolean } | null)?.all;
      const how = all === true ? "all the" : all === false ? "some" : quantity;
      return `Lost ${how} ${plant} (${lossLabel(details?.reason)})`;
    }
    case "Moved":
      return `Moved ${action.labelCode}${where}`;
    case "PottedOn":
      return `Potted on ${movedCount(action.details, quantity)} ${plant}${inTrays}`;
    case "PrickedOut":
      return `Pricked out ${movedCount(action.details, quantity)} ${plant}${inTrays}`;
    case "StockCounted":
      return `Counted ${action.labelCode}`;
    case "Germinated":
      return `${action.labelCode} germinated`;
    case "Ready":
      return `${action.labelCode} marked ready`;
    case "Treated":
      return `Treated ${action.labelCode} with ${details?.product}`;
    case "Examined":
      if (details?.plantHealth === "Suspected")
        return `Put ${action.labelCode} on a plant health hold`;
      if (details?.plantHealth === "Released")
        return `Released the plant health hold on ${action.labelCode}`;
      if (details?.plantHealth === "MinorProblem")
        return `Noted a minor plant health problem on ${action.labelCode}`;
      return details?.forPassport
        ? `Examined ${action.labelCode} for a plant passport`
        : `Examined ${action.labelCode}`;
    case "Note":
      return `Note on ${action.labelCode}`;
    case "Sold":
      if (isCreditReturn(line?.quantityChange, details)) {
        return creditReturnWords(quantity, details, plant);
      }

      return details?.sale === "tray"
        ? `Sold ${quantity} ${plant} from ${action.labelCode}`
        : `Sold ${quantity} ${plant} on an invoice`;
    default:
      return String(action.type);
  }
}

/**
 * Recent work for a phone: the last thing done, to check or undo, and the last thing that can be done again if that's
 * something else, so repeating it is one tap without scrolling past a list.
 */
export function recentInBrief(
  recent: Schemas["RecentAction"][],
): Schemas["RecentAction"][] {
  const latest = recent.slice(0, 1);
  const repeatable = recent.find((action) => repeatOf(action));
  return repeatable && repeatable.id !== latest[0].id
    ? [...latest, repeatable]
    : latest;
}

/** The same work again, as new work, if it makes sense to repeat with one press. */
export function repeatOf(action: Schemas["RecentAction"]): WorkRequest | null {
  const line = action.lines[0];
  const details = action.details as Record<string, string> | null;

  // A sowing nobody counted can't be repeated as a number: New batch asks how much seed went in.
  if (
    startTypes.includes(action.type as string) &&
    line &&
    Number(line.quantityChange) > 0 &&
    action.containerKind
  ) {
    return work.startBatch({
      plantId: line.plantId,
      quantity: line.quantityChange,
      source: line.source,
      sourceReference: line.sourceReference,
      supplierId: line.supplierId,
      parentBatchId: null,
      motherPlant: line.motherPlant ?? null,
      motherPlantId: line.motherPlantId ?? null,
      originCountry: line.originCountry,
      containerKind: action.containerKind,
      locationId: action.locationId,
      potSizeId: action.potSizeId,
      purchaseLineId: null,
      // Each batch's cost is its own, so doing it again doesn't copy one.
      costNothing: false,
      leaveSeedStockUnmeasured: false,
      // The same amount again fills the same trays.
      ...(action.trays != null ? { trays: Number(action.trays) } : {}),
      ...(action.cellsPerTray != null
        ? { cellsPerTray: Number(action.cellsPerTray) }
        : {}),
    });
  }

  // A loss from a tray nobody had counted has no number to repeat.
  if (
    action.type === "Lost" &&
    line &&
    Number(line.quantityChange) !== 0 &&
    action.containerId &&
    details
  ) {
    return work.lose(action.containerId, {
      batchId: line.batchId,
      quantity: Math.abs(Number(line.quantityChange)),
      reason: details.reason as Schemas["LossReason"],
    });
  }

  if (action.type === "Treated" && action.containerId && details) {
    return work.treat(action.containerId, {
      product: details.product,
      dose: details.dose,
      area: details.area,
    });
  }

  return null;
}

/** A place's name with what it's inside, skipping sites, which rarely help. */
export function placeLabel(
  place: Schemas["LocationResponse"],
  all: Schemas["LocationResponse"][],
): string {
  const parent = all.find((item) => item.id === place.parentId);
  return parent && parent.kind !== "Site"
    ? `${parent.name}, ${place.name}`
    : place.name;
}

/** Places a container can actually stand in. */
export function workPlaces(all: Schemas["LocationResponse"][]) {
  return trayPlaces(
    all.map((place) => ({
      ...place,
      path: place.path || placeLabel(place, all),
    })),
  );
}

/** Formats a species match for Part A passports, appending "sp." when only the genus was picked. */
export function formatSpeciesBotanical(
  scientificName: string,
  rank?: string | null,
): string {
  const trimmed = scientificName.trim();
  if (!trimmed) return "";
  return rank?.toLowerCase() === "genus" && !trimmed.includes(" ")
    ? `${trimmed} sp.`
    : trimmed;
}

/** Matches backend PassportParts.Botanical: two words, letters/hyphens in genus, at least one letter in epithet. */
export function hasFullBotanicalName(
  value: string | null | undefined,
): boolean {
  if (!value) return false;
  const words = value.trim().split(/\s+/).filter(Boolean);
  return (
    words.length >= 2 &&
    /^[\p{L}-]+$/u.test(words[0]) &&
    /\p{L}/u.test(words[1])
  );
}

/** iNaturalist names the photographer twice when they uploaded it too; once reads better. */
export const shortCredit = (credit: string) =>
  credit.replace(/, uploaded by .*$/u, "");
