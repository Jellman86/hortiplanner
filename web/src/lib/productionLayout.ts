import { i18n } from "./i18n";

/** How Production lists crops: full-width rows, two or three cards across, or a sortable table. */
export type ProductionLayout = "list" | "cards" | "table";

export const productionLayouts: {
  layout: ProductionLayout;
  readonly label: string;
}[] = [
  {
    layout: "list",
    get label() {
      return i18n.m.production.layouts.list;
    },
  },
  {
    layout: "cards",
    get label() {
      return i18n.m.production.layouts.cards;
    },
  },
  {
    layout: "table",
    get label() {
      return i18n.m.production.layouts.table;
    },
  },
];

const storageKey = "hortiplanner.productionLayout";

/**
 * Narrower than this (a phone, or a tablet held upright) there's room for one card beside the sidebar, and a table
 * would need scrolling, so it's always the list. It's a media query on the window rather than a measurement of the
 * page: measuring the page fed back into itself when a new layout brought a scrollbar in or out.
 */
export const wideEnoughForLayouts = "(min-width: 1100px)";

export function parseProductionLayout(value: unknown): ProductionLayout {
  return value === "list" || value === "cards" || value === "table"
    ? value
    : "table";
}

/** The layout this device last used. On wide screens Table is the default; phones always show the List. */
export function readProductionLayout(): ProductionLayout {
  try {
    return parseProductionLayout(localStorage.getItem(storageKey));
  } catch {
    return "table";
  }
}

export function writeProductionLayout(layout: ProductionLayout) {
  try {
    localStorage.setItem(storageKey, layout);
  } catch {
    // Private windows can refuse storage; the layout still changes for now.
  }
}

/** What the page shows: the chosen layout when there's room, otherwise the list. */
export function shownLayout(
  chosen: ProductionLayout,
  wide: boolean,
): ProductionLayout {
  return wide ? chosen : "list";
}
