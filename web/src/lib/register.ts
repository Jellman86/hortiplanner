import { addDays, isoDay } from "./days";
import { i18n, ukIsoDay } from "./i18n";
import { plainDay } from "./vatRates";
import type { Schemas } from "./types";

export type Register = Schemas["PassportRegister"];
export type RegisterOperator = Schemas["RegisterOperator"];

export type OperatorAuthorisationState = {
  kind: "authorised" | "attention";
  label: string;
};

/**
 * Legal column headings for the APHA plant health register tables.
 * Kept verbatim in UK English for statutory inspections and printed register copies.
 */
export const registerLegalColumns = {
  issued: {
    caption: "Passports issued",
    issued: "Issued",
    sent: "Sent",
    to: "To",
    quantity: "Quantity",
    plantAndPartA: "Plant and Part A",
    partsBcd: "B · C · D",
    examined: "Examined",
    boughtFrom: "Bought from",
    batch: "Batch",
  },
  received: {
    caption: "Passports received",
    received: "Received",
    supplier: "Supplier",
    plantAndPartA: "Plant and Part A",
    partsBcde: "B · C · D · E",
    howItStands: "How it stands",
    batch: "Batch",
  },
  phyto: {
    caption: "Phytosanitary certificates (direct imports)",
    certificateDate: "Certificate date",
    certificateNumber: "Certificate number",
    supplier: "Supplier",
    plant: "Plant",
    origin: "Origin",
    batch: "Batch",
  },
  examinations: {
    caption: "Examinations",
    examined: "Examined",
    tray: "Tray",
    batchesInTray: "Batches in the tray",
    by: "By",
    findings: "Findings",
    why: "Why",
  },
} as const;

/** Summarises whether the nursery's APHA registration and passport authorisation are ready for inspection. */
export function operatorAuthorisationState(
  operator: RegisterOperator,
  todayIso = isoDay(new Date()),
): OperatorAuthorisationState {
  const status = i18n.m.compliance.register.status;
  if (!operator.registrationNumber?.trim()) {
    return { kind: "attention", label: status.regMissing };
  }

  if (
    operator.passportAuthorisationStatus &&
    operator.passportAuthorisationStatus !== "Yes"
  ) {
    return { kind: "attention", label: status.authUnconfirmed };
  }

  if (!operator.authorisationRenewsOn) {
    return { kind: "attention", label: status.renewalNotRecorded };
  }

  if (operator.authorisationRenewsOn < todayIso) {
    return { kind: "attention", label: status.renewalOverdue };
  }

  if (operator.authorisationRenewsOn <= addDays(todayIso, 60)) {
    return { kind: "attention", label: status.renewalDueSoon };
  }

  return { kind: "authorised", label: status.authorised };
}

export type RegisterDatePreset = {
  key: "three-years" | "this-year" | "ninety-days";
  label: string;
  from: string;
  to: string;
};

/** Standard inspection spans: the statutory three-year lookback, the current calendar year, and the last 90 days. */
export function registerDatePresets(today = new Date()): RegisterDatePreset[] {
  const to = isoDay(today);
  const threeYearsAgo = new Date(
    today.getFullYear() - 3,
    today.getMonth(),
    today.getDate(),
  );
  const presets = i18n.m.compliance.register.presets;

  return [
    {
      key: "three-years",
      label: presets.threeYears,
      from: isoDay(threeYearsAgo),
      to,
    },
    {
      key: "this-year",
      label: presets.thisYear,
      from: `${today.getFullYear()}-01-01`,
      to,
    },
    {
      key: "ninety-days",
      label: presets.ninetyDays,
      from: addDays(to, -90),
      to,
    },
  ];
}

/** The nursery's plant health registration, as sentences an inspector can read at a glance. */
export function operatorSentences(operator: RegisterOperator): string[] {
  const copy = i18n.m.compliance.register.operatorSentences;
  const name = operator.nurseryName?.trim();
  const sentences = [
    operator.registrationNumber?.trim()
      ? i18n.t(copy.registered, {
          who: name || i18n.m.compliance.whereWeStand.theNursery,
          number: operator.registrationNumber.trim(),
        })
      : i18n.t(copy.regMissing, { who: name || copy.theNursery }),
  ];

  if (
    operator.passportAuthorisationStatus &&
    operator.passportAuthorisationStatus !== "Yes"
  ) {
    sentences.push(copy.authUnconfirmed);
  } else {
    sentences.push(
      operator.authorisationRenewsOn
        ? i18n.t(copy.renewsOn, {
            day: plainDay(operator.authorisationRenewsOn),
          })
        : copy.renewalMissing,
    );
  }

  return sentences;
}

/** Plain label for why an examination entry appears in the register. */
export function examinationKindLabel(
  kind: string | null | undefined,
  forPassport: boolean,
): string {
  const copy = i18n.m.compliance.register.examinationKind;
  switch (kind) {
    case "Passport":
      return copy.passport;
    case "HoldPlaced":
      return copy.holdPlaced;
    case "HoldCleared":
      return copy.holdCleared;
    case "HoldMistake":
      return copy.holdMistake;
    case "AphaReported":
      return copy.aphaReported;
    default:
      return forPassport ? copy.passport : copy.healthCheck;
  }
}

/** How many of something, said as a whole phrase: "1 passport", "3 passports", "no passports". */
export function countWords(count: number, one: string, many: string) {
  return count === 0
    ? `no ${many}`
    : count === 1
      ? `1 ${one}`
      : `${count} ${many}`;
}

/** The register's span, for its introduction. */
export function spanSentence(from: string, to: string) {
  return i18n.t(i18n.m.compliance.register.spanSentence, {
    from: plainDay(from),
    to: plainDay(to),
  });
}

/** A CSV download for a section, carrying the dates being shown. */
export function csvLink(
  section: "issued" | "received" | "examinations",
  from: string,
  to: string,
) {
  const query = new URLSearchParams({ from, to });
  return `/api/passport-register/${section}.csv?${query}`;
}

export const receivedStatus = (status: Schemas["ReceivedPassportStatus"]) =>
  i18n.m.compliance.register.receivedStatus[status] ?? status;

export type RegisterDayGroup<T> = {
  day: string;
  items: T[];
};

/** Extracts a UK YYYY-MM-DD day key from either an ISO date (YYYY-MM-DD) or an ISO timestamp. */
export function registerDayKey(dateOrMoment: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateOrMoment)) {
    return dateOrMoment;
  }
  const parsed = new Date(dateOrMoment);
  return Number.isNaN(parsed.getTime()) ? dateOrMoment : ukIsoDay(parsed);
}

/** Groups register entries by calendar day while keeping each day's and item's original order. */
export function groupRegisterByDay<T>(
  items: readonly T[],
  getDay: (item: T) => string,
): RegisterDayGroup<T>[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const day = registerDayKey(getDay(item));
    const list = groups.get(day);
    if (list) list.push(item);
    else groups.set(day, [item]);
  }
  return Array.from(groups, ([day, grouped]) => ({ day, items: grouped }));
}
