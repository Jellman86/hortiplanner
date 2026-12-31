import type { Page } from "@playwright/test";

/**
 * Finds things on the page that sit on top of each other's edges: a card straight under another card, a button jammed
 * under a heading. Only things drawn as a box (a border or a shadow on every side) and lines of text are compared, and
 * only when one is above the other. Rows of one list, and anything inside the same box edge to edge, are left alone.
 */
export async function touchingBlocks(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const main = document.querySelector("main");
    if (!main) return [];
    /** Boxes need this much space between them. Text and small things, such as a "?" or a pill, need less. */
    const BOX_GAP = 6;
    const SMALL_GAP = 3;
    const SMALL = 38;

    type Block = { element: Element; rect: DOMRect; boxed: boolean };
    const blocks: Block[] = [];

    const clear = (colour: string) =>
      colour === "transparent" || /,\s*0\)$|\/\s*0\)$/.test(colour);

    /** Things that float over the page, such as a stuck bar of buttons or a badge on a picture. */
    const floating = new Set<Element>();
    /** Boxes that scroll: what's past their edges can't be seen. */
    const scrolling = new Map<Element, DOMRect>();

    for (const element of main.querySelectorAll<HTMLElement>("*")) {
      const style = getComputedStyle(element);
      if (
        floating.has(element.parentElement!) ||
        ["absolute", "fixed", "sticky"].includes(style.position)
      ) {
        floating.add(element);
        continue;
      }
      if (/auto|scroll/.test(style.overflow + style.overflowX))
        scrolling.set(element, element.getBoundingClientRect());
      if (
        !element.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
          contentVisibilityAuto: true,
        }) ||
        element.closest("svg, table, .leaflet-container, .visually-hidden")
      )
        continue;
      const rect = element.getBoundingClientRect();
      if (rect.width < 16 || rect.height < 10) continue;
      if (
        [...scrolling].some(
          ([box, edge]) =>
            box !== element &&
            box.contains(element) &&
            (rect.bottom > edge.bottom + 1 || rect.top < edge.top - 1),
        )
      )
        continue;
      const sides = ["Top", "Right", "Bottom", "Left"].filter((side) => {
        const name = side.toLowerCase();
        return (
          parseFloat(style.getPropertyValue(`border-${name}-width`)) > 0 &&
          style.getPropertyValue(`border-${name}-style`) !== "none" &&
          !clear(style.getPropertyValue(`border-${name}-color`))
        );
      }).length;
      const boxed = sides === 4;
      if (boxed) {
        blocks.push({ element, rect, boxed });
        continue;
      }
      // A line of text of its own, measured by its letters and not by the element around it.
      const own = [...element.childNodes].filter(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim(),
      );
      if (own.length === 0 || element.closest("option, select")) continue;
      const range = document.createRange();
      range.selectNodeContents(element);
      const text = range.getBoundingClientRect();
      if (text.width > 4 && text.height > 4)
        blocks.push({ element, rect: text, boxed });
    }

    const name = ({ element }: Block) => {
      const classes = [...element.classList]
        .filter((entry) => !entry.startsWith("svelte-"))
        .slice(0, 2)
        .join(".");
      const words = (element.textContent ?? "").trim().replace(/\s+/g, " ");
      return `${element.tagName.toLowerCase()}${classes && `.${classes}`} "${words.slice(0, 30)}"`;
    };

    const found = new Set<string>();
    for (const upper of blocks) {
      for (const lower of blocks) {
        if (upper === lower || (!upper.boxed && !lower.boxed)) continue;
        if (
          upper.element.contains(lower.element) ||
          lower.element.contains(upper.element)
        )
          continue;
        const gap = lower.rect.top - upper.rect.bottom;
        const both = [upper, lower].every(
          ({ boxed, rect }) => boxed && rect.height > SMALL,
        );
        const needed = both ? BOX_GAP : SMALL_GAP;
        // Far overlaps are layers, such as a badge on a picture, not neighbours.
        if (gap >= needed || gap < -4) continue;
        const across =
          Math.min(upper.rect.right, lower.rect.right) -
          Math.max(upper.rect.left, lower.rect.left);
        if (across < 12) continue;
        found.add(`${name(upper)} is ${gap.toFixed(1)}px above ${name(lower)}`);
      }
    }
    return [...found];
  });
}
