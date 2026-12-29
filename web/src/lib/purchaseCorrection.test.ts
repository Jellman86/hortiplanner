import { describe, expect, it } from "vitest";
import { correctionProblem } from "./purchaseCorrection";

describe("correctionProblem", () => {
  it("explains when the purchase was already changed or voided", () => {
    expect(correctionProblem(404)).toBe(
      "This supplier invoice has been changed or voided since you opened it, so your changes weren't saved. Please find it in the list and choose Change again if it still needs correcting.",
    );
  });

  it("gives each 409 refusal reason its own plain-English message", () => {
    const reasons = [
      "BatchLineRemoved",
      "BatchLineNotPlants",
      "BatchLocksHeader",
      "IdInUse",
    ] as const;

    const messages = reasons.map((reason) => correctionProblem(409, reason));
    expect(new Set(messages).size).toBe(reasons.length);
    for (const message of messages) {
      expect(message).toMatch(/\.$/);
    }

    expect(correctionProblem(409, "BatchLineRemoved")).toContain("removed");
    expect(correctionProblem(409, "BatchLineNotPlants")).toContain("sundries");
    expect(correctionProblem(409, "BatchLocksHeader")).toContain(
      "supplier and date",
    );
    expect(correctionProblem(409, "IdInUse")).toContain("sent already");
    expect(
      correctionProblem(
        409,
        "SeedStockBelowUsed",
        'Seed from "Tomato" has already used 2 packets.',
      ),
    ).toBe('Seed from "Tomato" has already used 2 packets.');
    expect(correctionProblem(409, "SeedStockBelowUsed")).toContain(
      "already been sown",
    );
  });

  it("handles an unknown 409 reason and a 400", () => {
    expect(correctionProblem(409, "SomethingElse")).toContain(
      "couldn't be changed",
    );
    expect(correctionProblem(400)).toBe(
      "Please check the supplier, date and amounts.",
    );
  });
});
