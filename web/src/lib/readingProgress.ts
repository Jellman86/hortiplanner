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
      if (state.reason === "TooLarge") {
        return "That file is bigger than 10 MB. Please choose a smaller one or type the purchase in.";
      }

      if (state.reason === "Unsupported") {
        return "That file isn't a PDF or a photo that can be read. Please choose a PDF, or a JPEG, PNG or WebP photo, or type the purchase in.";
      }

      if (state.reason === "OcrUnavailable") {
        return "Photos and scans can't be read just now. You can still use a digital PDF invoice, or type the purchase in.";
      }

      return "That invoice couldn't be read, so please type the purchase in.";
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
