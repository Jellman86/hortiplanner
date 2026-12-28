import { formatList, i18n } from "./i18n";
import { isRecorded, type Outcome } from "./work";

const trays = (count: number) =>
  i18n.plural(i18n.m.work.healthCheck.traysCount, count);

const listed = (labels: string[]) => formatList(labels, i18n.locale);

/**
 * What happened when one action was recorded on several trays, in a sentence. Work waiting for a signal counts as
 * done, and says so. Trays that couldn't be done are named, and given back so they alone stay chosen: pressing
 * again then can't repeat the work on the trays that took it.
 */
export function manyTraysResult(
  done: (trays: string, count: number) => string,
  results: { id: string; labelCode: string; outcome: Outcome }[],
): { message: string; allDone: boolean; failed: string[] } {
  const m = i18n.m.work.manyTrays;
  const recorded = results.filter((result) =>
    isRecorded(result.outcome),
  ).length;
  const waiting = results.filter(
    (result) => result.outcome.kind === "queued",
  ).length;
  const failed = results.filter((result) => !isRecorded(result.outcome));

  const parts = [
    recorded > 0 ? `${done(trays(recorded), recorded)}.` : "",
    waiting === 0
      ? ""
      : waiting < recorded
        ? i18n.plural(m.resultWaitingPartial, waiting)
        : i18n.plural(m.resultWaitingAll, waiting),
    failed.length > 0
      ? i18n.plural(m.resultFailed, failed.length, {
          labels: listed(failed.map((result) => result.labelCode)),
        })
      : "",
  ].filter(Boolean);

  return {
    message: parts.join(" "),
    allDone: failed.length === 0,
    failed: failed.map((result) => result.id),
  };
}
