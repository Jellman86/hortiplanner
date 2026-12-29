import { getContext, setContext, untrack } from "svelte";
import type { AskAbout } from "./assistant.svelte";
import { i18n } from "./i18n";

// What the screen in front of the person is showing, for Ask Hortiplanner: the screen's name, what it's about if it's
// about one thing, and for a list how it's filtered. Never the rows themselves: the assistant looks those up.

type BuyingScreen = "Buying" | "PurchaseDetail";

export type PageShows = {
  screenKind?: BuyingScreen;
  /** The screen's name, as a person would say it, such as "Seed store" or "Tray C000012". */
  page?: string;
  /** The one thing the screen is about, if it is, or null to say it isn't. */
  about?: AskAbout | null;
  /** How a list is filtered and searched, in words, or null when it isn't. */
  showing?: string | null;
};

export type WhereAsked = {
  screenKind?: BuyingScreen;
  page: string;
  about: AskAbout | null;
  showing: string | null;
};

/** The longest description of what a screen shows that the server takes. */
const longestShowing = 400;

type Part = { id: number; depth: number; shows: PageShows };

const depthKey = Symbol("page depth");
const parts = $state<Part[]>([]);
let nextId = 0;

/** What the screens say together, outer first: an inner screen's words replace the outer's where it says something. */
export function mergePage(said: PageShows[]): WhereAsked {
  const where: WhereAsked = { page: "", about: null, showing: null };

  for (const shows of said) {
    if (shows.page !== undefined) {
      where.page = shows.page;
      if (shows.screenKind) where.screenKind = shows.screenKind;
      else delete where.screenKind;
    }
    if (shows.about !== undefined) where.about = shows.about;
    if (shows.showing !== undefined) where.showing = shows.showing;
  }

  return where;
}

/**
 * Says what this screen is showing for as long as it's shown. Call it while the component starts; `get` is re-read
 * whenever what it uses changes. A screen inside another says more about the same page.
 */
export function describePage(get: () => PageShows) {
  const depth = (getContext<number | undefined>(depthKey) ?? -1) + 1;
  setContext(depthKey, depth);
  const id = nextId++;

  $effect(() => {
    const part = { id, depth, shows: get() };

    untrack(() => {
      const index = parts.findIndex((item) => item.id === id);

      if (index >= 0) {
        parts[index] = part;
      } else {
        parts.push(part);
      }
    });
  });

  // Forgotten just after the screen has gone, not while it's going: the panel beside it would otherwise lose its
  // subject halfway through being drawn.
  $effect(() => () => {
    queueMicrotask(() => {
      const at = parts.findIndex((item) => item.id === id);

      if (at >= 0) {
        parts.splice(at, 1);
      }
    });
  });
}

/** Where the person is now. */
export const currentPage = (): WhereAsked =>
  mergePage(
    [...parts]
      .sort((a, b) => a.depth - b.depth || a.id - b.id)
      .map((part) => part.shows),
  );

/**
 * A list's filters and search as one sentence, such as "Filtered to in stock, in Shed, searching 'salvia'", or null
 * when nothing narrows it.
 */
export function filtersShowing(
  filters: (string | null | false | undefined)[],
  search?: string | null,
): string | null {
  const said = filters.filter((filter): filter is string => !!filter);
  const sought = search?.trim();

  if (said.length === 0 && !sought) {
    return null;
  }

  const words = i18n.m.ask.page;
  const filtersSaid = said.join(", ");
  const sentence =
    said.length === 0
      ? i18n.t(words.searching, { search: sought })
      : sought
        ? i18n.t(words.filteredToSearching, {
            filters: filtersSaid,
            search: sought,
          })
        : i18n.t(words.filteredTo, { filters: filtersSaid });
  return sentence.slice(0, longestShowing);
}
