import { i18n } from "./i18n";
import type { Schemas } from "./types";

export type InspectionReadinessReport = Schemas["InspectionReadinessReport"];
export type InspectionCheck = Schemas["InspectionCheck"];
export type InspectionCheckItem = Schemas["InspectionCheckItem"];
export type EmailSettings = Schemas["EmailSettingsResponse"];
export type EmailDelivery = Schemas["EmailDeliveryItem"];
export type KnownRecipient = Schemas["KnownEmailRecipient"];
export type EmailSentResponse = Schemas["EmailSentResponse"];

const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export function isInspectionReport(
  value: unknown,
): value is InspectionReadinessReport {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof (value as InspectionReadinessReport).overallStatus === "string" &&
    Array.isArray((value as InspectionReadinessReport).checks)
  );
}

export function isEmailSettings(value: unknown): value is EmailSettings {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof (value as EmailSettings).configured === "boolean" &&
    Array.isArray((value as EmailSettings).recentDeliveries)
  );
}

/** Splits comma, semicolon or line-separated email addresses into validated unique and invalid lists. */
export function parseEmailList(raw: string): {
  valid: string[];
  invalid: string[];
} {
  const valid: string[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();

  for (const part of raw.split(/[,;\r\n]+/)) {
    const trimmed = part.trim();
    if (!trimmed) {
      continue;
    }

    if (emailPattern.test(trimmed)) {
      const lower = trimmed.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        valid.push(trimmed);
      }
    } else {
      invalid.push(trimmed);
    }
  }

  return { valid, invalid };
}

/** Adds an email address to an existing comma-separated field if not already listed. */
export function appendRecipient(current: string, address: string): string {
  const trimmed = address.trim();
  if (!trimmed) {
    return current;
  }

  const { valid, invalid } = parseEmailList(current);
  const existing = new Set([...valid, ...invalid].map((x) => x.toLowerCase()));
  if (existing.has(trimmed.toLowerCase())) {
    return current;
  }

  const tokens = current
    .split(/[,;\r\n]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  tokens.push(trimmed);
  return tokens.join(", ");
}

export function todoActionCount(report: InspectionReadinessReport): number {
  return report.checks
    .filter((check) => check.status !== "Pass")
    .reduce((sum, check) => sum + Math.max(1, Number(check.count) || 0), 0);
}

export function overallHeadline(report: InspectionReadinessReport): string {
  if (report.overallStatus === "Ready") {
    return i18n.m.compliance.inspection.overallReady;
  }

  const total = todoActionCount(report);
  return i18n.plural(i18n.m.compliance.inspection.thingsToLookAt, total);
}

/**
 * The checks that stay in view while the checklist is closed: holds, missing consignment passports or overdue checks.
 */
export function urgentChecks(
  report: InspectionReadinessReport,
): InspectionCheck[] {
  return report.checks.filter(
    (check) =>
      (check.key === "plant-health-holds" ||
        check.key === "consignment-passports" ||
        check.key === "health-examinations") &&
      check.status !== "Pass",
  );
}

export function checkStatusLabel(status: string): string {
  switch (status) {
    case "Pass":
      return i18n.m.compliance.inspection.status.pass;
    case "Warn":
      return i18n.m.compliance.inspection.status.warn;
    case "Fail":
      return i18n.m.compliance.inspection.status.fail;
    default:
      return status;
  }
}

export function checkBasisLabel(
  check: Pick<InspectionCheck, "basis" | "priority">,
): string {
  switch (check.basis) {
    case "Law":
      return i18n.m.compliance.inspection.basis.law;
    case "Suggestion":
      return i18n.m.compliance.inspection.basis.suggestion;
    case "GoodPractice":
      return i18n.m.compliance.inspection.basis.goodPractice;
    default:
      return check.priority === "Required"
        ? i18n.m.compliance.inspection.basis.law
        : i18n.m.compliance.inspection.basis.goodPractice;
  }
}

export function whereButtonLabel(where: string): string {
  switch (where) {
    case "nursery":
      return i18n.m.compliance.inspection.where.nursery;
    case "plants":
      return i18n.m.compliance.inspection.where.plants;
    case "seed-stock":
      return i18n.m.compliance.inspection.where.seedStock;
    case "lifecycles":
      return i18n.m.compliance.inspection.where.lifecycles;
    case "purchases":
      return i18n.m.compliance.inspection.where.purchases;
    case "consignments":
      return i18n.m.compliance.inspection.where.consignments;
    case "register":
      return i18n.m.compliance.inspection.where.register;
    default:
      return i18n.m.compliance.inspection.where.fallback;
  }
}

export function deliveryKindLabel(kind: string): string {
  switch (kind) {
    case "Test":
      return i18n.m.compliance.inspection.deliveryKind.test;
    case "InspectionReadiness":
      return i18n.m.compliance.inspection.deliveryKind.inspectionReadiness;
    case "AlertDigest":
      return i18n.m.compliance.inspection.deliveryKind.alertDigest;
    case "PlantHealthHold":
      return i18n.m.compliance.inspection.deliveryKind.plantHealthHold;
    default:
      return kind;
  }
}

export function emailPreviewGroups(
  report: InspectionReadinessReport,
  includeOptionalTidying: boolean,
): {
  requiredTodo: InspectionCheck[];
  optionalTodo: InspectionCheck[];
  alreadyGood: InspectionCheck[];
} {
  return {
    requiredTodo: report.checks.filter(
      (check) => check.priority === "Required" && check.status !== "Pass",
    ),
    optionalTodo: includeOptionalTidying
      ? report.checks.filter(
          (check) =>
            check.priority === "Recommended" && check.status !== "Pass",
        )
      : [],
    alreadyGood: report.checks.filter((check) => check.status === "Pass"),
  };
}
