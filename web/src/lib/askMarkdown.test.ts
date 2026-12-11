// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { readRecord, renderAnswer } from "./askMarkdown";

const plantId = "0193a6f0-0000-7000-8000-00000000c0a1";

/** The answer as the browser would build it, to look at what it holds. */
function shown(markdown: string): HTMLElement {
  const holder = document.createElement("div");
  holder.innerHTML = renderAnswer(markdown);
  return holder;
}

describe("renderAnswer", () => {
  it("shows headings, emphasis, nested lists, tables and inline code", () => {
    const answer = shown(
      "## Worth a look\n\nThe **key figure** is *small*.\n\n- One\n  - Inside\n- Two\n\n1. First\n2. Second\n\n| Tray | Days |\n| --- | --- |\n| C000012 | 21 |\n\nUse `compost`.",
    );

    expect(answer.querySelector("h2")?.textContent).toBe("Worth a look");
    expect(answer.querySelector("strong")?.textContent).toBe("key figure");
    expect(answer.querySelector("em")?.textContent).toBe("small");
    expect(answer.querySelector("ul ul li")?.textContent).toBe("Inside");
    expect(answer.querySelectorAll("ol li")).toHaveLength(2);
    expect(answer.querySelector(".ask-table table th")?.textContent).toBe(
      "Tray",
    );
    expect(answer.querySelector("code")?.textContent).toBe("compost");
  });

  it("shows raw HTML as text and never as markup", () => {
    const answer = shown(
      "Look <img src=x onerror=alert(1)> here\n\n<script>alert(1)</script>\n\n<b onclick=alert(1)>bold</b>",
    );

    expect(answer.querySelector("img, script, b, [onclick], [onerror]")).toBe(
      null,
    );
    expect(answer.textContent).toContain("<img src=x onerror=alert(1)>");
    expect(answer.textContent).toContain("<script>alert(1)</script>");
  });

  it("keeps only https links, opening outside Hortiplanner", () => {
    const answer = shown(
      "[one](javascript:alert(1)) [two](data:text/html,hi) [three](http://a.test) [four](https://www.rhs.org.uk/advice)",
    );
    const links = answer.querySelectorAll("a");

    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("https://www.rhs.org.uk/advice");
    expect(links[0].getAttribute("target")).toBe("_blank");
    expect(links[0].getAttribute("rel")).toBe("noopener noreferrer");
    expect(answer.textContent).toContain("one two three four");
  });

  it("turns links to records into buttons, once", () => {
    const answer = shown(
      `See [C000012](tray:C000012), [Lavender](plant:${plantId}) and [Bench 3](place:${plantId}), [seed](seed:${plantId}), [bad](plant:not-an-id).`,
    );
    const buttons = [...answer.querySelectorAll("button")];

    expect(buttons.map((button) => button.dataset.record)).toEqual([
      "tray:C000012",
      `plant:${plantId}`,
      `place:${plantId}`,
      `seed:${plantId}`,
    ]);
    expect(buttons[0].getAttribute("type")).toBe("button");
    expect(buttons[0].textContent).toBe("C000012");
    expect(answer.textContent).toContain("bad");
    expect(answer.querySelector("a")).toBe(null);
  });

  it("turns tray codes written plainly into buttons, but not inside code", () => {
    const answer = shown(
      "Check C000012 today, and **C000013** too. Not `C000014` or C0000150.",
    );
    const buttons = [...answer.querySelectorAll("button")];

    expect(buttons.map((button) => button.dataset.record)).toEqual([
      "tray:C000012",
      "tray:C000013",
    ]);
    expect(answer.querySelector("code button")).toBe(null);
    expect(answer.textContent).toContain(
      "Check C000012 today, and C000013 too.",
    );
  });

  it("never puts a button inside a link", () => {
    const answer = shown(
      "[C000012 on the RHS](https://www.rhs.org.uk/C000012)",
    );

    expect(answer.querySelector("a button")).toBe(null);
  });
});

describe("readRecord", () => {
  it("reads in-app links to trays, plants, places and seed", () => {
    expect(readRecord("tray:C000012")).toEqual({
      kind: "tray",
      key: "C000012",
    });
    expect(readRecord(`plant:${plantId}`)).toEqual({
      kind: "plant",
      key: plantId,
    });
    expect(readRecord(`place:${plantId}`)).toEqual({
      kind: "place",
      key: plantId,
    });
    expect(readRecord(`seed:${plantId}`)).toEqual({
      kind: "seed",
      key: plantId,
    });
  });

  it("refuses anything else", () => {
    expect(readRecord("tray:<script>")).toBe(null);
    expect(readRecord("plant:12")).toBe(null);
    expect(readRecord("https://example.com")).toBe(null);
    expect(readRecord("javascript:alert(1)")).toBe(null);
  });
});
