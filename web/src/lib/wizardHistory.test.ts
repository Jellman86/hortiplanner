// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onStepChange } from "./steps";
import { createWizardHistory } from "./wizardHistory";

/**
 * Full browser history simulator that supports pushState, replaceState, back, forward and go(delta)
 * without losing forward entries on back/go(-n), matching real browsers.
 */
function createFullHistoryMock() {
  let entries: unknown[] = [{ view: "list" }];
  let cursor = 0;

  Object.defineProperty(window.history, "state", {
    configurable: true,
    get: () => entries[cursor],
  });

  vi.spyOn(window.history, "pushState").mockImplementation((state) => {
    entries = [...entries.slice(0, cursor + 1), state];
    cursor = entries.length - 1;
  });

  vi.spyOn(window.history, "replaceState").mockImplementation((state) => {
    entries[cursor] = state;
  });

  function move(delta: number) {
    const next = cursor + delta;
    if (next < 0 || next >= entries.length) return;
    cursor = next;
    window.dispatchEvent(
      new PopStateEvent("popstate", { state: entries[cursor] }),
    );
  }

  vi.spyOn(window.history, "back").mockImplementation(() => move(-1));
  vi.spyOn(window.history, "forward").mockImplementation(() => move(1));
  vi.spyOn(window.history, "go").mockImplementation((delta = 0) => move(delta));

  return {
    get cursor() {
      return cursor;
    },
    get length() {
      return entries.length;
    },
    get entries() {
      return entries;
    },
    back: () => move(-1),
    forward: () => move(1),
  };
}

describe("createWizardHistory", () => {
  let browser: ReturnType<typeof createFullHistoryMock>;

  beforeEach(() => {
    browser = createFullHistoryMock();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reproduces and fixes: step 3 -> chip 1 -> Forward x2 -> in-page Back -> phone Back never gets stuck", () => {
    let step: 1 | 2 | 3;
    let open = true;
    const wizard = createWizardHistory<1 | 2 | 3>({
      stepKey: "testStep",
      trailKey: "testTrail",
      initialStep: 1,
      extra: () => ({ testOpen: true }),
    });

    const stop = onStepChange(() => {
      const state = window.history.state as { testOpen?: boolean } | null;
      if (!state?.testOpen) {
        open = false;
        return;
      }
      open = true;
      step = wizard.readStep(1);
    });

    wizard.start(1, true);
    wizard.push(2);
    wizard.push(3);
    step = 3;

    // Tap chip 1
    wizard.jumpTo(1, step);
    expect(step).toBe(1);
    expect(open).toBe(true);

    // Browser Forward twice -> step 2 -> step 3
    browser.forward();
    expect(step).toBe(2);
    browser.forward();
    expect(step).toBe(3);

    // In-page Back -> step 2
    wizard.back(2);
    expect(step).toBe(2);

    // Phone Back -> step 1
    browser.back();
    expect(step).toBe(1);

    // Phone Back -> exits wizard back to list!
    browser.back();
    expect(open).toBe(false);
    expect(browser.cursor).toBe(0);

    stop();
  });

  it("handles Skip to step 3 -> in-page Back (step 2) -> Forward -> chip 1 -> phone Back cleanly", () => {
    let step: 1 | 2 | 3;
    let open = true;
    const wizard = createWizardHistory<1 | 2 | 3>({
      stepKey: "skipStep",
      trailKey: "skipTrail",
      initialStep: 1,
      extra: () => ({ skipOpen: true }),
    });

    const stop = onStepChange(() => {
      const state = window.history.state as { skipOpen?: boolean } | null;
      if (!state?.skipOpen) {
        open = false;
        return;
      }
      open = true;
      step = wizard.readStep(1);
    });

    wizard.start(1, true);
    // Skip straight from 1 to 3
    wizard.push(3);

    // In-page Back wants 2 (replaces entry 2 with [1, 2])
    const mode = wizard.back(2);
    expect(mode).toBe("replaced");
    step = 2;
    expect(step).toBe(2);

    // Phone Back lands on 1
    browser.back();
    expect(step).toBe(1);
    expect(open).toBe(true);

    // Browser Forward returns to 2
    browser.forward();
    expect(step).toBe(2);

    // In-page Back from 2 now uses history.back() -> lands on 1
    expect(wizard.back(1)).toBe("history");
    expect(step).toBe(1);

    // Phone Back exits cleanly
    browser.back();
    expect(open).toBe(false);

    stop();
  });

  it("survives 300 random forward, back, chip-jump, and in-page back actions without trapping or desyncing", () => {
    let step = 1;
    let open = true;
    const wizard = createWizardHistory<number>({
      stepKey: "rndStep",
      trailKey: "rndTrail",
      initialStep: 1,
      extra: () => ({ rndOpen: true }),
    });

    const stop = onStepChange(() => {
      const state = window.history.state as { rndOpen?: boolean } | null;
      if (!state?.rndOpen) {
        open = false;
        return;
      }
      open = true;
      step = wizard.readStep(1);
    });

    wizard.start(1, true);

    // Deterministic PRNG for reproducible fuzzing.
    let seed = 0x5eed1234;
    const nextInt = (max: number) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed % max;
    };

    for (let i = 0; i < 300; i++) {
      if (!open) {
        // Re-open wizard at step 1 or restored draft step 3.
        const initial = i % 7 === 0 ? 3 : 1;
        open = true;
        step = initial;
        wizard.start(initial, true);
        continue;
      }

      const action = nextInt(5);
      if (action === 0 && step < 6) {
        // Next step (or skip 2)
        const next = Math.min(6, step + (nextInt(3) === 0 ? 2 : 1));
        wizard.push(next);
        step = next;
      } else if (action === 1 && step > 1) {
        // Chip jump to any earlier step
        const target = 1 + nextInt(step - 1);
        const res = wizard.jumpTo(target, step);
        if (res === "replaced" || res === "pushed") {
          step = target;
        }
      } else if (action === 2 && step > 1) {
        // In-page Back to step - 1
        const prev = step - 1;
        const res = wizard.back(prev);
        if (res === "replaced") {
          step = prev;
        }
      } else if (action === 3) {
        // Browser Back
        browser.back();
      } else {
        // Browser Forward
        browser.forward();
      }

      if (open) {
        // Invariant: displayed step ALWAYS matches history.state!
        expect(step).toBe(wizard.readStep(1));
        const trail = wizard.readTrail(1);
        expect(trail[trail.length - 1]).toBe(step);
      }
    }

    // Invariant: from ANY reachable state, repeated phone Back exits the wizard cleanly in bounded steps.
    let safety = 0;
    while (open && safety < 25) {
      browser.back();
      safety += 1;
    }
    expect(open).toBe(false);
    expect(browser.cursor).toBe(0);

    stop();
  });
});
