import Banknote from "@lucide/svelte/icons/banknote";
import CircleDot from "@lucide/svelte/icons/circle-dot";
import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
import ClipboardList from "@lucide/svelte/icons/clipboard-list";
import Contact from "@lucide/svelte/icons/contact";
import FileText from "@lucide/svelte/icons/file-text";
import FileUp from "@lucide/svelte/icons/file-up";
import Flower2 from "@lucide/svelte/icons/flower-2";
import MapPin from "@lucide/svelte/icons/map-pin";
import Move from "@lucide/svelte/icons/move";
import Package from "@lucide/svelte/icons/package";
import PackagePlus from "@lucide/svelte/icons/package-plus";
import SprayCan from "@lucide/svelte/icons/spray-can";
import Sprout from "@lucide/svelte/icons/sprout";
import Truck from "@lucide/svelte/icons/truck";
import type { Feature } from "./features.svelte";
import { i18n } from "./i18n";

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
  | "takings"
  | "plant"
  | "place"
  | "supplier"
  | "customer"
  | "seed-packet"
  | "pot-size"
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

type Rule = {
  id: NewItemId;
  group: NewGroup;
  getLabel: () => string;
  getHint?: () => string;
  icon: typeof Sprout;
  /** Only the owner may start it. */
  ownerOnly?: true;
  /** Shown while any of these parts of Hortiplanner is on. */
  features?: Feature[];
};

const all: Rule[] = [
  {
    id: "batch",
    group: "Growing",
    getLabel: () => i18n.m.nav.newMenu.items.batch.label,
    getHint: () => i18n.m.nav.newMenu.items.batch.hint,
    icon: Sprout,
  },
  {
    id: "health-check",
    group: "Growing",
    getLabel: () => i18n.m.nav.newMenu.items.healthCheck.label,
    getHint: () => i18n.m.nav.newMenu.items.healthCheck.hint,
    icon: ClipboardCheck,
    features: ["Passports"],
  },
  {
    id: "treatment",
    group: "Growing",
    getLabel: () => i18n.m.nav.newMenu.items.treatment.label,
    getHint: () => i18n.m.nav.newMenu.items.treatment.hint,
    icon: SprayCan,
  },
  {
    id: "move-trays",
    group: "Growing",
    getLabel: () => i18n.m.nav.newMenu.items.moveTrays.label,
    getHint: () => i18n.m.nav.newMenu.items.moveTrays.hint,
    icon: Move,
  },
  {
    id: "supplier-invoice",
    group: "Office",
    getLabel: () => i18n.m.nav.newMenu.items.supplierInvoice.label,
    getHint: () => i18n.m.nav.newMenu.items.supplierInvoice.hint,
    icon: FileUp,
    ownerOnly: true,
    features: ["Purchases"],
  },
  {
    id: "sale",
    group: "Office",
    getLabel: () => i18n.m.nav.newMenu.items.sale.label,
    getHint: () => i18n.m.nav.newMenu.items.sale.hint,
    icon: FileText,
    ownerOnly: true,
    features: ["Invoices"],
  },
  {
    id: "consignment",
    group: "Office",
    getLabel: () => i18n.m.nav.newMenu.items.consignment.label,
    getHint: () => i18n.m.nav.newMenu.items.consignment.hint,
    icon: Package,
    ownerOnly: true,
    features: ["Passports"],
  },
  {
    id: "takings",
    group: "Office",
    getLabel: () => i18n.m.nav.newMenu.items.takings.label,
    getHint: () => i18n.m.nav.newMenu.items.takings.hint,
    icon: Banknote,
    ownerOnly: true,
  },
  {
    id: "plant",
    group: "Lists",
    getLabel: () => i18n.m.nav.newMenu.items.plant,
    icon: Flower2,
    ownerOnly: true,
  },
  {
    id: "place",
    group: "Lists",
    getLabel: () => i18n.m.nav.newMenu.items.place,
    icon: MapPin,
    ownerOnly: true,
  },
  {
    id: "supplier",
    group: "Lists",
    getLabel: () => i18n.m.nav.newMenu.items.supplier,
    icon: Truck,
    ownerOnly: true,
  },
  {
    id: "customer",
    group: "Lists",
    getLabel: () => i18n.m.nav.newMenu.items.customer,
    icon: Contact,
    ownerOnly: true,
    features: ["Invoices", "Passports"],
  },
  {
    id: "seed-packet",
    group: "Lists",
    getLabel: () => i18n.m.nav.newMenu.items.seedPacket,
    icon: PackagePlus,
    ownerOnly: true,
  },
  {
    id: "pot-size",
    group: "Lists",
    getLabel: () => i18n.m.nav.newMenu.items.potSize,
    icon: CircleDot,
    ownerOnly: true,
  },
  {
    id: "job",
    group: "Lists",
    getLabel: () => i18n.m.nav.newMenu.items.job,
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
    .map(({ id, group, getLabel, getHint, icon }) => ({
      id,
      group,
      label: getLabel(),
      hint: getHint?.(),
      icon,
    }));
}

const groups: NewGroup[] = ["Growing", "Office", "Lists"];

/** The items under their headings, leaving out a heading with nothing under it. */
export function groupNewItems(
  items: NewItem[],
): { group: NewGroup; label: string; items: NewItem[] }[] {
  return groups
    .map((group) => ({
      group,
      label: i18n.m.nav.newMenu.groups[group],
      items: items.filter((item) => item.group === group),
    }))
    .filter((group) => group.items.length > 0);
}
