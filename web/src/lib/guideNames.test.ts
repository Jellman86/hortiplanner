import { describe, expect, it } from "vitest";
import { en } from "./i18n/locales/en";

const guides = import.meta.glob<string>("../../../docs/{usage,setup}/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** Every English message, filled-in values and all: the guides are in English, so that's what they're held to. */
const messages = (part: unknown): string[] =>
  typeof part === "string"
    ? [part]
    : Object.values(part as Record<string, unknown>).flatMap(messages);

// Buttons and keys that belong to the browser or the keyboard, not to Hortiplanner.
const notOurs = new Set(["OK", "Ctrl", "J", "⌘"]);

const tidy = (text: string) =>
  text
    .replace(/<\/?span[^>]*>/g, "")
    .replaceAll("&amp;", "&")
    .replaceAll("’", "'")
    .replace(/\s+/g, " ");

const allScreens = tidy(messages(en).join("\n"));

/** The names a guide puts in bold, leaving out anything inside a block of code. */
function boldNames(guide: string): string[] {
  const words = guide.replace(/^```[\s\S]*?^```/gm, "");
  return [...words.matchAll(/\*\*(.+?)\*\*/g)].map((match) =>
    tidy(match[1] ?? "").replace(/[….:,]+$/, ""),
  );
}

describe("pictures in the guides", () => {
  it("uses every picture, and has every picture it uses", () => {
    const pages = {
      ...guides,
      ...import.meta.glob<string>(
        ["../../../README.md", "../../../docs/index.md"],
        {
          query: "?raw",
          import: "default",
          eager: true,
        },
      ),
    };
    const used = Object.values(pages).flatMap((page) =>
      [...page.matchAll(/images\/([\w-]+\.png)/g)].map((match) => match[1]),
    );
    // GitHub's link-sharing preview image is uploaded in repository settings, not embedded in a guide.
    const notInGuides = new Set(["social-preview.png"]);
    const kept = Object.keys(import.meta.glob("../../../docs/images/*.png"))
      .map((path) => path.split("/").pop())
      .filter((name) => name !== undefined && !notInGuides.has(name));

    expect([...new Set(used)].sort()).toEqual(kept.sort());
  });
});

describe("names in the guides", () => {
  it("reads the guides and the screens", () => {
    expect(Object.keys(guides).length).toBeGreaterThanOrEqual(9);
    expect(Object.values(guides).flatMap(boldNames).length).toBeGreaterThan(
      500,
    );
  });

  it("only puts words in bold when they're on a screen", () => {
    const missing = Object.entries(guides).flatMap(([path, guide]) =>
      boldNames(guide)
        .filter((name) => !notOurs.has(name) && !allScreens.includes(name))
        .map((name) => `${path.split("/").pop()}: ${name}`),
    );

    expect(
      missing,
      "Change the guide to match the screen, or take these words out of bold",
    ).toEqual([]);
  });
});
