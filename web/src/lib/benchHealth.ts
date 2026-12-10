import type { Schemas } from "./types";

/** What a bench check can record on each tray. Releasing a hold stays on the tray's own page. */
export type BenchChoice = Extract<
  Schemas["PlantHealthOutcome"],
  "Clear" | "MinorProblem" | "Suspected"
>;

const trays = (count: number) => `${count} tray${count === 1 ? "" : "s"}`;

/** What a bench check saved, in a sentence or two, and what is still to save. */
export function benchCheckResult(
  saved: { trays: number; minor: number; held: number },
  left: number,
): string {
  const parts = [
    saved.trays > 0
      ? `The plant health check is saved for ${trays(saved.trays)}.`
      : "",
    saved.minor > 0
      ? `${saved.minor === 1 ? "A minor problem was" : `${saved.minor} minor problems were`} noted.`
      : "",
    saved.held > 0
      ? `${saved.held === 1 ? "1 tray is" : `${saved.held} trays are`} now on a plant health hold, so report ${saved.held === 1 ? "it" : "them"} to APHA on 0300 1000 313.`
      : "",
    left > 0
      ? `${left === 1 ? "1 tray couldn’t be saved and is" : `${left} trays couldn’t be saved and are`} still listed, so try again when you have a signal.`
      : "",
  ].filter(Boolean);
  return parts.join(" ");
}
