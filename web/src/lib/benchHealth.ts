import type { Schemas } from "./types";
import type { TrayToCheck } from "./healthCheck";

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

type PlantHealthRequest = Schemas["PlantHealthRequest"];

/** A tray on the check list, with what was found on it and why it couldn't be saved, if it couldn't. */
export type BenchCheck = TrayToCheck & {
  placeName: string;
  outcome: BenchChoice;
  findings: string;
  problem: string;
};

/** The trays marked with a problem that don't yet say what it was. */
export const unexplained = (checks: BenchCheck[]) =>
  checks.filter((check) => check.outcome !== "Clear" && !check.findings.trim());

/**
 * Records each tray's examination in turn. A tray keeps its examination's identity until its answer or note changes,
 * so a retry after a lost reply never records it twice. A tray that couldn't be saved says why, and stays to retry.
 */
export async function saveBenchChecks(
  checks: BenchCheck[],
  pending: Record<string, PlantHealthRequest>,
  post: (
    id: string,
    body: PlantHealthRequest,
  ) => Promise<{ ok: boolean; status: number }>,
): Promise<{ done: string[]; trays: number; minor: number; held: number }> {
  const result = { done: [] as string[], trays: 0, minor: 0, held: 0 };

  for (const check of checks) {
    // A tray with no concerns hides its note box, so a note left from an earlier choice isn't kept.
    const findings =
      check.outcome === "Clear" ? null : check.findings.trim() || null;
    let request = pending[check.id];

    if (request?.outcome !== check.outcome || request?.findings !== findings) {
      request = {
        eventId: crypto.randomUUID(),
        outcome: check.outcome,
        findings,
      };
      pending[check.id] = request;
    }

    try {
      const response = await post(check.id, request);

      if (response.ok) {
        check.problem = "";
        result.done.push(check.id);
        result.trays += 1;
        if (check.outcome === "MinorProblem") result.minor += 1;
        if (check.outcome === "Suspected") result.held += 1;
      } else {
        check.problem =
          response.status === 404
            ? "This tray couldn’t be found. It may have been emptied or moved since the list opened."
            : "This tray’s examination couldn’t be saved. Please check the note and try again.";
      }
    } catch {
      check.problem =
        "There’s no connection, so this tray hasn’t been saved yet.";
    }
  }

  return result;
}
