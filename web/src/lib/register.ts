import { plainDay } from "./vatRates";
import type { Schemas } from "./types";

export type Register = Schemas["PassportRegister"];
export type RegisterOperator = Schemas["RegisterOperator"];

/** The nursery's plant health registration, as sentences an inspector can read at a glance. */
export function operatorSentences(operator: RegisterOperator): string[] {
  const who = operator.nurseryName?.trim() || "The nursery";
  const sentences = [
    operator.registrationNumber?.trim()
      ? `${who} is registered as a plant health professional operator with the number ${operator.registrationNumber.trim()}.`
      : `${who}'s plant health registration number isn't recorded yet. Please add it under Settings, Nursery details.`,
  ];

  sentences.push(
    operator.authorisationRenewsOn
      ? `Its authorisation to issue plant passports renews on ${plainDay(operator.authorisationRenewsOn)}.`
      : "The date its authorisation to issue plant passports renews isn't recorded yet. Please add it under Settings, Nursery details.",
  );

  return sentences;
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
  return `This shows what was issued, received and examined from ${plainDay(from)} to ${plainDay(to)}. Issued passports must be kept for three years, which is how far back it looks unless you change the dates.`;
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

const statusWords: Record<Schemas["ReceivedPassportStatus"], string> = {
  Held: "Held",
  UsedUp: "Used up",
  NoLongerValid: "No longer valid",
};

export const receivedStatus = (status: Schemas["ReceivedPassportStatus"]) =>
  statusWords[status] ?? status;
