import { i18n } from "./i18n";
import type { Schemas } from "./types";

export type Alert = Schemas["Alert"];

export type AlertIconKey =
  | "triangle-alert"
  | "database-backup"
  | "stamp"
  | "calendar-clock"
  | "clipboard-check"
  | "scroll-text"
  | "sprout"
  | "bug"
  | "link-2"
  | "pound-sterling"
  | "receipt"
  | "package"
  | "thermometer"
  | "bell";

export interface AlertVisualMeta {
  icon: AlertIconKey;
  kicker: string;
  actionLabel: string;
  urgent: boolean;
}

/** Human-readable screen names used on Record work banners and fallback alert buttons. */
export const placeNames: Record<string, string> = {
  get record() {
    return i18n.m.home.needs.placeNames.record;
  },
  get data() {
    return i18n.m.home.needs.placeNames.data;
  },
  get nursery() {
    return i18n.m.home.needs.placeNames.nursery;
  },
  get register() {
    return i18n.m.home.needs.placeNames.register;
  },
  get consignments() {
    return i18n.m.nav.pages.consignments;
  },
  get plants() {
    return i18n.m.home.needs.placeNames.plants;
  },
  get climate() {
    return i18n.m.home.needs.placeNames.climate;
  },
  get invoices() {
    return i18n.m.home.needs.placeNames.invoices;
  },
  get production() {
    return i18n.m.home.needs.placeNames.production;
  },
  get "seed-stock"() {
    return i18n.m.home.needs.placeNames["seed-stock"];
  },
  get jobs() {
    return i18n.m.home.needs.placeNames.jobs;
  },
  get costs() {
    return i18n.m.home.needs.placeNames.costs;
  },
  get resolve() {
    return i18n.m.home.needs.placeNames.resolve;
  },
};

/** Where an alert's action button takes you. Crop health checks open the check wizard directly. */
export function alertDestination(alert: Alert): string {
  return alert.kind === "CropHealthCheckDue" ? "health-check" : alert.where;
}

/** The card's visual level: rose for a problem, warm amber when a date is coming or gone, calm linen for tidying up. */
export function levelClass(alert: Alert): string {
  return alert.level === "Problem"
    ? "level-problem"
    : alert.level === "Soon"
      ? "level-soon"
      : "level-tidy";
}

/** Semantic icon, domain kicker, task-specific button text and urgency grouping for one alert. */
export function alertMeta(alert: Alert): AlertVisualMeta {
  const urgent = alert.level === "Problem" || alert.level === "Soon";
  const k = i18n.m.home.needs.kickers;
  const a = i18n.m.home.needs.actions;
  switch (alert.kind) {
    case "Refused":
      return {
        icon: "triangle-alert",
        kicker: k.syncIssue,
        actionLabel: a.reviewUnsaved,
        urgent,
      };
    case "BackupsStopped":
      return {
        icon: "database-backup",
        kicker: k.backups,
        actionLabel: a.checkBackups,
        urgent,
      };
    case "PlantHealthHold":
      return {
        icon: "triangle-alert",
        kicker: k.plantHealth,
        actionLabel: a.viewHeldTrays,
        urgent,
      };
    case "ConsignmentPassportMissing":
      return {
        icon: "scroll-text",
        kicker: k.plantHealth,
        actionLabel: a.openConsignments,
        urgent,
      };
    case "OperatorRegistrationMissing":
      return {
        icon: alert.level === "Problem" ? "stamp" : "calendar-clock",
        kicker: k.plantHealth,
        actionLabel: a.updateNurseryDetails,
        urgent,
      };
    case "Authorisation":
      return {
        icon: "calendar-clock",
        kicker: k.plantHealth,
        actionLabel: a.updateRenewalDate,
        urgent,
      };
    case "CropHealthCheckDue":
      return {
        icon: "clipboard-check",
        kicker: k.plantHealth,
        actionLabel: a.checkPlantHealth,
        urgent,
      };
    case "SeedPassportMissing":
      return {
        icon: "scroll-text",
        kicker: k.passports,
        actionLabel: a.recordPassports,
        urgent,
      };
    case "BotanicalNamesMissing":
      return {
        icon: "sprout",
        kicker: k.passports,
        actionLabel: a.addBotanicalNames,
        urgent,
      };
    case "XylellaChecksMissing":
      return {
        icon: "bug",
        kicker: k.plantHealth,
        actionLabel: a.checkXylella,
        urgent,
      };
    case "SeedSowBy":
      return {
        icon: "calendar-clock",
        kicker: k.seedStore,
        actionLabel: a.checkSeedStore,
        urgent,
      };
    case "JobsLate":
      return {
        icon: "calendar-clock",
        kicker: k.jobs,
        actionLabel: a.viewLateJobs,
        urgent,
      };
    case "JobsDue":
      return {
        icon: "clipboard-check",
        kicker: k.jobs,
        actionLabel: a.openRecordWork,
        urgent,
      };
    case "BatchProvenanceGap":
      return {
        icon: "link-2",
        kicker: k.traceability,
        actionLabel: a.linkSeedAndInvoices,
        urgent,
      };
    case "BatchesNoCost":
      return {
        icon: "pound-sterling",
        kicker: k.costs,
        actionLabel: a.fillInCosts,
        urgent,
      };
    case "InvoicesOverdue":
      return {
        icon: "receipt",
        kicker: k.invoices,
        actionLabel: a.viewOverdueInvoices,
        urgent,
      };
    case "NotCountedLong":
      return {
        icon: "sprout",
        kicker: k.production,
        actionLabel: a.countSeedlings,
        urgent,
      };
    case "ReadyTooLong":
      return {
        icon: "package",
        kicker: k.production,
        actionLabel: a.reviewReadyTrays,
        urgent,
      };
    case "SeedDetailsMissing":
      return {
        icon: "package",
        kicker: k.seedStore,
        actionLabel: a.checkSeedPackets,
        urgent,
      };
    case "ClimateFrost":
    case "ClimateHot":
    case "ClimateStale":
      return {
        icon: "thermometer",
        kicker: k.climate,
        actionLabel: a.openClimate,
        urgent,
      };
    default:
      return {
        icon: "bell",
        kicker: k.other,
        actionLabel: i18n.t(i18n.m.home.jobsDue.goTo, {
          place: placeNames[alert.where] ?? alert.where,
        }),
        urgent,
      };
  }
}

/**
 * Alert keys already summarised in Record work's plant health compliance bar, so the owner isn't shown the same
 * passport duties twice on the same screen.
 */
export function complianceCoveredAlertKeys(
  items: ReadonlyArray<{ id?: string | null; kind?: string | null }>,
): Set<string> {
  const covered = new Set<string>();
  for (const item of items) {
    if (
      item.id === "reg-missing" ||
      item.id === "auth-unconfirmed" ||
      item.id === "auth-confirm-legacy"
    ) {
      covered.add("OperatorRegistrationMissing:Problem");
    } else if (item.id === "auth-overdue") {
      covered.add("Authorisation:Problem");
    } else if (item.kind === "Hold" || item.id?.startsWith("hold-")) {
      covered.add("PlantHealthHold");
    } else if (item.kind === "ConsignmentPassport") {
      covered.add("ConsignmentPassportMissing");
    } else if (item.kind === "ReceivedPassport") {
      covered.add("SeedPassportMissing");
    } else if (item.kind === "BotanicalNames") {
      covered.add("BotanicalNamesMissing");
    } else if (item.kind === "Xylella") {
      covered.add("XylellaChecksMissing");
    } else if (item.kind === "Provenance") {
      covered.add("BatchProvenanceGap");
    }
  }
  return covered;
}

/** Alert keys already summarised in Record work's staff plant health bar. */
export function staffComplianceCoveredAlertKeys(health: {
  activeHolds: ReadonlyArray<unknown>;
  duePlacesCount: number | string;
}): Set<string> {
  const covered = new Set<string>();
  if (health.activeHolds.length > 0) covered.add("PlantHealthHold");
  if (Number(health.duePlacesCount) > 0) covered.add("CropHealthCheckDue");
  return covered;
}

/** Empty covered-alert set, kept outside Svelte components so lint stays clean. */
export const noCoveredAlerts: ReadonlySet<string> = new Set();

/**
 * The items to show on Record work: jobs due, stopped backups, and any plant health duties already summarised in the
 * compliance bar are left out here, because Record work already shows them in their own cards.
 */
export function forRecordWork(
  alerts: Alert[],
  coveredByComplianceBar?: ReadonlySet<string>,
): Alert[] {
  return alerts.filter((alert) => {
    if (alert.kind === "JobsDue" || alert.kind === "BackupsStopped") {
      return false;
    }
    if (
      coveredByComplianceBar &&
      (coveredByComplianceBar.has(alert.kind) ||
        coveredByComplianceBar.has(`${alert.kind}:${alert.level}`))
    ) {
      return false;
    }
    return true;
  });
}

/**
 * Something for the owner to fill in once, or renew before long, rather than a risk to the plants today. It waits
 * below the day's jobs. A renewal date that has already passed is a risk, so that one stays at the top.
 */
export const isSetupNotice = (alert: Alert) =>
  alert.kind === "OperatorRegistrationMissing" ||
  (alert.kind === "Authorisation" && alert.level !== "Problem");

/** Whether an alert belongs above the day's jobs: a hold, frost, or anything else that can't wait. */
export const isUrgent = (alert: Alert) =>
  !isSetupNotice(alert) &&
  (alert.level === "Problem" ||
    (alert.level === "Soon" &&
      (alert.kind.startsWith("Climate") ||
        alert.kind === "PlantHealthHold" ||
        alert.kind === "OperatorRegistrationMissing" ||
        alert.kind === "Authorisation" ||
        alert.kind === "CropHealthCheckDue" ||
        alert.kind === "XylellaChecksMissing")));

/** Work recorded on this device that the server refused, as an item of its own, first in the list. */
export function withRefused(alerts: Alert[], refused: number): Alert[] {
  if (refused === 0) {
    return alerts;
  }

  return [
    {
      kind: "Refused",
      title: i18n.plural(i18n.m.home.needs.refusedTitle, refused),
      why: i18n.plural(i18n.m.home.needs.refusedWhy, refused),
      where: "record",
      count: refused,
      level: "Problem",
    },
    ...alerts,
  ];
}

/** The bell's name, which carries the number, so the badge itself isn't read out. */
export function bellName(count: number): string {
  return i18n.plural(i18n.m.home.needs.bellName, count);
}

/** The number on the bell: nothing at nought, and "9+" above nine (the bell's name still gives the true number). */
export function badgeText(count: number): string {
  return count === 0 ? "" : count > 9 ? "9+" : String(count);
}

/**
 * What to say when the list grows while the app is open: the new item if there's one, or how many more. Nothing is
 * said on first loading, when the bell's name already says it, nor when the list shrinks.
 */
export function announcement(
  before: Alert[] | null,
  after: Alert[],
): string | null {
  if (before === null || after.length <= before.length) {
    return null;
  }

  const known = new Set(before.map((alert) => alert.kind));
  const added = after.filter((alert) => !known.has(alert.kind));

  return added.length === 1
    ? i18n.t(i18n.m.home.needs.announcementOne, { title: added[0].title })
    : i18n.plural(
        i18n.m.home.needs.announcementMany,
        added.length || after.length - before.length,
      );
}
