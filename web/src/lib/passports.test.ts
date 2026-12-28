import { describe, expect, it } from "vitest";
import {
  certificateChangeWords,
  certificateProblem,
  issueHint,
  passportProblems,
} from "./passports";

describe("passportProblems", () => {
  it("explains each refusal", () => {
    expect(passportProblems(409, "NotExamined")).toMatch(/Examine/);
    expect(passportProblems(409, "AuthorisationUnconfirmed")).toMatch(
      /authorisation is current/,
    );
    expect(passportProblems(409, "TooMany")).toMatch(/that many/);
    expect(passportProblems(409, "Changed")).toMatch(/Part D has changed/);
    expect(passportProblems(400)).toMatch(/where the plants are going/);
    expect(passportProblems(409, "AlreadySent")).toMatch(
      /These plants never went/,
    );
  });
});

describe("phytosanitary certificates", () => {
  it("explains why one wasn't saved", () => {
    expect(certificateProblem(400)).toMatch(/number and date/);
    expect(certificateProblem(409, "ReasonNeeded")).toMatch(
      /already recorded here/,
    );
    expect(certificateProblem(409, "NoCertificate")).toMatch(
      /already been removed/,
    );
  });

  it("says who changed one, and why", () => {
    const words = certificateChangeWords({
      previousNumber: "NL-1",
      previousDate: null,
      newNumber: null,
      newDate: null,
      reason: "Wrong packet",
      changedAt: "2026-12-20T10:00:00Z",
      changedBy: null,
    });
    expect(words).toMatch(/^Someone removed certificate NL-1, /);
    expect(words).toMatch(/Reason: Wrong packet$/);
  });
});

describe("issueHint", () => {
  const ready = {
    examined: true,
    issuedTo: "Hilltop",
    quantity: 10,
    available: 40,
    blocked: false,
  };

  it("is empty once everything is done", () => {
    expect(issueHint(ready)).toBe("");
  });

  it("says what's still needed", () => {
    expect(issueHint({ ...ready, examined: false, issuedTo: " " })).toBe(
      "To issue it, say where the plants are going and tick that you've examined them.",
    );
    expect(issueHint({ ...ready, quantity: 41 })).toMatch(/between 1 and 40/);
    expect(
      issueHint({
        ...ready,
        authorisationNeedsConfirmation: true,
        authorisationConfirmed: false,
      }),
    ).toBe("To issue it, confirm your authorisation is current.");
    expect(
      issueHint({
        ...ready,
        authorisationNeedsConfirmation: true,
        authorisationConfirmed: true,
      }),
    ).toBe("");
  });
});
