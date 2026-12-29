import { sessionEnded } from "../api/client";
import {
  currentAcceptLanguage,
  formatPercent,
  formatPounds,
  i18n,
} from "./i18n";
import { invoiceNumber } from "./invoices";
import { trayPlaces } from "./places";
import { saveTimeoutMs } from "./timeout";
import { trayLayoutText } from "./trayLayout";
import type { Schemas } from "./types";

/** A piece of work ready to send. Plain data, so it can wait in a queue. */
export interface WorkRequest {
  url: string;
  body: { eventId: string; occurredAt: string };
  /** The person who recorded this work, verified against the active session before any write. */
  actor?: string;
  /** The tray this work affects when the URL does not name a container (such as an undo). */
  containerId?: string;
}

export type Outcome =
  | {
      kind: "stored";
      eventId: string;
      labelCode?: string;
      /** The labels made for the other sizes of tray, when there was more than one. */
      otherSizes?: { eventId: string; labelCode: string }[];
      batchId?: string;
      containerId?: string;
      /** Dated before the tray's latest count, which still stands. */
      countedSince?: boolean;
    }
  | { kind: "queued"; eventId: string }
  | { kind: "signedOut" }
  | { kind: "refused"; problem: string }
  | { kind: "rejected" }
  | { kind: "serverError" }
  | { kind: "unreachable" }
  | { kind: "storageFailed" }
  | { kind: "storageUncertain" };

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
    details: Omit<Details<Schemas["StartBatchRequest"]>, "startDateUnknown"> & {
      startDateUnknown?: boolean;
    },
    occurredAt?: string,
  ) =>
    request(
      "/api/batches",
      { startDateUnknown: false, ...details },
      occurredAt,
    ),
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
  undo: (eventId: string, containerId?: string): WorkRequest => ({
    ...request(`/api/events/${eventId}/correct`, {
      quantity: null,
      locationId: null,
    }),
    ...(containerId ? { containerId } : {}),
  }),
};

const passingTrouble = [408, 425, 429, 502, 503, 504];

/** Events that certainly never left this device (or were stopped by auth/actor checks before running). */
const certainlyNotSent = new Set<string>();

export function consumeCertainlyNotSent(eventId: string): boolean {
  return certainlyNotSent.delete(eventId);
}

export async function submit(
  item: WorkRequest,
  actor?: string,
  timeoutMs = saveTimeoutMs,
): Promise<Outcome> {
  const expectedActor = item.actor ?? actor;
  const eventId = item.body.eventId;
  certainlyNotSent.delete(eventId);

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    certainlyNotSent.add(eventId);
    return { kind: "unreachable" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    let response: Response;

    try {
      response = await fetch(item.url, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": currentAcceptLanguage(),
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
      certainlyNotSent.add(eventId);
      window.dispatchEvent(new Event(sessionEnded));
      return { kind: "signedOut" };
    }

    // The server is restarting or busy, as during an update: keep the work and send it later.
    if (passingTrouble.includes(response.status)) {
      return { kind: "unreachable" };
    }

    if (response.status >= 500) {
      return { kind: "serverError" };
    }

    if (response.ok) {
      try {
        const result = (await response.json()) as {
          labelCode?: string;
          otherSizes?: { eventId: string; labelCode: string }[];
          batchId?: string;
          containerId?: string;
          countedSince?: boolean;
        };
        return {
          kind: "stored",
          eventId: item.body.eventId,
          labelCode: result.labelCode,
          otherSizes: result.otherSizes,
          batchId: result.batchId,
          containerId: result.containerId,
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
        certainlyNotSent.add(eventId);
        window.dispatchEvent(new Event(sessionEnded));
        return { kind: "signedOut" };
      }

      return { kind: "refused", problem: result?.problem ?? "conflict" };
    }

    return { kind: "rejected" };
  } finally {
    clearTimeout(timer);
  }
}

/** Said after work dated before the tray's latest count, which is left as it stands. */
export const countedSinceNote = (outcome: Outcome) =>
  outcome.kind === "stored" && outcome.countedSince
    ? i18n.m.tray.outcomes.countedSinceNote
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
    ? i18n.t(i18n.m.tray.recent.creditReturnWithNumber, {
        what,
        number: invoiceNumber(text),
      })
    : i18n.t(i18n.m.tray.recent.creditReturnGeneric, { what });
}

/** Plain words for an outcome that didn't record anything. */
export function outcomeProblem(outcome: Outcome, url = ""): string {
  const o = i18n.m.tray.outcomes;
  switch (outcome.kind) {
    case "stored":
    case "queued":
      return "";
    case "signedOut":
      return o.signedOut;
    case "refused":
      switch (outcome.problem) {
        case "BelowZero":
          return o.belowZero;
        case "BelowZeroBeforeCount":
          return url.endsWith("/correct")
            ? o.belowZeroBeforeCountCorrect
            : o.belowZeroBeforeCount;
        case "NotInContainer":
          return o.notInContainer;
        case "IdInUse":
          return o.idInUse;
        case "SoldByInvoice":
          return o.soldByInvoice;
        case "BeforeStart":
          return o.beforeStart;
        case "SeedOnly":
          return o.seedOnly;
        case "OnSite":
          return o.onSite;
        case "NotCounted":
          return url.endsWith("/sold") ? o.notCountedSold : o.notCounted;
        case "NowCounted":
          return url.endsWith("/transfer")
            ? o.nowCountedTransfer
            : o.nowCounted;
        case "NoLongerSown":
          return o.noLongerSown;
        case "Answered":
          return o.answered;
        case "SuppliesUsed":
          return o.suppliesUsed;
        case "CountedSince":
          return o.countedSince;
        case "ExaminedForPassport":
          return o.examinedForPassport;
        case "SeedStockUnavailable":
          return o.seedStockUnavailable;
        case "ExceedsRemainingSeed":
          return o.exceedsRemainingSeed;
        case "PlantHealthHold":
          return o.plantHealthHold;
        case "NotForSale":
          return url.endsWith("/sold") ? o.notForSaleSold : o.notForSaleReady;
        default:
          return o.alreadyCorrected;
      }
    case "storageFailed":
      return o.storageFailed;
    case "storageUncertain":
      return o.storageUncertain;
    case "serverError":
      return o.serverError;
    case "unreachable":
      return i18n.m.common.offline;
    case "rejected":
      return o.rejected;
  }
}

/** Plain words for an undo that didn't happen. */
export function undoProblem(outcome: Outcome): string {
  if (outcome.kind === "refused") {
    if (outcome.problem === "BelowZero") {
      return i18n.m.tray.outcomes.undoDepends;
    }
    if (outcome.problem === "BelowZeroBeforeCount") {
      return i18n.m.tray.outcomes.undoBelowZeroBeforeCount;
    }
  }
  return outcomeProblem(outcome);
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
    : formatPercent(Number(rate), i18n.locale);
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

/** Pounds and pence formatted for the active language, always in GBP: "£1,024.50". */
export function money(value: number): string {
  return formatPounds(value, i18n.locale);
}

export const lossReasons: {
  reason: Schemas["LossReason"];
  readonly label: string;
}[] = [
  {
    reason: "FailedToGerminate",
    get label() {
      return i18n.m.tray.lossReasons.FailedToGerminate;
    },
  },
  {
    reason: "DampingOff",
    get label() {
      return i18n.m.tray.lossReasons.DampingOff;
    },
  },
  {
    reason: "Pest",
    get label() {
      return i18n.m.tray.lossReasons.Pest;
    },
  },
  {
    reason: "Disease",
    get label() {
      return i18n.m.tray.lossReasons.Disease;
    },
  },
  {
    reason: "Frost",
    get label() {
      return i18n.m.tray.lossReasons.Frost;
    },
  },
  {
    reason: "Other",
    get label() {
      return i18n.m.tray.lossReasons.Other;
    },
  },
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
  const r = i18n.m.tray.recent;
  const code = action.labelCode ?? "";

  const layout = trayLayoutText(
    action.trays == null ? null : Number(action.trays),
    action.cellsPerTray == null ? null : Number(action.cellsPerTray),
    action.cellsUsed,
  );
  const inTrays = layout ? `. ${layout}.` : "";

  const rawDetails = action.details as {
    startDateUnknown?: boolean;
    startingStage?: Schemas["ProductionStage"];
  } | null;

  if (rawDetails?.startDateUnknown) {
    switch (action.type) {
      case "Sown":
        return i18n.t(r.alreadyGrowingSeed, {
          quantity,
          plant,
          where,
          inTrays,
        });
      case "Received":
        return i18n.t(r.alreadyGrowingBoughtIn, {
          quantity,
          plant,
          where,
          inTrays,
        });
      case "CuttingsTaken":
        return i18n.t(r.alreadyGrowingCuttings, {
          quantity,
          plant,
          where,
          inTrays,
        });
      default:
        return i18n.t(r.alreadyGrowingOther, {
          quantity,
          plant,
          where,
          inTrays,
        });
    }
  }

  switch (action.type) {
    case "Sown":
      return quantity === 0
        ? i18n.t(r.sowedUncounted, { plant, where, inTrays })
        : i18n.t(r.sowedCounted, { quantity, plant, where, inTrays });
    case "Received":
      return i18n.t(r.received, { quantity, plant, where, inTrays });
    case "CuttingsTaken":
      return i18n.t(r.cuttings, { quantity, plant, where, inTrays });
    case "Lost": {
      const all = (action.details as { all?: boolean } | null)?.all;
      const reason = lossLabel(details?.reason);
      if (all === true) return i18n.t(r.lostAll, { plant, reason });
      if (all === false) return i18n.t(r.lostSome, { plant, reason });
      return i18n.t(r.lostCount, { quantity, plant, reason });
    }
    case "Moved":
      return i18n.t(r.moved, { code, where });
    case "PottedOn":
      return i18n.t(r.pottedOn, {
        quantity: movedCount(action.details, quantity),
        plant,
        inTrays,
      });
    case "PrickedOut":
      return i18n.t(r.prickedOut, {
        quantity: movedCount(action.details, quantity),
        plant,
        inTrays,
      });
    case "StockCounted":
      return i18n.t(r.counted, { code });
    case "Germinated":
      return i18n.t(r.germinated, { code });
    case "Ready":
      return i18n.t(r.ready, { code });
    case "Treated":
      return i18n.t(r.treated, { code, product: details?.product ?? "" });
    case "Examined":
      if (details?.plantHealth === "Suspected")
        return i18n.t(r.examinedHold, { code });
      if (details?.plantHealth === "AphaReported")
        return i18n.t(r.examinedAphaReported, { code });
      if (details?.plantHealth === "Released")
        return details.releaseKind === "Mistake"
          ? i18n.t(r.examinedReleasedMistake, { code })
          : i18n.t(r.examinedReleased, { code });
      if (details?.plantHealth === "MinorProblem")
        return i18n.t(r.examinedMinor, { code });
      return details?.forPassport
        ? i18n.t(r.examinedPassport, { code })
        : i18n.t(r.examined, { code });
    case "Note":
      return i18n.t(r.note, { code });
    case "Sold":
      if (isCreditReturn(line?.quantityChange, details)) {
        return creditReturnWords(quantity, details, plant);
      }

      return details?.sale === "tray"
        ? i18n.t(r.soldTray, { quantity, plant, code })
        : i18n.t(r.soldInvoice, { quantity, plant });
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

export type RecentEntry =
  | { kind: "single"; key: string; action: Schemas["RecentAction"] }
  | {
      kind: "group";
      key: string;
      summary: string;
      actions: Schemas["RecentAction"][];
    };

function bulkSignature(action: Schemas["RecentAction"]): string | null {
  const details = action.details as Record<string, unknown> | null;
  const who = action.recordedBy ?? "";

  switch (action.type) {
    case "Treated":
      return `Treated|${who}|${String(details?.product ?? "")}|${String(details?.dose ?? "")}|${String(details?.area ?? "")}`;
    case "Moved":
      return action.locationId ? `Moved|${who}|${action.locationId}` : null;
    case "Ready":
      return `Ready|${who}`;
    case "Germinated":
      return `Germinated|${who}`;
    case "Note":
      return `Note|${who}|${String(details?.note ?? "")}`;
    case "Lost":
      return details?.all === true
        ? `LostAll|${who}|${String(details?.reason ?? "")}`
        : null;
    default:
      return null;
  }
}

function bulkGroupSummary(actions: Schemas["RecentAction"][]): string {
  const count = actions.length;
  const first = actions[0];
  const details = first.details as Record<string, unknown> | null;
  const g = i18n.m.tray.recent.group;
  switch (first.type) {
    case "Treated": {
      const product = String(details?.product ?? "").trim();
      return product
        ? i18n.plural(g.treatedWith, count, { product })
        : i18n.plural(g.treated, count);
    }
    case "Moved":
      return first.locationName
        ? i18n.plural(g.movedTo, count, { place: first.locationName })
        : i18n.plural(g.moved, count);
    case "Ready":
      return i18n.plural(g.ready, count);
    case "Germinated":
      return i18n.plural(g.germinated, count);
    case "Note":
      return i18n.plural(g.note, count);
    case "Lost":
      return i18n.plural(g.lostAll, count);
    default:
      return i18n.plural(g.other, count);
  }
}

/**
 * Groups consecutive bulk actions of the same kind (such as spraying or moving several trays in one go)
 * so one bulk job takes one card in Recent instead of flooding the list.
 */
export function groupRecentActions(
  actions: Schemas["RecentAction"][],
): RecentEntry[] {
  const result: RecentEntry[] = [];
  const windowMs = 2 * 60 * 1000;
  let i = 0;

  while (i < actions.length) {
    const first = actions[i];
    const sig = bulkSignature(first);
    if (!sig) {
      result.push({ kind: "single", key: first.id, action: first });
      i += 1;
      continue;
    }

    const bucket = [first];
    const firstTime = Date.parse(first.occurredAt);
    let j = i + 1;
    while (j < actions.length) {
      const next = actions[j];
      const nextTime = Date.parse(next.occurredAt);
      if (
        bulkSignature(next) !== sig ||
        (Number.isFinite(firstTime) &&
          Number.isFinite(nextTime) &&
          Math.abs(firstTime - nextTime) > windowMs)
      ) {
        break;
      }
      bucket.push(next);
      j += 1;
    }

    if (bucket.length > 1) {
      result.push({
        kind: "group",
        key: `group:${bucket[0].id}:${bucket.length}`,
        summary: bulkGroupSummary(bucket),
        actions: bucket,
      });
    } else {
      result.push({ kind: "single", key: first.id, action: first });
    }
    i = j;
  }

  return result;
}

/** The same work again, as new work, if it makes sense to repeat with one press. */
export function repeatOf(action: Schemas["RecentAction"]): WorkRequest | null {
  const line = action.lines[0];
  const details = action.details as Record<string, string> | null;

  const rawDetails = action.details as {
    startDateUnknown?: boolean;
    startingStage?: Schemas["ProductionStage"];
  } | null;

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
      purpose: line.purpose,
      containerKind: action.containerKind,
      locationId: action.locationId,
      potSizeId: action.containerKind === "Tray" ? null : action.potSizeId,
      purchaseLineId: null,
      // The same number of seeds comes out of the same packet.
      ...(line.seedStockId ? { seedStockId: line.seedStockId } : {}),
      // Each batch's cost is its own, so doing it again doesn't copy one.
      costNothing: false,
      leaveSeedStockUnmeasured: false,
      ...(rawDetails?.startingStage
        ? { startingStage: rawDetails.startingStage }
        : {}),
      ...(rawDetails?.startDateUnknown ? { startDateUnknown: true } : {}),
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

const hardinessCodes = [
  "H1a",
  "H1b",
  "H1c",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "H7",
] as const;

/** Explains a bare RHS hardiness code like "H7" in plain words, leaving longer notes alone. */
export function hardinessWords(
  value: string | null | undefined,
): string | null {
  const clean = value?.trim();
  if (!clean) return null;
  const code = hardinessCodes.find(
    (entry) => entry.toLowerCase() === clean.toLowerCase(),
  );
  return code ? i18n.m.tray.hardiness[code] : clean;
}
