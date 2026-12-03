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
  switch (state.stage) {
    case "Sending":
      return state.percent === null
        ? "Sending the invoice…"
        : `Sending the invoice… ${state.percent}%`;
    case "Reading":
      return "Reading the invoice…";
    case "ReadingPage":
      return state.page && state.pages
        ? `Reading page ${state.page} of ${state.pages}…`
        : "Reading the invoice…";
    case "Checking":
      return "Checking the items add up to the invoice's totals…";
    case "Done":
      return "The invoice has been read.";
    case "Failed":
      return "That PDF couldn't be read. Photos and scans can't be read yet, so please type the purchase in.";
    case "Cancelled":
      return "Reading the invoice was stopped, so nothing was filled in.";
  }
}

/** The bar's value: the upload's percent while sending, a page's share while reading pages, and none otherwise. */
export function barPercent(state: ReadingState): number | null {
  if (state.stage === "Sending") {
    return state.percent;
  }

  if (state.stage === "ReadingPage" && state.page && state.pages) {
    return Math.round(((state.page - 1) / state.pages) * 100);
  }

  return state.percent;
}
