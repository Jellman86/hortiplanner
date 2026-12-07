// Sends a supplier's PDF or photographed invoice to be read, reporting how much has been sent and, as the server reads
// it, each stage it reaches. The server answers a line of JSON at a time, such as {"stage":"Reading"}, and ends with
// the draft.

import type { Schemas } from "./types";
import { uploadPercent, type ReadingState } from "./readingProgress";

export type ReadResult =
  | { kind: "read"; draft: Schemas["InvoiceDraft"] }
  | { kind: "failed"; reason?: string | null }
  | { kind: "cancelled" };

interface StreamedLine {
  stage: string;
  page?: number | null;
  pages?: number | null;
  draft?: Schemas["InvoiceDraft"] | null;
  reason?: string | null;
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
      // A single page, such as a photo, reads as the whole invoice rather than "page 1 of 1".
      return line.page && line.pages && line.pages > 1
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

const directUploadTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/**
 * Converts browser-decodable non-JPEG/PNG/WebP photos (such as iPhone HEIC/HEIF, GIF, BMP or TIFF) to a JPEG so
 * uploads succeed without rejecting phone photos. PDFs and already-supported formats pass straight through.
 */
export async function prepareReceiptFile(file: File): Promise<File> {
  if (
    directUploadTypes.has(file.type) ||
    file.name.toLowerCase().endsWith(".pdf")
  ) {
    return file;
  }

  if (
    typeof createImageBitmap !== "function" ||
    typeof document === "undefined"
  ) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    try {
      const maxEdge = 3200;
      const scale = Math.min(
        1,
        maxEdge / Math.max(bitmap.width, bitmap.height, 1),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        return file;
      }
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9),
      );
      if (!blob) {
        return file;
      }
      const baseName = file.name.replace(/\.[^.]+$/, "") || "receipt";
      return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    } finally {
      bitmap.close();
    }
  } catch {
    return file;
  }
}

function streamReadRequest(
  url: string,
  body: Blob | null,
  onProgress: (state: ReadingState) => void,
  signal: AbortSignal,
): Promise<ReadResult> {
  return new Promise((resolve) => {
    const request = new XMLHttpRequest();
    let seen = 0;
    let buffer = "";
    let uploaded = body === null;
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
        } else if (line.stage === "Failed") {
          result = { kind: "failed", reason: line.reason ?? null };
        }
      }
    };

    const stop = () => request.abort();
    signal.addEventListener("abort", stop, { once: true });

    request.open("POST", url);
    request.setRequestHeader("Accept", "application/x-ndjson");
    if (body !== null) {
      request.upload.onprogress = (event) => {
        if (uploaded) {
          return;
        }

        onProgress({
          stage: "Sending",
          percent: event.lengthComputable
            ? uploadPercent(event.loaded, event.total)
            : null,
        });
      };
      // Once everything's sent, the server is reading it, even before it says so.
      request.upload.onload = () => {
        uploaded = true;
        onProgress({ stage: "Reading", percent: null });
      };
    }
    request.onprogress = () => {
      try {
        take();
      } catch {
        // A partial line is read when the rest arrives.
      }
    };
    request.onload = () => {
      signal.removeEventListener("abort", stop);

      if (request.status === 413) {
        resolve({ kind: "failed", reason: "TooLarge" });
        return;
      }

      if (request.status === 400) {
        resolve({ kind: "failed", reason: "Unsupported" });
        return;
      }

      if (request.status === 409) {
        try {
          const parsed = JSON.parse(request.responseText) as {
            reason?: string;
          };
          resolve({ kind: "failed", reason: parsed.reason ?? null });
        } catch {
          resolve({ kind: "failed" });
        }
        return;
      }

      if (request.status === 503) {
        resolve({ kind: "failed", reason: "OcrUnavailable" });
        return;
      }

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

    onProgress(
      body === null
        ? { stage: "Reading", percent: null }
        : { stage: "Sending", percent: 0 },
    );
    request.send(body);
  });
}

export type ReadEngine = "local" | "ai";

export function readInvoice(
  file: Blob,
  onProgress: (state: ReadingState) => void,
  signal: AbortSignal,
  engine: ReadEngine = "local",
): Promise<ReadResult> {
  const url =
    engine === "ai"
      ? "/api/purchases/read-invoice?engine=ai"
      : "/api/purchases/read-invoice";
  return streamReadRequest(url, file, onProgress, signal);
}

export function readSavedReceipt(
  receiptId: string,
  onProgress: (state: ReadingState) => void,
  signal: AbortSignal,
  engine: ReadEngine = "local",
): Promise<ReadResult> {
  const base = `/api/purchases/receipts/${encodeURIComponent(receiptId)}/read`;
  const url = engine === "ai" ? `${base}?engine=ai` : base;
  return streamReadRequest(url, null, onProgress, signal);
}
