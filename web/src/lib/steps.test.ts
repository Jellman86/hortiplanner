// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { focusHeading } from "./steps";

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function heading() {
  const main = document.createElement("main");
  main.innerHTML = "<h1>Treatment</h1>";
  return main;
}

afterEach(() => document.body.replaceChildren());

describe("focusHeading", () => {
  it("moves to the heading that's there", async () => {
    document.body.append(heading());
    await focusHeading();
    expect(document.activeElement?.textContent).toBe("Treatment");
  });

  it("waits for a screen that's still being fetched", async () => {
    const button = document.createElement("button");
    document.body.append(button);
    button.focus();
    await focusHeading();
    expect(document.activeElement).toBe(button);
    document.body.append(heading());
    await settle();
    expect(document.activeElement?.textContent).toBe("Treatment");
  });

  it("leaves someone alone who has started typing meanwhile", async () => {
    await focusHeading();
    const input = document.createElement("input");
    document.body.append(input);
    input.focus();
    document.body.append(heading());
    await settle();
    expect(document.activeElement).toBe(input);
  });
});
