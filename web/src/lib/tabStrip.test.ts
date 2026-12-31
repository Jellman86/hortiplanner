// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollFor, tabStrip } from "./tabStrip";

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
    expect(scrollFor({ left: 90, right: 150, ...middle }, strip)).toBe(42);
    expect(scrollFor({ left: 350, right: 420, ...middle }, strip)).toBe(168);
  });
});

describe("when the room for the tabs changes", () => {
  let resized: () => void = () => {};

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  function drawStrip(width: number) {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    document.body.innerHTML = `<div><nav>
      <button>One</button><button>Two</button>
      <button aria-current="page">Three</button><button>Four</button>
    </nav></div>`;
    const strip = document.querySelector("nav")!;
    const size = { width };
    Object.defineProperty(strip, "clientWidth", { get: () => size.width });
    Object.defineProperty(strip, "scrollWidth", { get: () => 700 });
    strip.querySelectorAll("button").forEach((button, index) => {
      Object.defineProperty(button, "offsetLeft", { get: () => index * 175 });
      Object.defineProperty(button, "offsetWidth", { get: () => 175 });
    });
    return { strip, size };
  }

  it("brings the open tab back into view on a narrower screen", () => {
    const { strip, size } = drawStrip(690);
    const action = tabStrip(strip);
    strip.scrollLeft = 0;
    size.width = 400;
    resized();
    // Three runs from 350 to 525, and stops 48px short of the edge.
    expect(strip.scrollLeft).toBe(173);
    action.destroy();
  });

  it("keeps the chosen filter in view in the same way", () => {
    const { strip } = drawStrip(400);
    const third = strip.querySelectorAll("button")[2];
    third.removeAttribute("aria-current");
    third.setAttribute("aria-pressed", "true");
    const action = tabStrip(strip);
    expect(strip.scrollLeft).toBe(173);
    action.destroy();
  });

  it("leaves the tabs where somebody scrolled them to when the width is the same", () => {
    const { strip } = drawStrip(400);
    const action = tabStrip(strip);
    strip.scrollLeft = 0;
    resized();
    expect(strip.scrollLeft).toBe(0);
    action.destroy();
  });
});
