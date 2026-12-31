// @vitest-environment jsdom
import { expect, it } from "vitest";
import { focusGroup } from "./focusGroup";

it("gives a group the focus only while it holds it, so Safari never moves it from under a finger", () => {
  const group = document.createElement("div");
  const button = document.createElement("button");
  group.append(button);
  document.body.append(group);

  focusGroup(group);
  expect(document.activeElement).toBe(group);

  button.focus();
  expect(document.activeElement).toBe(button);
  expect(group.hasAttribute("tabindex")).toBe(false);

  focusGroup(null);
  expect(document.activeElement).toBe(button);
  group.remove();
});
