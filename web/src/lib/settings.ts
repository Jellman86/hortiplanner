import Sparkles from "@lucide/svelte/icons/sparkles";
import DatabaseBackup from "@lucide/svelte/icons/database-backup";
import Info from "@lucide/svelte/icons/info";
import Printer from "@lucide/svelte/icons/printer";
import KeyRound from "@lucide/svelte/icons/key-round";
import Mail from "@lucide/svelte/icons/mail";
import MapIcon from "@lucide/svelte/icons/map";
import Plug from "@lucide/svelte/icons/plug";
import ScrollText from "@lucide/svelte/icons/scroll-text";
import Shield from "@lucide/svelte/icons/shield";
import Store from "@lucide/svelte/icons/store";
import Tablet from "@lucide/svelte/icons/tablet";
import Tag from "@lucide/svelte/icons/tag";
import Thermometer from "@lucide/svelte/icons/thermometer";
import ToggleRight from "@lucide/svelte/icons/toggle-right";
import UserRound from "@lucide/svelte/icons/user-round";
import Users from "@lucide/svelte/icons/users";
import { isOn, type Feature } from "./features.svelte";
import { i18n } from "./i18n";

// What's set once and then left alone, kept out of the everyday sidebar.
export type SettingsPage =
  | "account"
  | "privacy"
  | "nursery"
  | "email"
  | "features"
  | "assistant"
  | "apiAccess"
  | "map"
  | "sensors"
  | "printers"
  | "labelRolls"
  | "labels"
  | "staff"
  | "signingIn"
  | "stations"
  | "data"
  | "about";

export type SettingsItem = {
  page: SettingsPage;
  readonly label: string;
  icon: typeof Info;
  /** Shown only while this part of Hortiplanner is on. */
  feature?: Feature;
};

type SettingsGroup = {
  readonly heading: string;
  ownerOnly: boolean;
  items: SettingsItem[];
};

const groups: SettingsGroup[] = [
  {
    get heading() {
      return i18n.m.nav.settingsGroups.you;
    },
    ownerOnly: false,
    items: [
      {
        page: "account",
        get label() {
          return i18n.m.nav.settingsPages.account;
        },
        icon: UserRound,
      },
      {
        page: "privacy",
        get label() {
          return i18n.m.nav.settingsPages.privacy;
        },
        icon: Shield,
      },
      {
        page: "about",
        get label() {
          return i18n.m.nav.settingsPages.about;
        },
        icon: Info,
      },
    ],
  },
  {
    get heading() {
      return i18n.m.nav.settingsGroups.nursery;
    },
    ownerOnly: true,
    items: [
      {
        page: "nursery",
        get label() {
          return i18n.m.nav.settingsPages.nursery;
        },
        icon: Store,
      },
      {
        page: "email",
        get label() {
          return i18n.m.nav.settingsPages.email;
        },
        icon: Mail,
      },
      {
        page: "features",
        get label() {
          return i18n.m.nav.settingsPages.features;
        },
        icon: ToggleRight,
      },
      {
        page: "map",
        get label() {
          return i18n.m.nav.settingsPages.map;
        },
        icon: MapIcon,
        feature: "PlacesMap",
      },
      {
        page: "assistant",
        get label() {
          return i18n.m.nav.settingsPages.assistant;
        },
        icon: Sparkles,
        feature: "Assistant",
      },
      {
        page: "sensors",
        get label() {
          return i18n.m.nav.settingsPages.sensors;
        },
        icon: Thermometer,
        feature: "Climate",
      },
      {
        page: "apiAccess",
        get label() {
          return i18n.m.nav.settingsPages.apiAccess;
        },
        icon: Plug,
      },
      {
        page: "data",
        get label() {
          return i18n.m.nav.settingsPages.data;
        },
        icon: DatabaseBackup,
      },
    ],
  },
  {
    get heading() {
      return i18n.m.nav.settingsGroups.printing;
    },
    ownerOnly: true,
    items: [
      {
        page: "printers",
        get label() {
          return i18n.m.nav.settingsPages.printers;
        },
        icon: Printer,
      },
      {
        page: "labelRolls",
        get label() {
          return i18n.m.nav.settingsPages.labelRolls;
        },
        icon: ScrollText,
      },
      {
        page: "labels",
        get label() {
          return i18n.m.nav.settingsPages.labels;
        },
        icon: Tag,
      },
    ],
  },
  {
    get heading() {
      return i18n.m.nav.settingsGroups.people;
    },
    ownerOnly: true,
    items: [
      {
        page: "staff",
        get label() {
          return i18n.m.nav.settingsPages.staff;
        },
        icon: Users,
      },
      {
        page: "signingIn",
        get label() {
          return i18n.m.nav.settingsPages.signingIn;
        },
        icon: KeyRound,
      },
      {
        page: "stations",
        get label() {
          return i18n.m.nav.settingsPages.stations;
        },
        icon: Tablet,
        feature: "BenchStations",
      },
    ],
  },
];

/** The settings someone can see: staff get their own account and About; owners get everything that's turned on. */
export const settingsGroups = (isOwner: boolean) =>
  groups
    .filter((group) => isOwner || !group.ownerOnly)
    .map((group) => ({
      heading: group.heading,
      ownerOnly: group.ownerOnly,
      items: group.items.filter((item) => !item.feature || isOn(item.feature)),
    }));

export const canOpen = (page: SettingsPage, isOwner: boolean) =>
  settingsGroups(isOwner).some((group) =>
    group.items.some((item) => item.page === page),
  );

// Screens that used to be under Manage, so a reload or Back to one still lands in the right place.
const moved: Record<string, SettingsPage> = {
  nursery: "nursery",
  staff: "staff",
  stations: "stations",
  signIn: "signingIn",
};

export const movedToSettings = (section: unknown): SettingsPage | null =>
  typeof section === "string" ? (moved[section] ?? null) : null;

/** A settings page's name, for its breadcrumb. */
export const settingsLabel = (page: SettingsPage) =>
  groups.flatMap((group) => group.items).find((item) => item.page === page)
    ?.label ?? i18n.m.nav.settings.heading;
