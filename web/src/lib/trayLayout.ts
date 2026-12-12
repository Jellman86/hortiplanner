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
  const cells = cellsPerTray == null ? "" : " cells";
  return `In ${layout.replace(/^Half/, "half")}${cells}`;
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
  const amount = whole === 0 ? "Half a" : `${whole}${half ? "½" : ""}`;
  const kind = cellsPerTray == null ? "seed tray" : "module tray";
  const plural = count > 1 ? "s" : "";
  const cells = cellsPerTray == null ? "" : ` of ${cellsPerTray}`;
  const trayWords = `${amount} ${kind}${plural}${cells}`;
  if (cellsPerTray == null || cellsUsed == null) return trayWords;
  const used = Number(cellsUsed);
  return `${used.toLocaleString("en-GB")} ${used === 1 ? "cell" : "cells"} used in ${trayWords.replace(/^Half/, "half")}`;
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
  const capacity = Math.floor(trays * cellsPerTray);
  const whole = Math.floor(trays);
  const inTrays =
    whole === 0
      ? "half a tray"
      : `${whole}${trays !== whole ? "½" : ""} ${trays > 1 ? "trays" : "tray"}`;
  const cells = plants === 1 ? "cell" : "cells";
  const capacityText = capacity.toLocaleString("en-GB");
  const plantsText = plants.toLocaleString("en-GB");
  if (plants <= capacity) {
    return {
      text: `${plantsText} ${cells} used out of ${capacityText} in ${inTrays}.`,
      fits: true,
    };
  }
  return {
    text: `${plantsText} plants won't fit in ${inTrays} of ${cellsPerTray.toLocaleString("en-GB")} cells. Add trays, or check the count.`,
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
