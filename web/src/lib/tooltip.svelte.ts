import type { ActionReturn } from "svelte/action";

export const HOVER_DELAY_MS = 180;
export const TOOLTIP_ID = "hp-tooltip";

export type TooltipSource = "hover" | "focus" | "tap";

/** What a tip says, with the button's own name first when only its picture is showing. */
export interface TooltipContent {
  text: string;
  name?: string;
  /** Beside the button rather than above or below it, where its neighbours are. */
  side?: "right";
}

type TooltipInput = string | TooltipContent | null | undefined;

export interface TooltipRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface TooltipState {
  id: string;
  text: string;
  name: string;
  side: "right" | null;
  rect: TooltipRect | null;
  open: boolean;
  source: TooltipSource | null;
  trigger: HTMLElement | null;
}

export interface TooltipPositionInput {
  anchor: TooltipRect;
  tooltipWidth: number;
  tooltipHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  viewportOffsetTop?: number;
  viewportOffsetLeft?: number;
  gap?: number;
  padding?: number;
  safeTop?: number;
  safeBottom?: number;
  side?: "right" | null;
}

export interface TooltipPosition {
  top: number;
  left: number;
  placement: "top" | "bottom" | "right";
}

export const tooltipState = $state<TooltipState>({
  id: TOOLTIP_ID,
  text: "",
  name: "",
  side: null,
  rect: null,
  open: false,
  source: null,
  trigger: null,
});

let hoverTimer: ReturnType<typeof setTimeout> | undefined;
let hoverTarget: HTMLElement | null = null;
let openedAt = 0;
let openScrollX = 0;
let openScrollY = 0;

// A tap or click moves focus too, sometimes well after it, and can move it on to another button. Only focus that
// follows a key press asks for a tip, or it would cover what the person has just opened.
let lastPressWasPointer = false;

export function notePress(kind: "pointer" | "key"): void {
  lastPressWasPointer = kind === "pointer";
}

export function focusCameFromPointer(): boolean {
  return lastPressWasPointer;
}

function readContent(input: TooltipInput): TooltipContent {
  const content = typeof input === "string" ? { text: input } : input;
  return { ...content, text: (content?.text ?? "").trim() };
}

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function readWindowScroll(): { x: number; y: number } {
  if (typeof window === "undefined") {
    return { x: 0, y: 0 };
  }
  return { x: window.scrollX ?? 0, y: window.scrollY ?? 0 };
}

/** Computes viewport-clamped fixed coordinates, preferring above the trigger and flipping below when tight. */
export function computeTooltipPosition({
  anchor,
  tooltipWidth,
  tooltipHeight,
  viewportWidth,
  viewportHeight,
  viewportOffsetTop = 0,
  viewportOffsetLeft = 0,
  gap = 8,
  padding = 12,
  safeTop = 0,
  safeBottom = 0,
  side = null,
}: TooltipPositionInput): TooltipPosition {
  const minLeft = viewportOffsetLeft + padding;
  const maxLeft = Math.max(
    minLeft,
    viewportOffsetLeft + viewportWidth - tooltipWidth - padding,
  );
  const centeredLeft = anchor.left + anchor.width / 2 - tooltipWidth / 2;
  const left = Math.min(Math.max(centeredLeft, minLeft), maxLeft);

  const topEdge = viewportOffsetTop + Math.max(padding, safeTop);
  const bottomEdge =
    viewportOffsetTop + viewportHeight - Math.max(padding, safeBottom);

  const besideLeft = anchor.right + gap;
  if (side === "right" && besideLeft <= maxLeft) {
    const middle = anchor.top + anchor.height / 2 - tooltipHeight / 2;
    const lowest = Math.max(topEdge, bottomEdge - tooltipHeight);
    return {
      top: Math.round(Math.min(Math.max(middle, topEdge), lowest)),
      left: Math.round(besideLeft),
      placement: "right",
    };
  }

  const spaceAbove = anchor.top - topEdge;
  const spaceBelow = bottomEdge - anchor.bottom;
  const fitsAbove = spaceAbove >= tooltipHeight + gap;
  const fitsBelow = spaceBelow >= tooltipHeight + gap;

  let placement: "top" | "bottom";
  let rawTop: number;

  if (fitsAbove) {
    placement = "top";
    rawTop = anchor.top - gap - tooltipHeight;
  } else if (fitsBelow) {
    placement = "bottom";
    rawTop = anchor.bottom + gap;
  } else if (spaceBelow >= spaceAbove) {
    placement = "bottom";
    rawTop = anchor.bottom + gap;
  } else {
    placement = "top";
    rawTop = anchor.top - gap - tooltipHeight;
  }

  // If fixed chrome insets leave less room than the tooltip needs (e.g. with an on-screen keyboard),
  // fall back to clamping inside the visual viewport with standard edge padding.
  const fitsSafeBand = bottomEdge - topEdge >= tooltipHeight;
  const effectiveTop = fitsSafeBand ? topEdge : viewportOffsetTop + padding;
  const effectiveBottom = fitsSafeBand
    ? bottomEdge
    : viewportOffsetTop + viewportHeight - padding;

  const maxTop = Math.max(effectiveTop, effectiveBottom - tooltipHeight);
  const top = Math.min(Math.max(rawTop, effectiveTop), maxTop);

  return {
    top: Math.round(top),
    left: Math.round(left),
    placement,
  };
}

function attachDescribedBy(node: HTMLElement, id: string): void {
  const existing = (node.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter(Boolean);
  if (!existing.includes(id)) {
    existing.push(id);
    node.setAttribute("aria-describedby", existing.join(" "));
  }
}

function detachDescribedBy(node: HTMLElement, id: string): void {
  const remaining = (node.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((token) => token && token !== id);
  if (remaining.length > 0) {
    node.setAttribute("aria-describedby", remaining.join(" "));
  } else {
    node.removeAttribute("aria-describedby");
  }
}

function snapshotRect(node: HTMLElement): TooltipRect {
  const rect = node.getBoundingClientRect();
  return {
    top: rect.top,
    left: rect.left,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
  };
}

export function cancelPendingTooltip(onlyForNode?: HTMLElement): void {
  if (onlyForNode && hoverTarget && hoverTarget !== onlyForNode) {
    return;
  }
  if (hoverTimer !== undefined) {
    clearTimeout(hoverTimer);
    hoverTimer = undefined;
  }
  hoverTarget = null;
}

export function showTooltip(
  node: HTMLElement,
  input: string | TooltipContent,
  source: TooltipSource,
): void {
  const { text, name = "", side = null } = readContent(input);
  if (!text) {
    hideTooltip(node);
    return;
  }

  cancelPendingTooltip();

  if (tooltipState.trigger && tooltipState.trigger !== node) {
    detachDescribedBy(tooltipState.trigger, tooltipState.id);
  }

  openedAt = nowMs();
  const scroll = readWindowScroll();
  openScrollX = scroll.x;
  openScrollY = scroll.y;
  tooltipState.text = text;
  tooltipState.name = name;
  tooltipState.side = side;
  tooltipState.rect = snapshotRect(node);
  tooltipState.source = source;
  tooltipState.trigger = node;
  tooltipState.open = true;
  attachDescribedBy(node, tooltipState.id);
}

export function scheduleHoverTooltip(
  node: HTMLElement,
  input: string | TooltipContent,
): void {
  const content = readContent(input);
  if (!content.text) {
    return;
  }
  cancelPendingTooltip();
  hoverTarget = node;
  hoverTimer = setTimeout(() => {
    hoverTimer = undefined;
    hoverTarget = null;
    showTooltip(node, content, "hover");
  }, HOVER_DELAY_MS);
}

export function hideTooltip(onlyForNode?: HTMLElement): void {
  cancelPendingTooltip(onlyForNode);

  if (onlyForNode && tooltipState.trigger !== onlyForNode) {
    return;
  }

  if (tooltipState.trigger) {
    detachDescribedBy(tooltipState.trigger, tooltipState.id);
  }

  tooltipState.open = false;
  tooltipState.text = "";
  tooltipState.name = "";
  tooltipState.side = null;
  tooltipState.rect = null;
  tooltipState.source = null;
  tooltipState.trigger = null;
}

export function toggleTooltip(
  node: HTMLElement,
  rawText: string,
  fromKeyboard = false,
): boolean {
  const isAlreadyPinned =
    tooltipState.open &&
    tooltipState.trigger === node &&
    (tooltipState.source === "tap" ||
      (fromKeyboard && tooltipState.source === "focus"));

  if (isAlreadyPinned) {
    hideTooltip(node);
    return false;
  }

  showTooltip(node, rawText, "tap");
  return true;
}

export function isTooltipOpenFor(
  node: HTMLElement | null | undefined,
): boolean {
  return tooltipState.open && !!node && tooltipState.trigger === node;
}

export function dismissIfOutside(
  target: EventTarget | null,
  hostElement: HTMLElement | null,
): void {
  if (!tooltipState.open) {
    return;
  }
  const targetNode = target as Node | null;
  if (
    targetNode &&
    (tooltipState.trigger?.contains?.(targetNode) ||
      hostElement?.contains?.(targetNode))
  ) {
    return;
  }
  hideTooltip();
}

/** Dismisses tooltips on user scroll while ignoring stale pre-open scroll events and immediate tap focus-reveal adjustments. */
export function handleTooltipScroll(event?: Event): void {
  if (!tooltipState.open) {
    return;
  }

  const target = event?.target ?? null;
  const isDocumentScroll =
    target === null ||
    (typeof window !== "undefined" && target === window) ||
    (typeof document !== "undefined" &&
      (target === document || target === document.documentElement));

  if (isDocumentScroll) {
    const scroll = readWindowScroll();
    if (scroll.x === openScrollX && scroll.y === openScrollY) {
      return;
    }
  }

  if (
    tooltipState.source === "tap" &&
    nowMs() - openedAt < 120 &&
    tooltipState.trigger
  ) {
    const scroll = readWindowScroll();
    openScrollX = scroll.x;
    openScrollY = scroll.y;
    tooltipState.rect = snapshotRect(tooltipState.trigger);
    return;
  }

  hideTooltip();
}

export function tooltip(
  node: HTMLElement,
  initialContent?: TooltipInput,
): ActionReturn<TooltipInput> {
  let content = readContent(initialContent);

  function onPointerEnter(event: PointerEvent) {
    if (!content.text || event.pointerType === "touch") {
      return;
    }
    scheduleHoverTooltip(node, content);
  }

  function onPointerLeave() {
    cancelPendingTooltip(node);
    if (tooltipState.trigger === node && tooltipState.source === "hover") {
      hideTooltip(node);
    }
  }

  function onPointerDown() {
    notePress("pointer");
    cancelPendingTooltip(node);
    if (tooltipState.trigger === node && tooltipState.source !== "tap") {
      hideTooltip(node);
    }
  }

  function onFocusIn() {
    if (content.text && !focusCameFromPointer()) {
      showTooltip(node, content, "focus");
    }
  }

  function onFocusOut() {
    cancelPendingTooltip(node);
    if (tooltipState.trigger === node && tooltipState.source === "focus") {
      hideTooltip(node);
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && tooltipState.trigger === node) {
      hideTooltip(node);
    }
  }

  node.addEventListener("pointerenter", onPointerEnter);
  node.addEventListener("pointerleave", onPointerLeave);
  node.addEventListener("pointerdown", onPointerDown);
  node.addEventListener("focusin", onFocusIn);
  node.addEventListener("focusout", onFocusOut);
  node.addEventListener("keydown", onKeyDown);

  return {
    update(nextContent) {
      content = readContent(nextContent);
      if (tooltipState.trigger === node) {
        if (!content.text) {
          hideTooltip(node);
        } else {
          tooltipState.text = content.text;
          tooltipState.name = content.name ?? "";
          tooltipState.side = content.side ?? null;
          tooltipState.rect = snapshotRect(node);
        }
      }
    },
    destroy() {
      node.removeEventListener("pointerenter", onPointerEnter);
      node.removeEventListener("pointerleave", onPointerLeave);
      node.removeEventListener("pointerdown", onPointerDown);
      node.removeEventListener("focusin", onFocusIn);
      node.removeEventListener("focusout", onFocusOut);
      node.removeEventListener("keydown", onKeyDown);
      hideTooltip(node);
    },
  };
}
