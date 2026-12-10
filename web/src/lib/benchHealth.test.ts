import { describe, expect, it } from "vitest";
import { benchCheckResult } from "./benchHealth";

describe("benchCheckResult", () => {
  it("says how many trays were checked when all were clear", () => {
    expect(benchCheckResult({ trays: 12, minor: 0, held: 0 }, 0)).toBe(
      "The plant health check is saved for 12 trays.",
    );
  });

  it("counts minor problems and holds separately", () => {
    expect(benchCheckResult({ trays: 5, minor: 2, held: 1 }, 0)).toBe(
      "The plant health check is saved for 5 trays. 2 minor problems were noted. 1 tray is now on a plant health hold, so report it to APHA on 0300 1000 313.",
    );
  });

  it("says what is still to save", () => {
    expect(benchCheckResult({ trays: 1, minor: 1, held: 0 }, 2)).toBe(
      "The plant health check is saved for 1 tray. A minor problem was noted. 2 trays couldn’t be saved and are still listed, so try again when you have a signal.",
    );
    expect(benchCheckResult({ trays: 0, minor: 0, held: 0 }, 1)).toBe(
      "1 tray couldn’t be saved and is still listed, so try again when you have a signal.",
    );
  });
});
