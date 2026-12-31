// Whether the Ask Hortiplanner panel is open beside or over the page, remembered on this device.

import { isAutoFocused } from "./appUpdate.svelte";

const key = "hortiplanner.ask.panel";
let focusAtOpening: Element | null = null;

function wasOpen() {
  try {
    return localStorage.getItem(key) === "open";
  } catch {
    return false;
  }
}

export const askPanel = $state({
  open: wasOpen(),
  /** Whether the person has just opened it, so it takes the focus. Reopened with the app, it leaves the page alone. */
  justOpened: false,
});

function setOpen(open: boolean) {
  askPanel.open = open;
  askPanel.justOpened = open;
  focusAtOpening = open ? document.activeElement : null;
  try {
    if (open) localStorage.setItem(key, "open");
    else localStorage.removeItem(key);
  } catch {
    // The panel still works when browser storage is unavailable.
  }
}

/**
 * Whether the person has gone on to another box since opening the panel, which can take a moment to load. Taking the
 * focus from them then would send a scan meant for that box to Ask Hortiplanner.
 */
export function movedOnSinceOpening(): boolean {
  const now = document.activeElement;
  return (
    now !== null &&
    now !== focusAtOpening &&
    now.matches("input, textarea, select") &&
    !isAutoFocused(now)
  );
}

export const openAskPanel = () => setOpen(true);
export const closeAskPanel = () => setOpen(false);
export const toggleAskPanel = () => setOpen(!askPanel.open);

/** Ctrl+J, or Command+J on a Mac. */
export function isAskShortcut(event: KeyboardEvent): boolean {
  return (
    !event.altKey &&
    !event.shiftKey &&
    event.ctrlKey !== event.metaKey &&
    event.key.toLowerCase() === "j"
  );
}
