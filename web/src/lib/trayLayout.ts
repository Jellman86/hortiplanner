// How a tray was laid out when it was filled: how many seed or module trays, and the cells in each module tray.
// Worded exactly as the server's TrayLayout.Describe.

export function trayLayoutText(
  trays: number | null | undefined,
  cellsPerTray: number | null | undefined,
): string | null {
  const layout = trayLayoutShort(trays, cellsPerTray);
  if (layout == null) return null;
  const cells = cellsPerTray == null ? "" : " cells";
  return `In ${layout.replace(/^Half/, "half")}${cells}`;
}

/** The same on a tray's own line in a list, where there's less room: "1½ module trays of 104", or "Half a seed tray". */
export function trayLayoutShort(
  trays: number | string | null | undefined,
  cellsPerTray: number | string | null | undefined,
): string | null {
  if (trays == null) return null;
  const count = Number(trays);
  const whole = Math.floor(count);
  const half = count !== whole;
  const amount = whole === 0 ? "Half a" : `${whole}${half ? "½" : ""}`;
  const kind = cellsPerTray == null ? "seed tray" : "module tray";
  const plural = count > 1 ? "s" : "";
  const cells = cellsPerTray == null ? "" : ` of ${cellsPerTray}`;
  return `${amount} ${kind}${plural}${cells}`;
}

/** Module tray sizes you can buy, smallest first. Any other size can be typed. */
export const commonCellSizes = [
  15, 24, 28, 40, 45, 54, 60, 77, 84, 104, 126, 150, 200,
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
