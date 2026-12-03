// Sends a supplier's PDF invoice to be read, reporting how much has been sent and, as the server reads it, each stage
// it reaches. The server answers a line of JSON at a time, such as {"stage":"Reading"}, and ends with the draft.

import type { Schemas } from "./types";
import { uploadPercent, type ReadingState } from "./readingProgress";

export type ReadResult =
  | { kind: "read"; draft: Schemas["InvoiceDraft"] }
  | { kind: "failed" }
  | { kind: "cancelled" };

interface StreamedLine {
  stage: string;
  page?: number | null;
  pages?: number | null;
  draft?: Schemas["InvoiceDraft"] | null;
}

/** The complete lines in what's arrived so far, and what's left over for the next time. */
export function completeLines(text: string): {
  lines: StreamedLine[];
  rest: string;
} {
  const parts = text.split("\n");
  const rest = parts.pop() ?? "";
  const lines = parts
    .filter((part) => part.trim() !== "")
    .map((part) => JSON.parse(part) as StreamedLine);

  return { lines, rest };
}

/** The progress shown for a streamed line, or null for the final one. */
export function stateOf(line: StreamedLine): ReadingState | null {
  switch (line.stage) {
    case "Reading":
      return line.page && line.pages
        ? {
            stage: "ReadingPage",
            percent: null,
            page: line.page,
            pages: line.pages,
          }
        : { stage: "Reading", percent: null };
    case "Checking":
      return { stage: "Checking", percent: null };
    default:
      return null;
  }
}

export function readInvoice(
  file: Blob,
  onProgress: (state: ReadingState) => void,
  signal: AbortSignal,
): Promise<ReadResult> {
  return new Promise((resolve) => {
    const request = new XMLHttpRequest();
    let seen = 0;
    let buffer = "";
    let result: ReadResult = { kind: "failed" };

    const take = () => {
      const fresh = request.responseText.slice(seen);
      seen = request.responseText.length;
      const { lines, rest } = completeLines(buffer + fresh);
      buffer = rest;

      for (const line of lines) {
        const state = stateOf(line);

        if (state) {
          onProgress(state);
        } else if (line.stage === "Done" && line.draft) {
          result = { kind: "read", draft: line.draft };
        }
      }
    };

    const stop = () => request.abort();
    signal.addEventListener("abort", stop, { once: true });

    request.open("POST", "/api/purchases/read-invoice");
    request.setRequestHeader("Accept", "application/x-ndjson");
    request.upload.onprogress = (event) =>
      onProgress({
        stage: "Sending",
        percent: event.lengthComputable
          ? uploadPercent(event.loaded, event.total)
          : null,
      });
    // Once everything's sent, the server is reading it, even before it says so.
    request.upload.onload = () =>
      onProgress({ stage: "Reading", percent: null });
    request.onprogress = () => {
      try {
        take();
      } catch {
        // A partial line is read when the rest arrives.
      }
    };
    request.onload = () => {
      signal.removeEventListener("abort", stop);

      if (request.status < 200 || request.status >= 300) {
        resolve({ kind: "failed" });
        return;
      }

      try {
        buffer += "\n";
        take();
      } catch {
        result = { kind: "failed" };
      }

      resolve(result);
    };
    request.onerror = () => {
      signal.removeEventListener("abort", stop);
      resolve({ kind: "failed" });
    };
    request.onabort = () => resolve({ kind: "cancelled" });

    onProgress({ stage: "Sending", percent: 0 });
    request.send(file);
  });
}
