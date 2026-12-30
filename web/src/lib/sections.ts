import ChartColumn from "@lucide/svelte/icons/chart-column";
import ClipboardCheck from "@lucide/svelte/icons/clipboard-check";
import ClipboardList from "@lucide/svelte/icons/clipboard-list";
import Cylinder from "@lucide/svelte/icons/cylinder";
import Contact from "@lucide/svelte/icons/contact";
import FileText from "@lucide/svelte/icons/file-text";
import Flower2 from "@lucide/svelte/icons/flower-2";
import GitCommitVertical from "@lucide/svelte/icons/git-commit-vertical";
import HandCoins from "@lucide/svelte/icons/hand-coins";
import MapPin from "@lucide/svelte/icons/map-pin";
import Package from "@lucide/svelte/icons/package";
import PackageOpen from "@lucide/svelte/icons/package-open";
import PoundSterling from "@lucide/svelte/icons/pound-sterling";
import ReceiptText from "@lucide/svelte/icons/receipt-text";
import RouteIcon from "@lucide/svelte/icons/route";
import ScanLine from "@lucide/svelte/icons/scan-line";
import Scissors from "@lucide/svelte/icons/scissors";
import ShieldCheck from "@lucide/svelte/icons/shield-check";
import ShoppingCart from "@lucide/svelte/icons/shopping-cart";
import SprayCan from "@lucide/svelte/icons/spray-can";
import Sprout from "@lucide/svelte/icons/sprout";
import Thermometer from "@lucide/svelte/icons/thermometer";
import Truck from "@lucide/svelte/icons/truck";
import Wallet from "@lucide/svelte/icons/wallet";
import { anyOn, type Feature } from "./features.svelte";
import type { Crumb } from "./crumbs.svelte";
import { i18n } from "./i18n";

// The places in Hortiplanner and the pages in each. On a desk each place is one button in the sidebar and opens on its
// first page, with a row of buttons under the heading for the others; on a phone, More lists the places that aren't in
// the bar along the bottom. Setting the nursery up lives under Settings (settings.ts).

/** The owner's pages, opened as `{ name: "manage", section }`; the name is kept so remembered screens still open. */
export type ManageSection =
  | "lifecycles"
  | "seed-stock"
  | "potSizes"
  | "consumables"
  | "plants"
  | "places"
  | "trace"
  | "where-we-stand"
  | "register"
  | "treatments"
  | "jobs"
  | "mothers"
  | "climate"
  | "figures"
  | "costs"
  | "money"
  | "invoices"
  | "consignments"
  | "customers"
  | "purchases"
  | "suppliers";

/** A page in a place: Production has its own screen, and the rest are the owner's pages. */
export type HubPage = "production" | ManageSection;

export type HubName =
  | "home"
  | "jobs"
  | "production"
  | "seed-stock"
  | "plants"
  | "places"
  | "selling"
  | "buying"
  | "passports"
  | "money";

export type HubItem = {
  page: HubPage;
  readonly label: string;
  icon: typeof Flower2;
  /** Shown while any of these parts of Hortiplanner is on; always shown without. */
  features?: Feature[];
  /** Shown only while this part is off, for a page that lives somewhere else while it's on. */
  without?: Feature;
  ownerOnly?: true;
  /** False for a page reached from elsewhere, such as the bell, and listed in no sidebar, row or More. */
  listed?: false;
  /** The page it's reached from, for its breadcrumb and Back. */
  parent?: ManageSection;
};

export type Hub = {
  hub: HubName;
  readonly label: string;
  icon: typeof Flower2;
  /** In the phone's bar along the bottom, so More doesn't list it. */
  inPhoneBar: boolean;
  items: HubItem[];
};

export const hubs: Hub[] = [
  {
    hub: "home",
    get label() {
      return i18n.m.nav.hubs.home;
    },
    icon: ScanLine,
    inPhoneBar: true,
    items: [],
  },
  {
    hub: "jobs",
    get label() {
      return i18n.m.nav.hubs.jobs;
    },
    icon: ClipboardList,
    inPhoneBar: false,
    items: [
      {
        page: "jobs",
        get label() {
          return i18n.m.nav.pages.jobs;
        },
        icon: ClipboardList,
        features: ["Jobs"],
        ownerOnly: true,
      },
    ],
  },
  {
    hub: "production",
    get label() {
      return i18n.m.nav.hubs.production;
    },
    icon: Sprout,
    inPhoneBar: true,
    items: [
      {
        page: "lifecycles",
        get label() {
          return i18n.m.nav.pages.lifecycles;
        },
        icon: Sprout,
      },
      {
        page: "production",
        get label() {
          return i18n.m.nav.pages.production;
        },
        icon: GitCommitVertical,
        listed: false,
        parent: "lifecycles",
      },
      {
        page: "trace",
        get label() {
          return i18n.m.nav.pages.trace;
        },
        icon: RouteIcon,
        ownerOnly: true,
        listed: false,
        parent: "lifecycles",
      },
    ],
  },
  {
    hub: "seed-stock",
    get label() {
      return i18n.m.nav.hubs.seedStock;
    },
    icon: PackageOpen,
    inPhoneBar: false,
    items: [
      {
        page: "seed-stock",
        get label() {
          return i18n.m.nav.pages.seedStock;
        },
        icon: PackageOpen,
      },
      {
        page: "potSizes",
        get label() {
          return i18n.m.nav.pages.potSizes;
        },
        icon: Cylinder,
        ownerOnly: true,
      },
      {
        page: "consumables",
        get label() {
          return i18n.m.nav.pages.consumables;
        },
        icon: Package,
        ownerOnly: true,
      },
    ],
  },
  {
    hub: "plants",
    get label() {
      return i18n.m.nav.hubs.plants;
    },
    icon: Flower2,
    inPhoneBar: false,
    items: [
      {
        page: "plants",
        get label() {
          return i18n.m.nav.pages.plants;
        },
        icon: Flower2,
      },
      {
        page: "mothers",
        get label() {
          return i18n.m.nav.pages.mothers;
        },
        icon: Scissors,
        features: ["MotherPlants"],
        ownerOnly: true,
      },
      {
        // The law asks for these records whether or not the nursery uses plant passports.
        page: "treatments",
        get label() {
          return i18n.m.nav.pages.treatments;
        },
        icon: SprayCan,
        without: "Passports",
        ownerOnly: true,
      },
    ],
  },
  {
    hub: "places",
    get label() {
      return i18n.m.nav.hubs.places;
    },
    icon: MapPin,
    inPhoneBar: false,
    items: [
      {
        page: "places",
        get label() {
          return i18n.m.nav.pages.places;
        },
        icon: MapPin,
      },
      {
        page: "climate",
        get label() {
          return i18n.m.nav.pages.climate;
        },
        icon: Thermometer,
        features: ["Climate"],
      },
    ],
  },
  {
    hub: "selling",
    get label() {
      return i18n.m.nav.hubs.selling;
    },
    icon: HandCoins,
    inPhoneBar: false,
    items: [
      {
        page: "invoices",
        get label() {
          return i18n.m.nav.pages.invoices;
        },
        icon: FileText,
        features: ["Invoices"],
        ownerOnly: true,
      },
      {
        page: "customers",
        get label() {
          return i18n.m.nav.pages.customers;
        },
        icon: Contact,
        features: ["Invoices", "Passports"],
        ownerOnly: true,
      },
    ],
  },
  {
    hub: "buying",
    get label() {
      return i18n.m.nav.hubs.buying;
    },
    icon: ShoppingCart,
    inPhoneBar: false,
    items: [
      {
        page: "purchases",
        get label() {
          return i18n.m.nav.pages.purchases;
        },
        icon: ReceiptText,
        features: ["Purchases"],
        ownerOnly: true,
      },
      {
        page: "suppliers",
        get label() {
          return i18n.m.nav.pages.suppliers;
        },
        icon: Truck,
        ownerOnly: true,
      },
    ],
  },
  {
    hub: "passports",
    get label() {
      return i18n.m.nav.hubs.passports;
    },
    icon: ShieldCheck,
    inPhoneBar: false,
    items: [
      {
        page: "where-we-stand",
        get label() {
          return i18n.m.nav.pages.whereWeStand;
        },
        icon: ShieldCheck,
        features: ["Passports"],
        ownerOnly: true,
      },
      {
        page: "register",
        get label() {
          return i18n.m.nav.pages.register;
        },
        icon: ClipboardCheck,
        features: ["Passports"],
        ownerOnly: true,
      },
      {
        page: "consignments",
        get label() {
          return i18n.m.nav.pages.consignments;
        },
        icon: Package,
        features: ["Passports"],
        ownerOnly: true,
      },
      {
        page: "treatments",
        get label() {
          return i18n.m.nav.pages.treatments;
        },
        icon: SprayCan,
        features: ["Passports"],
        ownerOnly: true,
        listed: false,
        parent: "register",
      },
    ],
  },
  {
    hub: "money",
    get label() {
      return i18n.m.nav.hubs.money;
    },
    icon: Wallet,
    inPhoneBar: false,
    items: [
      {
        page: "money",
        get label() {
          return i18n.m.nav.pages.money;
        },
        icon: Wallet,
        ownerOnly: true,
      },
      {
        page: "figures",
        get label() {
          return i18n.m.nav.pages.figures;
        },
        icon: ChartColumn,
        ownerOnly: true,
      },
      {
        page: "costs",
        get label() {
          return i18n.m.nav.pages.costs;
        },
        icon: PoundSterling,
        features: ["Costs"],
        ownerOnly: true,
        listed: false,
        parent: "figures",
      },
    ],
  },
];

const items = hubs.flatMap((hub) => hub.items);

/** Whether this person may see a page and its part of Hortiplanner is on. */
export const shown = (item: HubItem, isOwner: boolean) =>
  (isOwner || !item.ownerOnly) &&
  (!item.features || anyOn(...item.features)) &&
  !(item.without && anyOn(item.without));

/** The pages of a place this person is shown in its row and in More, in order. */
export const listedPages = (hub: Hub, isOwner: boolean) =>
  hub.items.filter((item) => item.listed !== false && shown(item, isOwner));

/** The places in the sidebar, after Record work: each with at least one page this person is shown. */
export const visibleHubs = (isOwner: boolean) =>
  hubs.filter(
    (hub) => hub.hub !== "home" && listedPages(hub, isOwner).length > 0,
  );

/** The place a page belongs to, which for a page in two of them is the one it's shown in now. */
export const hubOf = (page: HubPage): Hub => {
  const holding = hubs.filter((hub) =>
    hub.items.some((item) => item.page === page),
  );
  return (
    holding.find((hub) =>
      hub.items.some((item) => item.page === page && shown(item, true)),
    ) ??
    holding[0] ??
    hubs[0]
  );
};

/** The page a place opens on: its first one shown. */
export const firstPage = (hub: Hub, isOwner: boolean): HubPage =>
  listedPages(hub, isOwner)[0]?.page ?? hub.items[0].page;

/** A page's own entry, for its name and where it's reached from. */
export const pageItem = (page: HubPage): HubItem | undefined =>
  items.find((item) => item.page === page && shown(item, true)) ??
  items.find((item) => item.page === page);

/** Whether a section can be opened, so a remembered or linked one that's been turned off isn't. */
export const isManageSectionOn = (section: ManageSection) =>
  items.some((item) => item.page === section && shown(item, true));

export const isManageSection = (value: unknown): value is ManageSection =>
  value !== "production" && items.some((item) => item.page === value);

/** A section's name, for its breadcrumb and the browser tab. */
export const sectionLabel = (section: ManageSection) =>
  pageItem(section)?.label ?? i18n.m.nav.more.heading;

/**
 * The breadcrumb trail for a manage section. Sibling pages in one tab row sit side by side, so on a phone each goes
 * back where the first one does (More for owners, Record work for staff); child pages keep their parent.
 */
export function buildManageCrumbs(
  section: ManageSection | null,
  options: {
    isOwner: boolean;
    recordWorkCrumb: Crumb;
    openSection: (section: ManageSection) => void;
    openHubPage: (page: HubPage) => void;
  },
): Crumb[] {
  if (!section) {
    return [{ label: i18n.m.nav.more.heading }];
  }

  const hub = hubOf(section);
  const item = pageItem(section);
  const isHubPeer = !item?.parent;
  const placeCrumb: Crumb =
    hub.hub === "home"
      ? options.recordWorkCrumb
      : {
          label: hub.label,
          go: () => options.openHubPage(firstPage(hub, options.isOwner)),
          sameAsNext: isHubPeer,
        };
  const between: Crumb[] =
    item?.parent && sectionLabel(item.parent) !== hub.label
      ? [
          {
            label: sectionLabel(item.parent),
            go: () => options.openSection(item.parent!),
          },
        ]
      : [];
  const own: Crumb = {
    label: sectionLabel(section),
    go: () => options.openSection(section),
  };

  return hub.label === own.label
    ? [own, ...between]
    : [placeCrumb, ...between, own];
}
