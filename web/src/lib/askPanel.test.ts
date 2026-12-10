// @vitest-environment jsdom
import { expect, it } from "vitest";
import {
  askPanel,
  closeAskPanel,
  isAskShortcut,
  openAskPanel,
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
