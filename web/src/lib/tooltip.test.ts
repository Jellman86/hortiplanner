import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  computeTooltipPosition,
  dismissIfOutside,
  handleTooltipScroll,
  hideTooltip,
  HOVER_DELAY_MS,
  isTooltipOpenFor,
  notePress,
  showTooltip,
  toggleTooltip,
  tooltip,
  TOOLTIP_ID,
  tooltipState,
} from "./tooltip.svelte";

type Listener = (event: unknown) => void;

function makeMockElement(
  rect: Partial<DOMRect> = {},
  initialDescribedBy?: string,
) {
  const listeners = new Map<string, Set<Listener>>();
  const attrs = new Map<string, string>();
  if (initialDescribedBy) {
    attrs.set("aria-describedby", initialDescribedBy);
  }

  const fullRect = {
    top: 200,
    left: 150,
    right: 250,
    bottom: 240,
    width: 100,
    height: 40,
    ...rect,
  };

  const el = {
    addEventListener(type: string, fn: Listener) {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(fn);
    },
    removeEventListener(type: string, fn: Listener) {
      listeners.get(type)?.delete(fn);
    },
    dispatch(type: string, event: Record<string, unknown> = {}) {
      for (const fn of listeners.get(type) ?? []) {
        fn(event);
      }
    },
    getAttribute(name: string) {
      return attrs.get(name) ?? null;
    },
    setAttribute(name: string, value: string) {
      attrs.set(name, value);
    },
    removeAttribute(name: string) {
      attrs.delete(name);
    },
    getBoundingClientRect() {
      return fullRect;
    },
    contains(target: unknown) {
      return target === el;
    },
  };

  return el as unknown as HTMLElement & {
    dispatch: (type: string, event?: Record<string, unknown>) => void;
  };
}

describe("computeTooltipPosition", () => {
  it("places the tooltip above the anchor when there is room", () => {
    const pos = computeTooltipPosition({
      anchor: {
        top: 220,
        left: 400,
        right: 520,
        bottom: 260,
        width: 120,
        height: 40,
      },
      tooltipWidth: 240,
      tooltipHeight: 80,
      viewportWidth: 1280,
      viewportHeight: 900,
    });

    expect(pos.placement).toBe("top");
    expect(pos.top).toBe(220 - 8 - 80);
    expect(pos.left).toBe(460 - 120);
  });

  it("flips below the anchor when near the top of the viewport", () => {
    const pos = computeTooltipPosition({
      anchor: {
        top: 8,
        left: 200,
        right: 280,
        bottom: 44,
        width: 80,
        height: 36,
      },
      tooltipWidth: 220,
      tooltipHeight: 72,
      viewportWidth: 1280,
      viewportHeight: 900,
    });

    expect(pos.placement).toBe("bottom");
    expect(pos.top).toBe(44 + 8);
  });

  it("clamps horizontally within a narrow 390px iPhone viewport", () => {
    const nearLeft = computeTooltipPosition({
      anchor: {
        top: 200,
        left: 4,
        right: 34,
        bottom: 230,
        width: 30,
        height: 30,
      },
      tooltipWidth: 280,
      tooltipHeight: 76,
      viewportWidth: 390,
      viewportHeight: 844,
    });
    expect(nearLeft.left).toBe(12);

    const nearRight = computeTooltipPosition({
      anchor: {
        top: 200,
        left: 348,
        right: 378,
        bottom: 230,
        width: 30,
        height: 30,
      },
      tooltipWidth: 280,
      tooltipHeight: 76,
      viewportWidth: 390,
      viewportHeight: 844,
    });
    expect(nearRight.left).toBe(390 - 280 - 12);
    expect(nearRight.left + 280).toBeLessThanOrEqual(390 - 12);
  });

  it("clamps vertically inside a short viewport", () => {
    const pos = computeTooltipPosition({
      anchor: {
        top: 40,
        left: 100,
        right: 140,
        bottom: 70,
        width: 40,
        height: 30,
      },
      tooltipWidth: 200,
      tooltipHeight: 90,
      viewportWidth: 390,
      viewportHeight: 150,
    });

    expect(pos.top).toBeGreaterThanOrEqual(12);
    expect(pos.top + 90).toBeLessThanOrEqual(150 - 12);
  });

  it("flips below when above would overlap the fixed top bar", () => {
    const pos = computeTooltipPosition({
      anchor: {
        top: 84,
        left: 140,
        right: 220,
        bottom: 120,
        width: 80,
        height: 36,
      },
      tooltipWidth: 220,
      tooltipHeight: 68,
      viewportWidth: 1280,
      viewportHeight: 900,
      safeTop: 64,
    });

    expect(pos.placement).toBe("bottom");
    expect(pos.top).toBe(128);
  });

  it("sits beside a button in the closed sidebar, and goes above or below where there's no room", () => {
    const anchor = {
      top: 200,
      left: 12,
      right: 56,
      bottom: 240,
      width: 44,
      height: 40,
    };
    const size = {
      anchor,
      tooltipWidth: 280,
      tooltipHeight: 80,
      viewportHeight: 900,
      side: "right" as const,
    };

    const beside = computeTooltipPosition({ ...size, viewportWidth: 1280 });
    expect(beside).toEqual({ left: 64, top: 180, placement: "right" });

    const narrow = computeTooltipPosition({ ...size, viewportWidth: 320 });
    expect(narrow.placement).toBe("top");
  });

  it("clamps topbar trigger tooltips below the fixed top bar", () => {
    const pos = computeTooltipPosition({
      anchor: {
        top: 8,
        left: 900,
        right: 980,
        bottom: 44,
        width: 80,
        height: 36,
      },
      tooltipWidth: 220,
      tooltipHeight: 64,
      viewportWidth: 1280,
      viewportHeight: 900,
      safeTop: 64,
    });

    expect(pos.placement).toBe("bottom");
    expect(pos.top).toBe(64);
  });

  it("avoids mobile bottom nav and respects visualViewport offset and keyboard height", () => {
    const nearBottom = computeTooltipPosition({
      anchor: {
        top: 720,
        left: 120,
        right: 200,
        bottom: 756,
        width: 80,
        height: 36,
      },
      tooltipWidth: 240,
      tooltipHeight: 72,
      viewportWidth: 390,
      viewportHeight: 844,
      safeTop: 64,
      safeBottom: 76,
    });

    expect(nearBottom.placement).toBe("top");
    expect(nearBottom.top + 72).toBeLessThanOrEqual(844 - 76);

    const withKeyboard = computeTooltipPosition({
      anchor: {
        top: 360,
        left: 100,
        right: 200,
        bottom: 396,
        width: 100,
        height: 36,
      },
      tooltipWidth: 240,
      tooltipHeight: 72,
      viewportWidth: 390,
      viewportHeight: 420,
      viewportOffsetTop: 32,
      safeTop: 64,
      safeBottom: 76,
    });

    expect(withKeyboard.top).toBeGreaterThanOrEqual(32 + 64);
    expect(withKeyboard.top + 72).toBeLessThanOrEqual(32 + 420 - 76);
  });
});

describe("tooltip state and action", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    hideTooltip();
    notePress("key");
  });

  afterEach(() => {
    hideTooltip();
    vi.useRealTimers();
  });

  it("opens on pointer hover after the delay and preserves pre-existing aria-describedby", () => {
    const el = makeMockElement({}, "existing-hint");
    const action = tooltip(el, "Plain explanation.");

    el.dispatch("pointerenter", { pointerType: "mouse" });
    expect(tooltipState.open).toBe(false);

    vi.advanceTimersByTime(HOVER_DELAY_MS - 1);
    expect(tooltipState.open).toBe(false);

    vi.advanceTimersByTime(1);
    expect(tooltipState.open).toBe(true);
    expect(tooltipState.source).toBe("hover");
    expect(tooltipState.text).toBe("Plain explanation.");
    expect(el.getAttribute("aria-describedby")).toBe(
      `existing-hint ${TOOLTIP_ID}`,
    );

    el.dispatch("pointerleave");
    expect(tooltipState.open).toBe(false);
    expect(el.getAttribute("aria-describedby")).toBe("existing-hint");

    action.destroy?.();
  });

  it("cancels pending hover when pointer leaves early and ignores touch pointerenter", () => {
    const el = makeMockElement();
    const action = tooltip(el, "Plain explanation.");

    el.dispatch("pointerenter", { pointerType: "mouse" });
    vi.advanceTimersByTime(90);
    el.dispatch("pointerleave");
    vi.advanceTimersByTime(200);
    expect(tooltipState.open).toBe(false);

    el.dispatch("pointerenter", { pointerType: "touch" });
    vi.advanceTimersByTime(300);
    expect(tooltipState.open).toBe(false);

    action.destroy?.();
  });

  it("opens immediately on keyboard focus and dismisses on Escape or focusout", () => {
    const el = makeMockElement();
    const action = tooltip(el, "Keyboard help text.");

    el.dispatch("focusin");
    expect(tooltipState.open).toBe(true);
    expect(tooltipState.source).toBe("focus");
    expect(el.getAttribute("aria-describedby")).toBe(TOOLTIP_ID);

    el.dispatch("keydown", { key: "Escape" });
    expect(tooltipState.open).toBe(false);
    expect(el.getAttribute("aria-describedby")).toBeNull();

    el.dispatch("focusin");
    expect(tooltipState.open).toBe(true);
    el.dispatch("focusout");
    expect(tooltipState.open).toBe(false);

    action.destroy?.();
  });

  it("suppresses focus flash after pointerdown and hides on empty update or destroy", () => {
    const el = makeMockElement();
    const action = tooltip(el, "Initial text.");

    el.dispatch("pointerenter", { pointerType: "mouse" });
    vi.advanceTimersByTime(HOVER_DELAY_MS);
    expect(tooltipState.open).toBe(true);

    el.dispatch("pointerdown");
    expect(tooltipState.open).toBe(false);

    el.dispatch("focusin");
    expect(tooltipState.open).toBe(false);

    vi.advanceTimersByTime(500);
    el.dispatch("focusin");
    expect(tooltipState.open).toBe(false);

    notePress("key");
    el.dispatch("focusin");
    expect(tooltipState.open).toBe(true);

    action.update?.("Updated text.");
    expect(tooltipState.text).toBe("Updated text.");

    action.update?.("");
    expect(tooltipState.open).toBe(false);

    action.update?.("Back again.");
    el.dispatch("focusin");
    expect(tooltipState.open).toBe(true);
    action.destroy?.();
    expect(tooltipState.open).toBe(false);
    expect(el.getAttribute("aria-describedby")).toBeNull();
  });

  it("stays shut when a tap moves focus late, or on to another button, until a key is pressed", () => {
    const tapped = makeMockElement();
    const next = makeMockElement();
    const actions = [
      tooltip(tapped, "About the button that was tapped."),
      tooltip(next, "About the button focus moved to."),
    ];

    // On Android the focus can follow the tap by several moments.
    tapped.dispatch("pointerdown", { pointerType: "touch" });
    vi.advanceTimersByTime(300);
    tapped.dispatch("focusin");
    expect(tooltipState.open).toBe(false);

    // Cancel gives focus back to the button that opened the form.
    next.dispatch("focusin");
    expect(tooltipState.open).toBe(false);

    notePress("key");
    next.dispatch("focusin");
    expect(tooltipState.open).toBe(true);
    actions.forEach((action) => action.destroy?.());
  });

  it("gives a picture-only button's name first, and forgets it when the tip closes", () => {
    const el = makeMockElement();
    const action = tooltip(el, {
      text: "Check the seed packets.",
      name: "Seed store",
      side: "right",
    });

    el.dispatch("focusin");
    expect(tooltipState.name).toBe("Seed store");
    expect(tooltipState.side).toBe("right");

    action.update?.("Check the seed packets.");
    expect(tooltipState.name).toBe("");
    expect(tooltipState.side).toBeNull();

    hideTooltip();
    expect(tooltipState.name).toBe("");
    action.destroy?.();
  });

  it("toggles tap tooltips open and closed, switches between triggers, and dismisses outside clicks", () => {
    const first = makeMockElement();
    const second = makeMockElement();
    const host = makeMockElement();

    expect(toggleTooltip(first, "First explanation.")).toBe(true);
    expect(isTooltipOpenFor(first)).toBe(true);
    expect(first.getAttribute("aria-describedby")).toBe(TOOLTIP_ID);

    // Clicking inside the trigger or host does not dismiss via outside handler.
    dismissIfOutside(first, host);
    expect(tooltipState.open).toBe(true);
    dismissIfOutside(host, host);
    expect(tooltipState.open).toBe(true);

    // Second tap on same trigger closes it.
    expect(toggleTooltip(first, "First explanation.")).toBe(false);
    expect(isTooltipOpenFor(first)).toBe(false);
    expect(first.getAttribute("aria-describedby")).toBeNull();

    // Upgrading an open hover tooltip to tap pins it open.
    showTooltip(first, "First explanation.", "hover");
    expect(toggleTooltip(first, "First explanation.")).toBe(true);
    expect(tooltipState.source).toBe("tap");

    // Switching to another trigger detaches aria-describedby from the first.
    expect(toggleTooltip(second, "Second explanation.")).toBe(true);
    expect(first.getAttribute("aria-describedby")).toBeNull();
    expect(second.getAttribute("aria-describedby")).toBe(TOOLTIP_ID);

    // Outside click dismisses.
    const outside = makeMockElement();
    dismissIfOutside(outside, host);
    expect(tooltipState.open).toBe(false);
    expect(second.getAttribute("aria-describedby")).toBeNull();
  });

  it("ignores stale pre-open scroll events and immediate tap focus-reveal adjustments, then dismisses on user scroll", () => {
    const mockWindow = { scrollX: 0, scrollY: 120 };
    vi.stubGlobal("window", mockWindow);

    try {
      const btn = makeMockElement({ top: 80, bottom: 112 });
      toggleTooltip(btn, "Tap explanation.");
      expect(tooltipState.open).toBe(true);

      // Zero-delta scroll event queued before open does not close it.
      handleTooltipScroll();
      expect(tooltipState.open).toBe(true);

      // Immediate focus-reveal scroll (< 120ms) keeps tap tooltip open and refreshes rect.
      mockWindow.scrollY = 92;
      handleTooltipScroll();
      expect(tooltipState.open).toBe(true);

      // Real scroll later dismisses immediately.
      vi.advanceTimersByTime(150);
      mockWindow.scrollY = 240;
      handleTooltipScroll();
      expect(tooltipState.open).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
