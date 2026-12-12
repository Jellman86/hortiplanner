/** How Production lists crops: full-width rows, two or three cards across, or a sortable table. */
export type ProductionLayout = "list" | "cards" | "table";

export const productionLayouts: { layout: ProductionLayout; label: string }[] =
  [
    { layout: "list", label: "List" },
    { layout: "cards", label: "Cards" },
    { layout: "table", label: "Table" },
  ];

const storageKey = "hortiplanner.productionLayout";

/**
 * Narrower than this (a phone, or a tablet held upright) there's room for one card beside the sidebar, and a table
 * would need scrolling, so it's always the list. It's a media query on the window rather than a measurement of the
 * page: measuring the page fed back into itself when a new layout brought a scrollbar in or out.
 */
export const wideEnoughForLayouts = "(min-width: 1100px)";

export function parseProductionLayout(value: unknown): ProductionLayout {
  return value === "cards" || value === "table" ? value : "list";
}

/** The layout this device last used. Each device remembers its own, so a phone and a desk can differ. */
export function readProductionLayout(): ProductionLayout {
  try {
    return parseProductionLayout(localStorage.getItem(storageKey));
  } catch {
    return "list";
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
