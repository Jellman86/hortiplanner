import { describe, expect, it } from "vitest";
import {
  countWords,
  csvLink,
  operatorSentences,
  receivedStatus,
  spanSentence,
} from "./register";

describe("the plant health register", () => {
  it("says the nursery's registration and authorisation as sentences", () => {
    expect(
      operatorSentences({
        nurseryName: "Croft View Nursery",
        registrationNumber: "123456",
        authorisationRenewsOn: "2027-04-01",
      }),
    ).toEqual([
      "Croft View Nursery is registered as a plant health professional operator with the number 123456.",
      "Its authorisation to issue plant passports renews on 1 April 2027.",
    ]);
  });

  it("says what isn't recorded and where to add it", () => {
    expect(
      operatorSentences({
        nurseryName: null,
        registrationNumber: null,
        authorisationRenewsOn: null,
      }),
    ).toEqual([
      "The nursery's plant health registration number isn't recorded yet. Please add it under Settings, Nursery details.",
      "The date its authorisation to issue plant passports renews isn't recorded yet. Please add it under Settings, Nursery details.",
    ]);
  });

  it("counts in words and links each CSV to the dates shown", () => {
    expect(countWords(0, "passport", "passports")).toBe("no passports");
    expect(countWords(1, "passport", "passports")).toBe("1 passport");
    expect(countWords(4, "examination", "examinations")).toBe("4 examinations");
    expect(csvLink("issued", "2023-12-04", "2026-12-04")).toBe(
      "/api/passport-register/issued.csv?from=2023-12-04&to=2026-12-04",
    );
    expect(spanSentence("2023-12-04", "2026-12-04")).toContain(
      "from 4 December 2023 to 4 December 2026",
    );
    expect(receivedStatus("NoLongerValid")).toBe("No longer valid");
  });
});
