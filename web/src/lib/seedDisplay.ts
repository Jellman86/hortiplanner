import { i18n } from "./i18n";
import { plantCategoryWord } from "./plantCreation";
import type { SeedStockItem } from "./seedStock";
import type { Place } from "./places";
import type { Schemas } from "./types";
import { plantThumbUrl } from "./photo";

export const groupChoices = [
  "Box",
  "Type of plant",
  "Supplier",
  "Nothing",
] as const;
export type SeedGrouping = (typeof groupChoices)[number];

export function seedGroupLabel(choice: SeedGrouping): string {
  return i18n.m.production.seedStock.groups[choice];
}

export function readSeedPreference(key: "layout" | "group") {
  try {
    return localStorage.getItem("hortiplanner.seed." + key);
  } catch {
    return null;
  }
}

export function saveSeedPreference(key: "layout" | "group", value: string) {
  try {
    localStorage.setItem("hortiplanner.seed." + key, value);
  } catch {
    // The switch still works in private windows.
  }
}

export function seedGroups(
  items: SeedStockItem[],
  by: SeedGrouping,
  places: Map<string, Place>,
  plants: Map<string, Schemas["PlantResponse"]>,
) {
  const g = i18n.m.production.seedStock.groups;
  const groups = new Map<
    string,
    { key: string; label: string; items: SeedStockItem[] }
  >();
  for (const item of items) {
    const place = places.get(item.locationId ?? "");
    const category = plants.get(item.plantId ?? "")?.category?.trim();
    let key = "";
    let label = "";
    switch (by) {
      case "Box":
        if (place?.kind === "SeedBox") {
          key = place.id;
          label = place.path || place.name;
        } else label = g.notInBox;
        break;
      case "Type of plant":
        key = category?.toLowerCase() ?? "";
        label = category ? plantCategoryWord(category) : g.typeNotKnown;
        break;
      case "Supplier":
        key = item.ownSavedSeed
          ? "own"
          : item.supplierId || item.supplierName || "";
        label = item.ownSavedSeed
          ? g.ownSavedSeed
          : item.supplierName || g.supplierNotKnown;
        break;
    }
    const group = groups.get(key) ?? {
      key,
      label,
      items: [] as SeedStockItem[],
    };
    group.items.push(item);
    groups.set(key, group);
  }
  return [...groups.values()].sort(
    (a, b) =>
      Number(!a.key) - Number(!b.key) ||
      a.label.localeCompare(b.label, i18n.bcp47, { numeric: true }),
  );
}

export function packetNames(
  item: SeedStockItem,
  botanical = item.botanicalName,
) {
  const normal = (text: string) =>
    text
      .toLowerCase()
      .replace(/['‘’"]/g, "")
      .trim()
      .replace(/\s+/g, " ");
  const title = item.plantName || item.description;
  const extra = normal(item.description);
  return {
    title,
    botanical:
      botanical && normal(botanical) !== normal(title) ? botanical : null,
    description:
      extra !== normal(title) && extra !== normal(botanical ?? "")
        ? item.description
        : null,
  };
}

export function seedThumb(item: SeedStockItem, hasPlantPhoto = false) {
  if (item.picture?.source === "Packet" && item.picture.photoId)
    return "/api/seed-stock-photos/" + item.picture.photoId + "?size=Small";
  return item.plantId && (item.picture || hasPlantPhoto)
    ? plantThumbUrl(item.plantId)
    : null;
}

/** Short title printed on a kraft-paper seed packet sleeve: cultivar name if quoted, else a tidy plant name. */
export function packetLabel(title: string): string {
  const trimmed = title.trim();
  const quoted = trimmed.match(/['‘’"]([^'‘’"]{2,})['‘’"]/);
  if (quoted?.[1]) return quoted[1].trim();
  return (
    trimmed
      .replace(
        /\s*,?\s*(?:approx\.?\s*)?\d+(?:\.\d+)?\s*(?:seeds?|g|grams?|pkts?|packets?)\b.*$/i,
        "",
      )
      .trim() || trimmed
  );
}
