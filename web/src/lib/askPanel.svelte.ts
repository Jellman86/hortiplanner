import type { AskAbout } from "./assistant.svelte";

const key = "hortiplanner.ask.panel";

function wasOpen() {
  try {
    return localStorage.getItem(key) === "open";
  } catch {
    return false;
  }
}

export const askPanel = $state({
  open: wasOpen(),
  about: null as AskAbout | null,
});

function setOpen(open: boolean) {
  askPanel.open = open;
  try {
    if (open) localStorage.setItem(key, "open");
    else localStorage.removeItem(key);
  } catch {
    // The panel still works when browser storage is unavailable.
  }
}

export function openAskPanel(about?: AskAbout) {
  askPanel.about = about ?? null;
  setOpen(true);
}

export function closeAskPanel() {
  askPanel.about = null;
  setOpen(false);
}

export function toggleAskPanel() {
  if (askPanel.open) closeAskPanel();
  else openAskPanel();
}

export function isAskShortcut(event: KeyboardEvent): boolean {
  return (
    !event.altKey &&
    !event.shiftKey &&
    event.ctrlKey !== event.metaKey &&
    event.key.toLowerCase() === "j"
  );
}
