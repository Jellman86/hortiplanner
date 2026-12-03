import { describe, expect, it } from "vitest";
import { barPercent, stageSentence, uploadPercent } from "./readingProgress";
import { completeLines, stateOf } from "./upload";

describe("reading progress", () => {
  it("works out the upload's percent, or none when the size isn't known", () => {
    expect(uploadPercent(100_000, 250_000)).toBe(40);
    expect(uploadPercent(300, 200)).toBe(100);
    expect(uploadPercent(10, 0)).toBeNull();
    expect(uploadPercent(10, Number.NaN)).toBeNull();
  });

  it("says what's happening at each stage", () => {
    expect(stageSentence({ stage: "Sending", percent: 40 })).toBe(
      "Sending the invoice… 40%",
    );
    expect(stageSentence({ stage: "Sending", percent: null })).toBe(
      "Sending the invoice…",
    );
    expect(stageSentence({ stage: "Reading", percent: null })).toBe(
      "Reading the invoice…",
    );
    expect(
      stageSentence({ stage: "ReadingPage", percent: null, page: 1, pages: 2 }),
    ).toBe("Reading page 1 of 2…");
    expect(stageSentence({ stage: "Checking", percent: null })).toBe(
      "Checking the items add up to the invoice's totals…",
    );
    expect(stageSentence({ stage: "Cancelled", percent: null })).toBe(
      "Reading the invoice was stopped, so nothing was filled in.",
    );
    expect(stageSentence({ stage: "Failed", percent: null })).toBe(
      "That invoice couldn't be read, so please type the purchase in.",
    );
    expect(
      stageSentence({
        stage: "Failed",
        percent: null,
        reason: "OcrUnavailable",
      }),
    ).toBe(
      "Photos and scans can't be read just now. You can still use a digital PDF invoice, or type the purchase in.",
    );
    expect(
      stageSentence({ stage: "Failed", percent: null, reason: "Unsupported" }),
    ).toBe(
      "That file isn't a PDF or a photo that can be read. Please choose a PDF, or a JPEG, PNG or WebP photo, or type the purchase in.",
    );
    expect(
      stageSentence({ stage: "Failed", percent: null, reason: "TooLarge" }),
    ).toBe(
      "That file is bigger than 10 MB. Please choose a smaller one or type the purchase in.",
    );
  });

  it("fills the bar while sending and page by page, and moves it otherwise", () => {
    expect(barPercent({ stage: "Sending", percent: 40 })).toBe(40);
    expect(
      barPercent({ stage: "ReadingPage", percent: null, page: 2, pages: 4 }),
    ).toBe(25);
    expect(barPercent({ stage: "Reading", percent: null })).toBeNull();
  });

  it("reads the streamed lines as they arrive, keeping a part line for later", () => {
    const first = completeLines('{"stage":"Reading"}\n{"stage":"Che');
    expect(first.lines.map(stateOf)).toEqual([
      { stage: "Reading", percent: null },
    ]);
    expect(first.rest).toBe('{"stage":"Che');

    const second = completeLines(
      first.rest + 'cking"}\n{"stage":"Reading","page":1,"pages":2}\n',
    );
    expect(second.lines.map(stateOf)).toEqual([
      { stage: "Checking", percent: null },
      { stage: "ReadingPage", percent: null, page: 1, pages: 2 },
    ]);
    expect(stateOf({ stage: "Reading", page: 1, pages: 1 })).toEqual({
      stage: "Reading",
      percent: null,
    });
    expect(stateOf({ stage: "Done", draft: null })).toBeNull();
  });
});
