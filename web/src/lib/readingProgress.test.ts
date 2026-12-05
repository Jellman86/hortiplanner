import { describe, expect, it } from "vitest";
import {
  barPercent,
  stageAnnouncement,
  stageKey,
  stageSentence,
  uploadPercent,
} from "./readingProgress";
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
      "Checking that the items add up…",
    );
    expect(stageSentence({ stage: "Cancelled", percent: null })).toBe(
      "You stopped reading the invoice, so nothing was filled in.",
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
    expect(
      stageSentence({ stage: "Failed", percent: null, reason: "AiNotSetUp" }),
    ).toContain("AI invoice reading isn't set up");
    expect(
      stageSentence({
        stage: "Failed",
        percent: null,
        reason: "CantReadPhotos",
      }),
    ).toContain("can't read photos");
  });

  it("uses a forward-only progress scale across sending, reading pages and checking", () => {
    expect(barPercent({ stage: "Sending", percent: 0 })).toBe(0);
    expect(barPercent({ stage: "Sending", percent: 50 })).toBe(10);
    expect(barPercent({ stage: "Sending", percent: 100 })).toBe(20);
    expect(barPercent({ stage: "Reading", percent: null }, 20)).toBeNull();
    expect(
      barPercent(
        { stage: "ReadingPage", percent: null, page: 1, pages: 4 },
        20,
      ),
    ).toBe(28);
    expect(
      barPercent(
        { stage: "ReadingPage", percent: null, page: 2, pages: 4 },
        28,
      ),
    ).toBe(44);
    expect(
      barPercent(
        { stage: "ReadingPage", percent: null, page: 3, pages: 4 },
        44,
      ),
    ).toBe(61);
    expect(
      barPercent(
        { stage: "ReadingPage", percent: null, page: 4, pages: 4 },
        61,
      ),
    ).toBe(77);
    expect(barPercent({ stage: "Checking", percent: null }, 77)).toBe(90);
    expect(barPercent({ stage: "Done", percent: null }, 90)).toBe(100);

    // Never drops back once progress has moved past an earlier value.
    expect(barPercent({ stage: "Sending", percent: 40 }, 20)).toBe(20);
    expect(
      barPercent(
        { stage: "ReadingPage", percent: null, page: 1, pages: 4 },
        61,
      ),
    ).toBe(61);
    expect(barPercent({ stage: "Reading", percent: null }, 44)).toBe(44);
  });

  it("changes the announcement key only on stage or page changes, not upload percentages", () => {
    expect(stageKey({ stage: "Sending", percent: 10 })).toBe("Sending");
    expect(stageKey({ stage: "Sending", percent: 85 })).toBe("Sending");
    expect(stageAnnouncement({ stage: "Sending", percent: 85 })).toBe(
      "Sending the invoice…",
    );
    expect(
      stageKey({ stage: "ReadingPage", percent: null, page: 1, pages: 3 }),
    ).toBe("ReadingPage:1/3");
    expect(
      stageKey({ stage: "ReadingPage", percent: null, page: 2, pages: 3 }),
    ).toBe("ReadingPage:2/3");
    expect(stageAnnouncement({ stage: "Checking", percent: null })).toBe(
      "Checking that the items add up…",
    );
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
