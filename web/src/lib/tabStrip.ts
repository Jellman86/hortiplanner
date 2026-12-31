// A row of tabs or filters that scrolls sideways when it's wider than the screen. The one you're on is kept in view, and
// the edge with more to see fades: the shell around the strip gets `can-scroll-left` and `can-scroll-right` for that.

function markEdges(strip: HTMLElement) {
  const max = strip.scrollWidth - strip.clientWidth;
  const shell = strip.parentElement;
  shell?.classList.toggle("can-scroll-left", strip.scrollLeft > 2);
  shell?.classList.toggle(
    "can-scroll-right",
    max > 2 && strip.scrollLeft < max - 2,
  );
}

/** How far along to scroll so the tab from `left` to `right` is in view, with a little of its neighbour showing. */
export function scrollFor(
  tab: { left: number; right: number; first: boolean; last: boolean },
  strip: { scrollLeft: number; width: number; max: number },
): number {
  // The fade at each edge is 2.5rem wide, about 42px, so a tab has to stop further in than that to be read.
  const pad = 48;
  if (strip.max <= 1 || tab.first) return 0;
  if (tab.last) return strip.max;
  if (tab.left < strip.scrollLeft + pad) return Math.max(0, tab.left - pad);
  if (tab.right > strip.scrollLeft + strip.width - pad) {
    return Math.min(strip.max, tab.right - strip.width + pad);
  }
  return strip.scrollLeft;
}

function revealActive(strip: HTMLElement) {
  const active = strip.querySelector<HTMLElement>(
    '[aria-current="page"], [aria-pressed="true"]',
  );
  if (active) {
    const stripBox = strip.getBoundingClientRect();
    const tabBox = active.getBoundingClientRect();
    const drawn = tabBox.width > 0;
    const left = drawn
      ? tabBox.left - stripBox.left + strip.scrollLeft
      : active.offsetLeft;
    strip.scrollLeft = scrollFor(
      {
        left,
        right: left + (drawn ? tabBox.width : active.offsetWidth),
        first: active === strip.firstElementChild,
        last: active === strip.lastElementChild,
      },
      {
        scrollLeft: strip.scrollLeft,
        width: strip.clientWidth,
        max: Math.max(0, strip.scrollWidth - strip.clientWidth),
      },
    );
  }
  markEdges(strip);
}

/** Put on the strip itself, inside a `.hub-nav-shell` or a `.filter-strip-shell`. Pass whatever changes when the open
    tab or the tabs do. */
export function tabStrip(strip: HTMLElement, tabs?: unknown) {
  // Only passed so Svelte runs `update` when they change.
  void tabs;
  let frame = 0;
  const onScroll = () => markEdges(strip);
  const reveal = () => {
    revealActive(strip);
    cancelAnimationFrame(frame);
    // Again once the page has been laid out, as a tab's words or icon can still change its width.
    frame = requestAnimationFrame(() => revealActive(strip));
  };

  strip.addEventListener("scroll", onScroll, { passive: true });
  // Turning a phone or opening Ask beside the page can push the open tab out of view. Only a new width brings it back:
  // somebody scrolling along the tabs themselves is left alone.
  let width = strip.clientWidth;
  const watcher =
    typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(() => {
          if (strip.clientWidth === width) {
            markEdges(strip);
            return;
          }
          width = strip.clientWidth;
          revealActive(strip);
        });
  watcher?.observe(strip);
  reveal();

  return {
    update: reveal,
    destroy() {
      cancelAnimationFrame(frame);
      strip.removeEventListener("scroll", onScroll);
      watcher?.disconnect();
    },
  };
}
