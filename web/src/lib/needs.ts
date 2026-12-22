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
  record: "Record work",
  data: "Data and backups",
  nursery: "Nursery details",
  register: "Plant health register",
  plants: "Plants",
  climate: "Climate",
  invoices: "Invoices",
  production: "Production",
  "seed-stock": "Seed store",
  jobs: "Jobs",
  costs: "Costs to fill in",
  resolve: "Missing details",
};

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
  switch (alert.kind) {
    case "Refused":
      return {
        icon: "triangle-alert",
        kicker: "Sync issue",
        actionLabel: "Review unsaved work",
        urgent,
      };
    case "BackupsStopped":
      return {
        icon: "database-backup",
        kicker: "Backups",
        actionLabel: "Check backups",
        urgent,
      };
    case "PlantHealthHold":
      return {
        icon: "triangle-alert",
        kicker: "Plant health",
        actionLabel: "View held trays",
        urgent,
      };
    case "OperatorRegistrationMissing":
      return {
        icon: alert.level === "Problem" ? "stamp" : "calendar-clock",
        kicker: "Plant health",
        actionLabel: "Update nursery details",
        urgent,
      };
    case "Authorisation":
      return {
        icon: "calendar-clock",
        kicker: "Plant health",
        actionLabel: "Update renewal date",
        urgent,
      };
    case "CropHealthCheckDue":
      return {
        icon: "clipboard-check",
        kicker: "Plant health",
        actionLabel: "Check plant health",
        urgent,
      };
    case "SeedPassportMissing":
      return {
        icon: "scroll-text",
        kicker: "Passports",
        actionLabel: "Record passports",
        urgent,
      };
    case "BotanicalNamesMissing":
      return {
        icon: "sprout",
        kicker: "Passports",
        actionLabel: "Add botanical names",
        urgent,
      };
    case "XylellaChecksMissing":
      return {
        icon: "bug",
        kicker: "Plant health",
        actionLabel: "Check Xylella hosts",
        urgent,
      };
    case "SeedSowBy":
      return {
        icon: "calendar-clock",
        kicker: "Seed store",
        actionLabel: "Check seed store",
        urgent,
      };
    case "JobsLate":
      return {
        icon: "calendar-clock",
        kicker: "Jobs",
        actionLabel: "View late jobs",
        urgent,
      };
    case "JobsDue":
      return {
        icon: "clipboard-check",
        kicker: "Jobs",
        actionLabel: "Open Record work",
        urgent,
      };
    case "BatchProvenanceGap":
      return {
        icon: "link-2",
        kicker: "Traceability",
        actionLabel: "Link seed lots and invoices",
        urgent,
      };
    case "BatchesNoCost":
      return {
        icon: "pound-sterling",
        kicker: "Costs",
        actionLabel: "Fill in costs",
        urgent,
      };
    case "InvoicesOverdue":
      return {
        icon: "receipt",
        kicker: "Invoices",
        actionLabel: "View overdue invoices",
        urgent,
      };
    case "NotCountedLong":
      return {
        icon: "sprout",
        kicker: "Production",
        actionLabel: "Count seedlings",
        urgent,
      };
    case "ReadyTooLong":
      return {
        icon: "package",
        kicker: "Production",
        actionLabel: "Review ready trays",
        urgent,
      };
    case "SeedDetailsMissing":
      return {
        icon: "package",
        kicker: "Seed store",
        actionLabel: "Check seed packets",
        urgent,
      };
    case "ClimateFrost":
    case "ClimateHot":
    case "ClimateStale":
      return {
        icon: "thermometer",
        kicker: "Climate",
        actionLabel: "Open Climate",
        urgent,
      };
    default:
      return {
        icon: "bell",
        kicker: "Other",
        actionLabel: `Go to ${placeNames[alert.where] ?? alert.where}`,
        urgent,
      };
  }
}

/**
 * The items to show on Record work: jobs due and stopped backups are left out there, because Record work shows them
 * itself, as the jobs to tick off and the red card about the backups.
 */
export function forRecordWork(alerts: Alert[]): Alert[] {
  return alerts.filter(
    (alert) => alert.kind !== "JobsDue" && alert.kind !== "BackupsStopped",
  );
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
        alertMeta(alert).kicker === "Plant health")));

/** Work recorded on this device that the server refused, as an item of its own, first in the list. */
export function withRefused(alerts: Alert[], refused: number): Alert[] {
  if (refused === 0) {
    return alerts;
  }

  const one = refused === 1;
  return [
    {
      kind: "Refused",
      title: one
        ? "1 thing you recorded couldn't be saved"
        : `${refused} things you recorded couldn't be saved`,
      why: one
        ? "It's still on this device. You can try it again, or forget it, from Record work."
        : "They're still on this device. You can try each one again, or forget it, from Record work.",
      where: "record",
      count: refused,
      level: "Problem",
    },
    ...alerts,
  ];
}

/** The bell's name, which carries the number, so the badge itself isn't read out. */
export function bellName(count: number): string {
  return count === 0
    ? "Needs a look, nothing just now"
    : count === 1
      ? "Needs a look, 1 thing"
      : `Needs a look, ${count} things`;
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
    ? `Something new needs a look: ${added[0].title}.`
    : `${added.length || after.length - before.length} more things need a look.`;
}
