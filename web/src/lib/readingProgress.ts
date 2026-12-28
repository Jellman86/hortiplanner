import { i18n } from "./i18n";

// The steps of reading a supplier's invoice, and the sentence shown for each while the person waits.

/** Where reading an invoice has got to. */
export type ReadingStage =
  | "Sending"
  | "Reading"
  | "ReadingPage"
  | "Checking"
  | "Done"
  | "Failed"
  | "Cancelled";

export interface ReadingState {
  stage: ReadingStage;
  /** How far through the stage, from 0 to 100, or null when it can't be told. */
  percent: number | null;
  page?: number | null;
  pages?: number | null;
  reason?: string | null;
}

/** A whole number from 0 to 100, or null when the size isn't known. */
export function uploadPercent(loaded: number, total: number): number | null {
  if (!Number.isFinite(total) || total <= 0) {
    return null;
  }

  return Math.min(100, Math.max(0, Math.round((loaded / total) * 100)));
}

/** The sentence for a stage, such as "Sending the invoice… 40%". */
export function stageSentence(state: ReadingState): string {
  const m = i18n.m.nav.readingProgress;
  switch (state.stage) {
    case "Sending":
      return state.percent === null
        ? m.sending
        : i18n.t(m.sendingPercent, { percent: state.percent });
    case "Reading":
      return m.reading;
    case "ReadingPage":
      return state.page && state.pages
        ? i18n.t(m.readingPage, { page: state.page, pages: state.pages })
        : m.reading;
    case "Checking":
      return m.checking;
    case "Done":
      return m.done;
    case "Failed": {
      const reasons = m.failed as Record<string, string>;
      return (state.reason && reasons[state.reason]) || m.failed.generic;
    }
    case "Cancelled":
      return m.cancelled;
  }
}

/** A key that changes only when the stage or page changes, not on each upload percentage. */
export function stageKey(state: ReadingState): string {
  if (state.stage === "ReadingPage" && state.page && state.pages) {
    return `ReadingPage:${state.page}/${state.pages}`;
  }

  return state.stage;
}

/** What a screen reader announces when entering a stage, without repeating upload percentages. */
export function stageAnnouncement(state: ReadingState): string {
  return state.stage === "Sending"
    ? stageSentence({ stage: "Sending", percent: null })
    : stageSentence(state);
}

/**
 * The bar's value on a forward-only scale: sending fills 0 to 20%, a single-page read is indeterminate,
 * each page p of n fills 20 + round(((p - 0.5) / n) * 65), and checking is 90%. Never drops back once
 * progress has moved ahead.
 */
export function barPercent(
  state: ReadingState,
  previous: number | null = null,
): number | null {
  let value: number | null;

  switch (state.stage) {
    case "Sending":
      value =
        state.percent === null
          ? null
          : Math.min(20, Math.max(0, Math.round((state.percent / 100) * 20)));
      break;
    case "Reading":
      return previous !== null && previous > 20 ? previous : null;
    case "ReadingPage":
      value =
        state.page && state.pages
          ? 20 + Math.round(((state.page - 0.5) / state.pages) * 65)
          : null;
      break;
    case "Checking":
      value = 90;
      break;
    case "Done":
      value = 100;
      break;
    default:
      value = state.percent;
      break;
  }

  if (value === null) {
    return null;
  }

  return previous === null ? value : Math.max(previous, value);
}
