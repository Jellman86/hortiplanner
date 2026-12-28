import { describe, expect, it } from "vitest";
import { scrollFor } from "./tabStrip";

const middle = { first: false, last: false };
const strip = { scrollLeft: 100, width: 300, max: 400 };

describe("keeping the open tab in view", () => {
  it("stays put when every tab fits, or the tab is already in view", () => {
    expect(
      scrollFor({ left: 50, right: 90, ...middle }, { ...strip, max: 0 }),
    ).toBe(0);
    expect(scrollFor({ left: 200, right: 260, ...middle }, strip)).toBe(100);
  });

  it("goes right to either end for the first and last tabs", () => {
    expect(
      scrollFor({ left: 0, right: 80, first: true, last: false }, strip),
    ).toBe(0);
    expect(
      scrollFor({ left: 620, right: 700, first: false, last: true }, strip),
    ).toBe(400);
  });

  it("shows a little of the next tab beside one that was cut off", () => {
    expect(scrollFor({ left: 90, right: 150, ...middle }, strip)).toBe(62);
    expect(scrollFor({ left: 350, right: 420, ...middle }, strip)).toBe(148);
  });
});
