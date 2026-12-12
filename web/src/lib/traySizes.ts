// Plants pricked out or potted on into more than one size of tray at once: each size has its own count and label.
import {
  cellsUsedLine,
  mostTrays,
  suggestedTrays,
  trayLayoutShort,
} from "./trayLayout";

export interface TraySize {
  /** Sent with the work, so sending it again after a lost connection makes nothing more. */
  eventId: string;
  quantity: number;
  /** Keep an unfinished typed count when another card is opened. */
  invalidEntry: string | null;
  trays: number;
  /** Whether the person has overridden the tray suggestion. */
  traysChosen: boolean;
  modules: boolean;
  /** The typed answer, or null when Another size is not selected. */
  customCellSize: string | null;
  /** Null for seed trays, or until a cell size is chosen. */
  cellsPerTray: number | null;
  /** The size these plants were moved from when this one was added, and how it was left, so removing this gives them back. */
  takenFrom?: { eventId: string; quantity: number; left: number };
}

/** A tray just made, with its label and what went into it. */
export interface MadeTray {
  eventId: string;
  labelCode: string;
  words: string;
}

/** As many sizes as one piece of work takes, matching the server. */
export const mostTraySizes = 6;

export function newTraySize(details: Partial<TraySize> = {}): TraySize {
  return {
    eventId: crypto.randomUUID(),
    quantity: 1,
    invalidEntry: null,
    trays: 1,
    traysChosen: false,
    modules: false,
    customCellSize: null,
    cellsPerTray: null,
    ...details,
  };
}

export function plantsIn(sizes: readonly TraySize[]): number {
  return sizes.reduce((total, size) => total + size.quantity, 0);
}

/** What still needs an answer before these trays can be recorded, or null. */
export function missingFromSize(size: TraySize): string | null {
  if (size.invalidEntry != null)
    return "Enter a whole number of plants within the available range.";
  if (size.modules && size.cellsPerTray == null)
    return "Choose how many cells each tray has.";
  if (size.quantity < 1) return "Say how many plants go into these trays.";
  return null;
}

/** "1 module tray of 104", with a warning when the plants won't fit. */
export function traySizeWords(size: TraySize): {
  trays: string;
  warning: string | null;
} {
  const missing = missingFromSize(size);
  const used = size.modules
    ? cellsUsedLine(size.quantity, size.trays, size.cellsPerTray)
    : null;
  return {
    trays:
      size.modules && size.cellsPerTray == null
        ? "Module trays"
        : (trayLayoutShort(size.trays, size.cellsPerTray) ?? ""),
    warning: missing ?? (used && !used.fits ? used.text : null),
  };
}

/**
 * The sizes with one more to fill in. It starts with the plants that have no tray yet. When the size being filled in
 * was taking all of them, and more than its full trays hold, those full trays keep theirs and the rest move on.
 */
export function withAnotherSize(
  sizes: readonly TraySize[],
  filling: number,
  available: number | null,
): TraySize[] {
  const another = (quantity: number, takenFrom?: TraySize["takenFrom"]) =>
    newTraySize({ modules: true, quantity, takenFrom });
  if (available == null) return [...sizes, another(0)];
  const unplaced = available - plantsIn(sizes);
  if (unplaced > 0) return [...sizes, another(unplaced)];

  const current = sizes[filling];
  const cells = current?.cellsPerTray;
  if (!current || !cells) return [...sizes, another(0)];
  const trays = current.traysChosen
    ? current.trays
    : Math.min(mostTrays, Math.floor(current.quantity / cells));
  const holds = Math.floor(trays * cells);
  if (holds < 1 || holds >= current.quantity) return [...sizes, another(0)];
  return [
    ...sizes.map((size, index) =>
      index === filling ? { ...size, quantity: holds, trays } : size,
    ),
    another(current.quantity - holds, {
      eventId: current.eventId,
      quantity: current.quantity - holds,
      left: holds,
    }),
  ];
}

/** The sizes without one of them. Plants that adding it moved from another size go back there, unless that has changed. */
export function withoutSize(
  sizes: readonly TraySize[],
  index: number,
): TraySize[] {
  // Undo only an unchanged split. Some of these plants may now be in a third size.
  const removed = sizes[index];
  const from = removed?.takenFrom;
  const remaining = sizes.filter((_, at) => at !== index);
  if (
    !from ||
    removed.quantity !== from.quantity ||
    removed.invalidEntry != null
  )
    return remaining;
  return remaining.map((size) => {
    if (
      size.eventId !== from.eventId ||
      size.quantity !== from.left ||
      size.invalidEntry != null
    )
      return size;
    const quantity = size.quantity + from.quantity;
    return {
      ...size,
      quantity,
      trays: size.traysChosen
        ? size.trays
        : suggestedTrays(quantity, size.modules ? size.cellsPerTray : null),
    };
  });
}
