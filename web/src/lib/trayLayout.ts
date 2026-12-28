import { formatNumber, i18n } from "./i18n";

// How a tray was laid out when it was filled: how many seed or module trays, and the cells in each module tray.
// Worded exactly as the server's TrayLayout.Describe.

export function trayLayoutText(
  trays: number | null | undefined,
  cellsPerTray: number | null | undefined,
  cellsUsed?: number | string | null,
): string | null {
  const layout = trayLayoutShort(trays, cellsPerTray, cellsUsed);
  if (layout == null) return null;
  if (cellsPerTray != null && cellsUsed != null) return layout;
  const m = i18n.m.tray.layout;
  const lower = trayLayoutShortLower(trays, cellsPerTray) ?? layout;
  return cellsPerTray == null
    ? i18n.t(m.inLayout, { layout: lower })
    : i18n.t(m.inLayoutCells, { layout: lower });
}

/** Lowercase "in …" layout phrase for embedding inside a sentence. */
export function trayLayoutInLower(
  trays: number | null | undefined,
  cellsPerTray: number | null | undefined,
): string | null {
  const lower = trayLayoutShortLower(trays, cellsPerTray);
  if (lower == null) return null;
  const m = i18n.m.tray.layout;
  return cellsPerTray == null
    ? i18n.t(m.inLayoutLower, { layout: lower })
    : i18n.t(m.inLayoutCellsLower, { layout: lower });
}

/** Lowercase layout words without "in", e.g. "half a seed tray" or "2 module trays of 104". */
export function trayLayoutShortLower(
  trays: number | string | null | undefined,
  cellsPerTray: number | string | null | undefined,
): string | null {
  if (trays == null || Number(trays) >= 1) {
    return trayLayoutShort(trays, cellsPerTray);
  }
  const m = i18n.m.tray.layout;
  return cellsPerTray == null
    ? m.halfSeedTrayLower
    : i18n.t(m.halfModuleTrayLower, { cells: cellsPerTray });
}

/**
 * The same on a tray's own line in a list, where there's less room: "210 cells used in 2½ module trays of 104",
 * "1½ module trays of 104" when the count isn't known, or "Half a seed tray".
 */
export function trayLayoutShort(
  trays: number | string | null | undefined,
  cellsPerTray: number | string | null | undefined,
  cellsUsed?: number | string | null,
): string | null {
  if (trays == null) return null;
  const count = Number(trays);
  const whole = Math.floor(count);
  const half = count !== whole;
  const m = i18n.m.tray.layout;

  let trayWords: string;
  let trayWordsLower: string;
  if (whole === 0) {
    if (cellsPerTray == null) {
      trayWords = m.halfSeedTray;
      trayWordsLower = m.halfSeedTrayLower;
    } else {
      trayWords = i18n.t(m.halfModuleTray, { cells: cellsPerTray });
      trayWordsLower = i18n.t(m.halfModuleTrayLower, { cells: cellsPerTray });
    }
  } else {
    const amount = `${whole}${half ? "½" : ""}`;
    trayWords =
      cellsPerTray == null
        ? i18n.plural(m.seedTrays, count, { amount })
        : i18n.plural(m.moduleTrays, count, {
            amount,
            cells: cellsPerTray,
          });
    trayWordsLower = trayWords;
  }

  if (cellsPerTray == null || cellsUsed == null) return trayWords;
  const used = Number(cellsUsed);
  return i18n.plural(m.cellsUsedIn, used, { trays: trayWordsLower });
}

/**
 * While module trays are being chosen: how many of their cells the plants fill, such as "210 cells used out of 260 in
 * 2½ trays.", or how many trays it would take when they don't fit. Null for seed trays or without a count.
 */
export function cellsUsedLine(
  plants: number | null | undefined,
  trays: number,
  cellsPerTray: number | null | undefined,
): { text: string; fits: boolean } | null {
  if (!plants || plants < 1 || !cellsPerTray) return null;
  const m = i18n.m.tray.layout;
  const capacity = Math.floor(trays * cellsPerTray);
  const whole = Math.floor(trays);
  const half = trays !== whole;
  const inTrays =
    whole === 0
      ? m.halfATray
      : i18n.plural(m.traysCount, trays, {
          amount: `${whole}${half ? "½" : ""}`,
        });
  const capacityText = formatNumber(capacity, i18n.locale);
  const plantsText = formatNumber(plants, i18n.locale);
  if (plants <= capacity) {
    return {
      text: i18n.plural(m.cellsUsedOutOf, plants, {
        count: plantsText,
        capacity: capacityText,
        trays: inTrays,
      }),
      fits: true,
    };
  }
  return {
    text: i18n.t(m.plantsWontFit, {
      plants: plantsText,
      trays: inTrays,
      cells: formatNumber(cellsPerTray, i18n.locale),
    }),
    fits: false,
  };
}

/** Module tray sizes you can buy, smallest first. Any other size can be typed. */
export const commonCellSizes = [
  15, 24, 28, 30, 40, 45, 54, 60, 77, 84, 104, 126, 150, 200,
] as const;

export const fewestCells = 2;
export const mostCells = 1000;
export const mostTrays = 99;

const cellSizeKey = "hortiplanner.cellsPerTray";

/** The cells in the last module tray chosen on this device, or null. */
export function lastCellSize(): number | null {
  try {
    const value = Number(localStorage.getItem(cellSizeKey));
    return Number.isInteger(value) && value >= fewestCells && value <= mostCells
      ? value
      : null;
  } catch {
    return null;
  }
}

export function rememberCellSize(value: number) {
  try {
    localStorage.setItem(cellSizeKey, String(value));
  } catch {
    // Remembering is only a convenience.
  }
}

/** What Another size shows for a size that has no button of its own. */
export function typedCellSize(cellsPerTray: number | null): string | null {
  return cellsPerTray != null &&
    !(commonCellSizes as readonly number[]).includes(cellsPerTray)
    ? String(cellsPerTray)
    : null;
}

/** How many module trays the plants fill, rounded up to the next half. Seed trays, or no count yet, start at one. */
export function suggestedTrays(
  plants: number | null,
  cellsPerTray: number | null,
): number {
  if (!plants || !cellsPerTray) return 1;
  return Math.min(
    mostTrays,
    Math.max(0.5, Math.ceil((plants / cellsPerTray) * 2) / 2),
  );
}

/** What a start or transfer request carries: a layout only for plants going into a tray. */
export function layoutForRequest(
  kind: string,
  trays: number,
  cellsPerTray: number | null,
): { trays?: number; cellsPerTray?: number } {
  if (kind !== "Tray") return {};
  return cellsPerTray == null ? { trays } : { trays, cellsPerTray };
}
