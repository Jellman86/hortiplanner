// Plants pricked out or potted on into more than one size of tray at once: each size has its own count and label.
import { cellsUsedLine, trayLayoutShort } from "./trayLayout";

export interface TraySize {
  /** Sent with the work, so sending it again after a lost connection makes nothing more. */
  eventId: string;
  quantity: number;
  trays: number;
  /** Whether the person has overridden the tray suggestion. */
  traysChosen: boolean;
  modules: boolean;
  /** The typed answer, or null when Another size is not selected. */
  customCellSize: string | null;
  /** Null for seed trays, or until a cell size is chosen. */
  cellsPerTray: number | null;
}

/** As many sizes as one piece of work takes, matching the server. */
export const mostTraySizes = 6;

export function newTraySize(details: Partial<TraySize> = {}): TraySize {
  return {
    eventId: crypto.randomUUID(),
    quantity: 1,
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
  const another = (quantity: number) =>
    newTraySize({ modules: true, quantity });
  if (available == null) return [...sizes, another(0)];
  const unplaced = available - plantsIn(sizes);
  if (unplaced > 0) return [...sizes, another(unplaced)];

  const current = sizes[filling];
  const cells = current?.cellsPerTray;
  if (!current || !cells) return [...sizes, another(0)];
  const trays = current.traysChosen
    ? current.trays
    : Math.floor(current.quantity / cells);
  const holds = Math.floor(trays * cells);
  if (holds < 1 || holds >= current.quantity) return [...sizes, another(0)];
  return [
    ...sizes.map((size, index) =>
      index === filling
        ? { ...size, quantity: holds, trays, traysChosen: true }
        : size,
    ),
    another(current.quantity - holds),
  ];
}
