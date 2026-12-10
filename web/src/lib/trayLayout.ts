// How a tray was laid out when it was filled: how many seed or module trays, and the cells in each module tray.
// Worded exactly as the server's TrayLayout.Describe.

export function trayLayoutText(
  trays: number | null | undefined,
  cellsPerTray: number | null | undefined,
): string | null {
  if (trays == null) return null;
  const whole = Math.floor(trays);
  const half = trays !== whole;
  const amount = whole === 0 ? "half a" : `${whole}${half ? "½" : ""}`;
  const kind = cellsPerTray == null ? "seed tray" : "module tray";
  const plural = trays > 1 ? "s" : "";
  const cells = cellsPerTray == null ? "" : ` of ${cellsPerTray} cells`;
  return `In ${amount} ${kind}${plural}${cells}`;
}
