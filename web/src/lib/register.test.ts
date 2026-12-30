import { describe, expect, it } from "vitest";
import {
  countWords,
  csvLink,
  groupRegisterByDay,
  operatorAuthorisationState,
  operatorSentences,
  receivedStatus,
  registerDatePresets,
  registerDayKey,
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
      "You told us Croft View Nursery is registered as a plant health professional operator with the number 123456.",
      "You told us its authorisation to issue plant passports renews on 1 April 2027.",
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

  it("classifies operator authorisation status for inspection", () => {
    expect(
      operatorAuthorisationState(
        {
          nurseryName: "Croft View Nursery",
          registrationNumber: "123456",
          authorisationRenewsOn: "2027-04-01",
        },
        "2026-12-06",
      ),
    ).toEqual({ kind: "authorised", label: "Authorisation recorded" });

    expect(
      operatorAuthorisationState(
        {
          nurseryName: "Croft View Nursery",
          registrationNumber: "123456",
          authorisationRenewsOn: "2027-01-10",
        },
        "2026-12-06",
      ),
    ).toEqual({ kind: "attention", label: "Renewal due soon" });

    expect(
      operatorAuthorisationState(
        {
          nurseryName: "Croft View Nursery",
          registrationNumber: "123456",
          authorisationRenewsOn: "2026-11-01",
        },
        "2026-12-06",
      ),
    ).toEqual({ kind: "attention", label: "Authorisation renewal overdue" });

    expect(
      operatorAuthorisationState(
        {
          nurseryName: "Croft View Nursery",
          registrationNumber: "123456",
          authorisationRenewsOn: null,
        },
        "2026-12-06",
      ),
    ).toEqual({ kind: "attention", label: "Renewal date not recorded" });

    expect(
      operatorAuthorisationState(
        {
          nurseryName: "Croft View Nursery",
          registrationNumber: null,
          authorisationRenewsOn: "2027-04-01",
        },
        "2026-12-06",
      ),
    ).toEqual({ kind: "attention", label: "Registration number missing" });
  });

  it("builds standard inspection date presets", () => {
    const presets = registerDatePresets(new Date(2026, 11, 6));
    expect(presets).toEqual([
      {
        key: "three-years",
        label: "Last 3 years",
        from: "2023-12-06",
        to: "2026-12-06",
      },
      {
        key: "this-year",
        label: "This year",
        from: "2026-01-01",
        to: "2026-12-06",
      },
      {
        key: "ninety-days",
        label: "Last 90 days",
        from: "2026-09-07",
        to: "2026-12-06",
      },
    ]);
  });

  it("groups register entries by UK calendar day while keeping entry order", () => {
    expect(registerDayKey("2026-11-20")).toBe("2026-11-20");
    // 2026-07-01T23:30:00Z is 00:30 BST (2026-07-02) in UK local time.
    expect(registerDayKey("2026-07-01T23:30:00Z")).toBe("2026-07-02");

    const grouped = groupRegisterByDay(
      [
        { id: "a", at: "2026-11-20" },
        { id: "b", at: "2026-11-20" },
        { id: "c", at: "2026-11-18" },
      ],
      (item) => item.at,
    );
    expect(grouped).toEqual([
      {
        day: "2026-11-20",
        items: [
          { id: "a", at: "2026-11-20" },
          { id: "b", at: "2026-11-20" },
        ],
      },
      {
        day: "2026-11-18",
        items: [{ id: "c", at: "2026-11-18" }],
      },
    ]);
  });
});
