import { dayLabel, momentLabel } from "./dates";
import { formatList, i18n } from "./i18n";
import type { Schemas } from "./types";

function joinConjunction(items: string[]): string {
  return formatList(items, i18n.locale);
}

/** Why a passport wasn't issued, in words, from the server's answer. */
export function passportProblems(status: number, problem?: string): string {
  const copy = i18n.m.compliance.passports.problems;
  switch (problem) {
    case "NotExamined":
      return copy.notExamined;
    case "AuthorisationUnconfirmed":
      return copy.authorisationUnconfirmed;
    case "MissingReceivedPassportUnconfirmed":
      return copy.missingReceivedPassportUnconfirmed;
    case "AlreadyVoided":
      return copy.alreadyVoided;
    case "AlreadySent":
      return i18n.m.compliance.consignments.problems.alreadySent;
    case "TooMany":
      return copy.tooMany;
    case "Changed":
      return copy.changed;
    case "CannotIssue":
      return copy.cannotIssue;
    default:
      return status === 400 ? copy.badRequest : copy.generic;
  }
}

/** Why a phytosanitary certificate wasn't saved, changed or taken off, in words. */
export function certificateProblem(status: number, problem?: string): string {
  const passports = i18n.m.compliance.passports;
  switch (problem) {
    case "ReasonNeeded":
      return passports.certificate.alreadyRecorded;
    case "NoCertificate":
      return passports.certificate.gone;
    default:
      return status === 400
        ? passports.phytoValidationError
        : i18n.m.compliance.consignments.problems.generic;
  }
}

/** One change to a phytosanitary certificate, in words: which it was, what replaced it, who did it and why. */
export function certificateChangeWords(
  change: Schemas["CertificateChange"],
  now?: Date,
): string {
  const copy = i18n.m.compliance.passports.certificate;
  const named = (number: string | null, date: string | null) =>
    `${number ?? ""}${date ? ` (${dayLabel(date, now)})` : ""}`;
  return [
    i18n.t(change.newNumber ? copy.replaced : copy.removed, {
      by: change.changedBy ?? i18n.m.common.someone,
      before: named(change.previousNumber, change.previousDate),
      after: named(change.newNumber, change.newDate),
      at: momentLabel(change.changedAt),
    }),
    change.reason
      ? i18n.t(i18n.m.compliance.consignments.changeReason, {
          reason: change.reason,
        })
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** What's still needed before a passport can be issued, or empty when it's ready. */
export function issueHint(state: {
  examined: boolean;
  issuedTo: string;
  quantity: number;
  available: number;
  blocked: boolean;
  authorisationNeedsConfirmation?: boolean;
  authorisationConfirmed?: boolean;
  missingReceivedPassportNeedsConfirmation?: boolean;
  missingReceivedPassportConfirmed?: boolean;
}): string {
  const hints = i18n.m.compliance.passports.hints;
  if (state.blocked) {
    return hints.blocked;
  }

  const needed = [
    state.issuedTo.trim() ? "" : hints.needIssuedTo,
    state.examined ? "" : hints.needExamined,
    state.authorisationNeedsConfirmation && !state.authorisationConfirmed
      ? hints.needAuthorisation
      : "",
    state.missingReceivedPassportNeedsConfirmation &&
    !state.missingReceivedPassportConfirmed
      ? hints.needMissingReceived
      : "",
  ].filter(Boolean);

  if (needed.length > 0) {
    return i18n.t(hints.toIssue, { steps: joinConjunction(needed) });
  }

  return state.quantity < 1 || state.quantity > state.available
    ? i18n.t(hints.range, { available: state.available })
    : "";
}
