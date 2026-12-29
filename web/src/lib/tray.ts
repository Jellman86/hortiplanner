import { isBatchForSale } from "./batchPurpose";
import { dayLabel } from "./dates";
import { i18n } from "./i18n";
import { seedOnly } from "./sowing";
import type { Schemas } from "./types";
import {
  creditReturnWords,
  isCreditReturn,
  lossReasons,
  undoProblem,
  type Outcome,
} from "./work";

export type TrayAction =
  | "lost"
  | "move"
  | "potOn"
  | "prickOut"
  | "count"
  | "treat"
  | "note"
  | "passports"
  | "plantHealth"
  | "germinated"
  | "ready"
  | "sold";

type Container = Schemas["ContainerResponse"];
export type HistoryEntry = Schemas["HistoryEntry"];

/** Only seed sown in a tray germinates; cuttings and bought-in plants don't. */
export function canGerminate(container: Container): boolean {
  const stage = container.stage ?? null;
  return (
    container.contents.some((line) => line.source === "SeedLot") &&
    (stage === null || stage === "Sown")
  );
}

/** A container can only be marked ready for sale when every batch in it is for sale. */
export function canMarkReady(container: Container): boolean {
  return (
    container.contents.length > 0 &&
    container.contents.every((line) => isBatchForSale(line.purpose))
  );
}

/** A container can record a tray sale only when it holds at least one batch that is for sale. */
export function canSellFromContainer(container: Container): boolean {
  return container.contents.some((line) => isBatchForSale(line.purpose));
}

/** The one or two things most likely to happen next, shown large. */
export function likelyNext(container: Container): TrayAction[] {
  if (container.contents.length === 0) {
    return ["move"];
  }

  switch (container.stage) {
    case "Sown":
      return canGerminate(container) ? ["germinated", "lost"] : ["lost"];
    case "Germinated":
      return ["prickOut", "lost"];
    case "Cuttings":
    case "BoughtIn":
    case "PrickedOut":
      return ["potOn", "lost"];
    case "PottedOn":
      return canMarkReady(container) ? ["ready", "potOn"] : ["potOn", "move"];
    case "Ready":
      return canSellFromContainer(container)
        ? ["sold", "move", "count"]
        : ["move", "count"];
    default:
      return ["lost", "move"];
  }
}

/** Everything else that can be done, in a steady order. */
export function otherActions(container: Container): TrayAction[] {
  const first = likelyNext(container);
  const hasPlants = container.contents.length > 0;
  const all: TrayAction[] = hasPlants
    ? [
        "lost",
        "potOn",
        "prickOut",
        ...(canGerminate(container) ? (["germinated"] as const) : []),
        ...(canMarkReady(container) ? (["ready"] as const) : []),
        ...(canSellFromContainer(container) ? (["sold"] as const) : []),
        "count",
        "move",
        "treat",
        "note",
        "passports",
        "plantHealth",
      ]
    : ["move", "treat", "note", "plantHealth"];

  return all.filter((action) => !first.includes(action));
}

export const actionLabels: Record<TrayAction, string> = {
  get lost() {
    return i18n.m.tray.actions.lost;
  },
  get move() {
    return i18n.m.tray.actions.move;
  },
  get potOn() {
    return i18n.m.tray.actions.potOn;
  },
  get prickOut() {
    return i18n.m.tray.actions.prickOut;
  },
  get count() {
    return i18n.m.tray.actions.count;
  },
  get treat() {
    return i18n.m.tray.actions.treat;
  },
  get note() {
    return i18n.m.tray.actions.note;
  },
  get passports() {
    return i18n.m.tray.actions.passports;
  },
  get plantHealth() {
    return i18n.m.tray.actions.plantHealth;
  },
  get germinated() {
    return i18n.m.tray.actions.germinated;
  },
  get ready() {
    return i18n.m.tray.actions.ready;
  },
  get sold() {
    return i18n.m.tray.actions.sold;
  },
};

/** A short, friendly time: "today", "yesterday", "3 days ago", then the date. */
export function whenWords(date: string, now: Date): string {
  const then = new Date(date);
  const startOfDay = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(then)) / 86_400_000);

  if (days <= 0) {
    return i18n.m.tray.when.today;
  }

  if (days === 1) {
    return i18n.m.tray.when.yesterday;
  }

  if (days < 7) {
    return i18n.plural(i18n.m.tray.when.daysAgo, days);
  }

  const pad = (value: number) => String(value).padStart(2, "0");
  return dayLabel(
    `${then.getFullYear()}-${pad(then.getMonth() + 1)}-${pad(then.getDate())}`,
    now,
  );
}

function inspectorInstructionParts(raw: unknown): string {
  if (!raw || typeof raw !== "object") return "";
  const info = raw as { who?: string; instructedOn?: string; note?: string };
  return [
    info.who?.trim() ?? "",
    info.instructedOn?.trim() ? dayLabel(info.instructedOn.trim()) : "",
    info.note?.trim() ?? "",
  ]
    .filter(Boolean)
    .join(", ");
}

/** Why an entry in a tray's history couldn't be undone, and what to do about it from there. */
export function undoEntryProblem(
  outcome: Outcome,
  entry: HistoryEntry,
): string {
  if (outcome.kind === "refused") {
    if (outcome.problem === "BelowZero") {
      return i18n.m.tray.outcomes.undoDependsFirst;
    }
    // Plants pricked out or potted on from here were counted in the tray they went into, not this one.
    const wentElsewhere =
      (entry.type === "PrickedOut" || entry.type === "PottedOn") &&
      Number(entry.quantity) <= 0;
    if (outcome.problem === "CountedSince" && !wentElsewhere) {
      return i18n.m.tray.outcomes.undoCountedHereFirst;
    }
  }
  return undoProblem(outcome);
}

/** One line about something that happened to a tray. */
export function describeHistory(entry: HistoryEntry): string {
  const quantity = Math.abs(Number(entry.quantity ?? 0));
  const details = entry.details as Record<string, unknown> | null;
  const text = (name: string) =>
    typeof details?.[name] === "string" ? (details[name] as string) : "";
  const transferDetails = entry.details as {
    uncountedSource?: boolean;
    uncountedRemaining?: boolean;
    moved?: number;
  } | null;
  const h = i18n.m.tray.history;
  const into = entry.potSizeName
    ? i18n.t(h.intoPot, { pot: entry.potSizeName })
    : "";

  const startDetails = entry.details as {
    startDateUnknown?: boolean;
  } | null;

  if (startDetails?.startDateUnknown) {
    switch (entry.type) {
      case "Sown":
        return i18n.t(h.alreadyGrowingSeed, { quantity });
      case "Received":
        return i18n.t(h.alreadyGrowingBoughtIn, { quantity });
      case "CuttingsTaken":
        return i18n.t(h.alreadyGrowingCuttings, { quantity });
      default:
        return i18n.t(h.alreadyGrowingOther, { quantity });
    }
  }

  switch (entry.type) {
    case "Sown":
      if (quantity === 0) {
        return entry.sown && entry.sown.sownAs !== "Unknown"
          ? i18n.t(h.sownMeasure, { measure: seedOnly(entry.sown) })
          : h.sownBare;
      }
      return i18n.t(h.sownCount, { quantity });
    case "Received":
      return i18n.t(h.arrived, { quantity });
    case "CuttingsTaken":
      return i18n.t(h.cuttingsTaken, { quantity });
    case "Germinated":
      return h.germinated;
    case "PrickedOut":
      if (transferDetails?.uncountedSource && Number(entry.quantity) === 0) {
        return i18n.t(h.prickedOutUncounted, {
          quantity: Number(transferDetails.moved ?? 0),
        });
      }
      if (transferDetails?.uncountedRemaining && Number(entry.quantity) < 0) {
        return i18n.t(h.prickedOutUncounted, { quantity });
      }
      return Number(entry.quantity) > 0
        ? i18n.t(h.prickedOutHere, { quantity, into })
        : i18n.t(h.prickedOut, { quantity });
    case "PottedOn":
      if (transferDetails?.uncountedSource && Number(entry.quantity) === 0) {
        return i18n.t(h.pottedOnUncounted, {
          quantity: Number(transferDetails.moved ?? 0),
        });
      }
      if (transferDetails?.uncountedRemaining && Number(entry.quantity) < 0) {
        return i18n.t(h.pottedOnUncounted, { quantity });
      }
      return Number(entry.quantity) > 0
        ? i18n.t(h.pottedOnHere, { quantity, into })
        : i18n.t(h.pottedOn, { quantity });
    case "Moved": {
      const place = entry.locationName ?? h.anotherPlace;
      const instruction = inspectorInstructionParts(
        details?.inspectorInstruction,
      );
      return instruction
        ? i18n.t(h.movedToWithInstruction, { place, instruction })
        : i18n.t(h.movedTo, { place });
    }
    case "Lost": {
      const reason = lossReasons.find(
        (item) => item.reason === text("reason"),
      )?.label;
      const all = (entry.details as { all?: boolean } | null)?.all;
      const how =
        all === true ? h.lostAll : all === false ? h.lostSome : `${quantity}`;
      return reason
        ? i18n.t(h.lostWithReason, { how, reason })
        : i18n.t(h.lostBare, { how });
    }
    case "Treated": {
      const product = text("product") || h.aProduct;
      const instruction = inspectorInstructionParts(
        details?.inspectorInstruction,
      );
      return instruction
        ? i18n.t(h.treatedWithInstruction, { product, instruction })
        : i18n.t(h.treatedWith, { product });
    }
    case "StockCounted": {
      const countDetails = entry.details as {
        counted?: number;
        rough?: boolean;
      } | null;
      const counted = countDetails?.counted;
      const change = entry.quantity
        ? ` (${Number(entry.quantity) > 0 ? "+" : "−"}${quantity})`
        : "";
      if (counted === undefined) {
        return i18n.t(h.countedNoValue, { change });
      }
      if (countDetails?.rough) {
        return i18n.t(h.roughCount, {
          counted,
          change: change || h.asExpected,
        });
      }
      return i18n.t(h.countedExact, {
        counted,
        change: change || h.asExpected,
      });
    }
    case "Note":
      return i18n.t(h.note, { text: text("note") });
    case "Ready":
      return h.markedReady;
    case "Sold":
      if (isCreditReturn(entry.quantity, entry.details)) {
        return creditReturnWords(quantity, entry.details);
      }

      return text("sale") === "tray"
        ? i18n.t(h.soldFromTray, { quantity })
        : i18n.t(h.soldOnInvoice, { quantity });
    case "Examined": {
      const plantHealth = text("plantHealth");
      const findings = text("findings");
      if (plantHealth === "Suspected")
        return findings
          ? i18n.t(h.holdRecorded, { findings })
          : h.holdRecordedBare;
      if (plantHealth === "AphaReported")
        return findings
          ? i18n.t(h.reportedToApha, { findings })
          : h.reportedToAphaBare;
      if (plantHealth === "Released") {
        if (text("releaseKind") === "Mistake") {
          return findings
            ? i18n.t(h.holdEndedMistake, { findings })
            : h.holdEndedMistakeBare;
        }
        return findings
          ? i18n.t(h.holdReleased, { findings })
          : h.holdReleasedBare;
      }
      return details?.forPassport
        ? i18n.t(h.examinedPassport, {
            findings: findings || h.noPestsSeen,
          })
        : findings
          ? i18n.t(h.examinedWithFindings, { findings })
          : h.examinedBare;
    }
    default:
      return String(entry.type);
  }
}

/** Roughly how much a pot holds, in litres, from names such as "9cm", "2L" or "500ml". */
export function potVolume(name: string): number | null {
  const found = /([\d.]+)\s*(cm|ml|l|litres?|ltr)\b/iu.exec(name);

  if (!found) {
    return null;
  }

  const size = Number(found[1]);
  const unit = found[2].toLowerCase();

  // A 9cm pot holds about half a litre, and volume grows with the cube of width.
  return unit === "cm"
    ? (size / 9) ** 3 * 0.5
    : unit === "ml"
      ? size / 1000
      : size;
}

/** The pot size one up from the current one, or the first that isn't the current one. */
export function nextPotSize(
  sizes: { id: string; name: string }[],
  currentId: string | null | undefined,
): string {
  const current = sizes.find((size) => size.id === currentId);
  const currentVolume = current ? potVolume(current.name) : null;

  if (currentVolume !== null) {
    const bigger = sizes
      .map((size) => ({ id: size.id, volume: potVolume(size.name) }))
      .filter(
        (size): size is { id: string; volume: number } =>
          size.volume !== null && size.volume > currentVolume,
      )
      .sort((a, b) => a.volume - b.volume)[0];

    if (bigger) {
      return bigger.id;
    }
  }

  return sizes.find((size) => size.id !== currentId)?.id ?? sizes[0]?.id ?? "";
}

/** Half and all of what's there, for one press, saying which is which. */
export function quantityPresets(
  available: number,
): { label: string; value: number }[] {
  const half = Math.floor(available / 2);
  return [
    ...(half > 0 && half < available
      ? [
          {
            label: i18n.t(i18n.m.tray.presets.half, { count: half }),
            value: half,
          },
        ]
      : []),
    ...(available > 0
      ? [
          {
            label: i18n.t(i18n.m.tray.presets.all, { count: available }),
            value: available,
          },
        ]
      : []),
  ];
}
