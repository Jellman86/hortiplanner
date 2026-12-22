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
    return "Ready for inspection";
  }

  const total = todoActionCount(report);
  return total === 1
    ? "1 thing to do before inspection"
    : `${total} things to do before inspection`;
}

/**
 * The checks that stay in view while the checklist is closed: trays on hold or overdue a check. The registration has a
 * card of its own on the register, and the rest are counted in the headline.
 */
export function urgentChecks(
  report: InspectionReadinessReport,
): InspectionCheck[] {
  return report.checks.filter(
    (check) => check.key === "health-examinations" && check.status !== "Pass",
  );
}

export function checkStatusLabel(status: string): string {
  switch (status) {
    case "Pass":
      return "Ready";
    case "Warn":
      return "Worth checking";
    case "Fail":
      return "Action needed";
    default:
      return status;
  }
}

export function whereButtonLabel(where: string): string {
  switch (where) {
    case "nursery":
      return "Nursery details";
    case "plants":
      return "Plants";
    case "seed-stock":
      return "Seed store";
    case "lifecycles":
      return "Production";
    case "purchases":
      return "Purchases";
    case "register":
      return "Examinations";
    default:
      return "Open section";
  }
}

export function deliveryKindLabel(kind: string): string {
  switch (kind) {
    case "Test":
      return "Test email";
    case "InspectionReadiness":
      return "Inspection checklist";
    case "AlertDigest":
      return "Alert digest";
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
