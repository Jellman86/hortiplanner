import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
import ClipboardList from "@lucide/svelte/icons/clipboard-list";
import Contact from "@lucide/svelte/icons/contact";
import FileText from "@lucide/svelte/icons/file-text";
import FileUp from "@lucide/svelte/icons/file-up";
import Flower2 from "@lucide/svelte/icons/flower-2";
import MapPin from "@lucide/svelte/icons/map-pin";
import Move from "@lucide/svelte/icons/move";
import Package from "@lucide/svelte/icons/package";
import SprayCan from "@lucide/svelte/icons/spray-can";
import Sprout from "@lucide/svelte/icons/sprout";
import Truck from "@lucide/svelte/icons/truck";
import type { Feature } from "./features.svelte";

// Everything + New can start, in one list, so the menu in the top bar, the phone's sheet and Record work's "Start
// something new" shortcuts share the same words and permission checks.

export type NewItemId =
  | "batch"
  | "health-check"
  | "treatment"
  | "move-trays"
  | "supplier-invoice"
  | "sale"
  | "consignment"
  | "plant"
  | "place"
  | "supplier"
  | "customer"
  | "job";

export type NewGroup = "Growing" | "Office" | "Lists";

export type NewItem = {
  id: NewItemId;
  group: NewGroup;
  label: string;
  /** A sentence under the label saying what it starts; the lists' add forms need none. */
  hint?: string;
  icon: typeof Sprout;
};

type Rule = NewItem & {
  /** Only the owner may start it. */
  ownerOnly?: true;
  /** Shown while any of these parts of Hortiplanner is on. */
  features?: Feature[];
};

const all: Rule[] = [
  {
    id: "batch",
    group: "Growing",
    label: "Batch",
    hint: "Sow seed, take cuttings or bring in plants.",
    icon: Sprout,
  },
  {
    id: "health-check",
    group: "Growing",
    label: "Plant health check",
    hint: "Check every tray on a bench or in an area.",
    icon: ClipboardCheck,
    features: ["Passports"],
  },
  {
    id: "treatment",
    group: "Growing",
    label: "Treatment",
    hint: "Spray or feed several trays.",
    icon: SprayCan,
  },
  {
    id: "move-trays",
    group: "Growing",
    label: "Move trays",
    hint: "Choose the place, then scan the trays.",
    icon: Move,
  },
  {
    id: "supplier-invoice",
    group: "Office",
    label: "Supplier invoice",
    hint: "Upload or photograph an invoice.",
    icon: FileUp,
    ownerOnly: true,
    features: ["Purchases"],
  },
  {
    id: "sale",
    group: "Office",
    label: "Sale",
    hint: "Write a trade invoice.",
    icon: FileText,
    ownerOnly: true,
    features: ["Invoices"],
  },
  {
    id: "consignment",
    group: "Office",
    label: "Consignment",
    hint: "Send plants with their plant passports.",
    icon: Package,
    ownerOnly: true,
    features: ["Passports"],
  },
  {
    id: "plant",
    group: "Lists",
    label: "Plant",
    icon: Flower2,
    ownerOnly: true,
  },
  {
    id: "place",
    group: "Lists",
    label: "Place",
    icon: MapPin,
    ownerOnly: true,
  },
  {
    id: "supplier",
    group: "Lists",
    label: "Supplier",
    icon: Truck,
    ownerOnly: true,
  },
  {
    id: "customer",
    group: "Lists",
    label: "Customer",
    icon: Contact,
    ownerOnly: true,
    features: ["Invoices", "Passports"],
  },
  {
    id: "job",
    group: "Lists",
    label: "Job",
    icon: ClipboardList,
    ownerOnly: true,
    features: ["Jobs"],
  },
];

/** What this person can start: the owner's office and lists too, a bench station only the growing work. */
export function newItems(
  who: { isOwner: boolean; atBench: boolean },
  on: (feature: Feature) => boolean,
): NewItem[] {
  return all
    .filter(
      (rule) =>
        (!who.atBench || rule.group === "Growing") &&
        (who.isOwner || !rule.ownerOnly) &&
        (!rule.features || rule.features.some(on)),
    )
    .map(({ id, group, label, hint, icon }) => ({
      id,
      group,
      label,
      hint,
      icon,
    }));
}

const groups: NewGroup[] = ["Growing", "Office", "Lists"];

/** The items under their headings, leaving out a heading with nothing under it. */
export function groupNewItems(
  items: NewItem[],
): { group: NewGroup; items: NewItem[] }[] {
  return groups
    .map((group) => ({
      group,
      items: items.filter((item) => item.group === group),
    }))
    .filter((group) => group.items.length > 0);
}
