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
      return "Checking that the items add up…";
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

      if (state.reason === "AiNotSetUp") {
        return "AI invoice reading isn't set up. Add an OpenRouter key and model under Settings, AI assistant, or use standard reading.";
      }

      if (state.reason === "CantReadPhotos") {
        return "The chosen AI model can't read photos. Choose a vision model under Settings, AI assistant, or use standard reading.";
      }

      if (state.reason === "TooMany") {
        return "Too many AI requests this hour. Please wait a while or use standard reading.";
      }

      if (state.reason === "KeyRefused") {
        return "OpenRouter turned the API key away. Check your OpenRouter credit or limit, or use standard reading.";
      }

      if (state.reason === "ModelUnavailable") {
        return "The chosen AI model isn't available right now. Choose another under Settings, AI assistant, or use standard reading.";
      }

      if (state.reason === "AiTruncated") {
        return "This invoice was too long for the AI model to finish in one go. Please use standard reading or type the purchase in.";
      }

      if (state.reason === "AiUnavailable") {
        return "The AI service didn't answer in time. Please try again or use standard reading.";
      }

      return "That invoice couldn't be read, so please type the purchase in.";
    case "Cancelled":
      return "You stopped reading the invoice, so nothing was filled in.";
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
