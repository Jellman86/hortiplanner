// @vitest-environment jsdom
import { expect, it } from "vitest";
import { noteAutoFocusedScanBox } from "./appUpdate.svelte";
import {
  askPanel,
  closeAskPanel,
  isAskShortcut,
  movedOnSinceOpening,
  openAskPanel,
  toggleAskPanel,
} from "./askPanel.svelte";

it("recognises unmodified Ctrl or Command J", () => {
  const shortcut = (modifiers: KeyboardEventInit) =>
    isAskShortcut(new KeyboardEvent("keydown", { key: "j", ...modifiers }));

  expect(shortcut({ ctrlKey: true })).toBe(true);
  expect(shortcut({ metaKey: true })).toBe(true);
  expect(shortcut({ ctrlKey: true, shiftKey: true })).toBe(false);
  expect(shortcut({ metaKey: true, altKey: true })).toBe(false);
  expect(shortcut({})).toBe(false);
});

it("remembers whether the panel is open", () => {
  openAskPanel();
  expect(askPanel.open).toBe(true);
  expect(localStorage.getItem("hortiplanner.ask.panel")).toBe("open");
  closeAskPanel();
  expect(askPanel.open).toBe(false);
  expect(localStorage.getItem("hortiplanner.ask.panel")).toBeNull();
});

it("takes the focus only when someone opens it", () => {
  closeAskPanel();
  expect(askPanel.justOpened).toBe(false);
  toggleAskPanel();
  expect(askPanel).toMatchObject({ open: true, justOpened: true });
  toggleAskPanel();
  expect(askPanel).toMatchObject({ open: false, justOpened: false });
});

it("knows when someone has gone on to another box since opening it", () => {
  document.body.innerHTML = `<button>Ask</button><input id="scan" /><input id="search" />`;
  const [ask, scan, search] = [
    ...document.querySelectorAll<HTMLElement>("button, input"),
  ];

  // Opened with the keyboard from the scan box, and still there.
  scan.focus();
  openAskPanel();
  expect(movedOnSinceOpening()).toBe(false);
  search.focus();
  expect(movedOnSinceOpening()).toBe(true);

  // Opened with its button. Record work putting the cursor in the scan box isn't the person going there.
  ask.focus();
  openAskPanel();
  expect(movedOnSinceOpening()).toBe(false);
  noteAutoFocusedScanBox(scan as HTMLInputElement);
  scan.focus();
  expect(movedOnSinceOpening()).toBe(false);
  noteAutoFocusedScanBox(null);
  expect(movedOnSinceOpening()).toBe(true);
});
