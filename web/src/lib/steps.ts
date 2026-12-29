import { tick } from "svelte";

type Kept = Record<string, unknown> | null;

/**
 * A step inside a screen, such as an action on a tray or a step of New batch, kept in the browser's
 * history so the phone's Back button undoes the step rather than leaving the screen.
 */
export function pushStep(name: string, value: unknown) {
  history.pushState({ ...((history.state as Kept) ?? {}), [name]: value }, "");
}

export function pushSteps(updates: Record<string, unknown>) {
  history.pushState({ ...((history.state as Kept) ?? {}), ...updates }, "");
}

export function replaceSteps(updates: Record<string, unknown>) {
  history.replaceState({ ...((history.state as Kept) ?? {}), ...updates }, "");
}

export function stepOf<T>(name: string): T | null {
  return (((history.state as Kept) ?? {})[name] ?? null) as T | null;
}

/** Calls back when Back or Forward moves between steps; returns how to stop listening. */
export function onStepChange(handler: () => void): () => void {
  window.addEventListener("popstate", handler);
  return () => window.removeEventListener("popstate", handler);
}

function focusHeadingNow(): boolean {
  const heading = document.querySelector<HTMLElement>("main h1");
  if (!heading) return false;
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
  return true;
}

let stopWaiting: (() => void) | null = null;

/**
 * Moves focus to the new screen's heading, so keyboard and screen-reader users start there. A screen opened for the
 * first time is still being fetched, so its heading is waited for, unless the person or the screen puts focus
 * somewhere else first.
 */
export async function focusHeading() {
  stopWaiting?.();
  await tick();
  if (focusHeadingNow()) return;

  const from = document.activeElement;
  const observer = new MutationObserver(() => {
    const now = document.activeElement;
    if ((now !== from && now !== document.body) || focusHeadingNow()) stop();
  });
  const giveUp = setTimeout(() => stop(), 15_000);
  function stop() {
    observer.disconnect();
    clearTimeout(giveUp);
    stopWaiting = null;
  }
  stopWaiting = stop;
  observer.observe(document.body, { childList: true, subtree: true });
}
