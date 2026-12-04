import { describe, expect, it } from "vitest";
import { promptForSeedPassport } from "./seedPassport";

describe("promptForSeedPassport", () => {
  it("prompts for pepper, chilli and tomato botanical or common names", () => {
    expect(promptForSeedPassport("Capsicum annuum", "Sweet pepper")).toBe(true);
    expect(
      promptForSeedPassport(
        "Solanum lycopersicum",
        "Tomato 'Gardener's Delight'",
      ),
    ).toBe(true);
    expect(promptForSeedPassport("Lycopersicon esculentum", null)).toBe(true);
    expect(promptForSeedPassport(null, "Chilli 'Jalapeno'")).toBe(true);
    expect(promptForSeedPassport(null, "Chilies mixed")).toBe(true);
    expect(promptForSeedPassport(null, "Tomatoes")).toBe(true);
  });

  it("stays quiet for other plants", () => {
    expect(promptForSeedPassport("Lavandula angustifolia", "Lavender")).toBe(
      false,
    );
    expect(promptForSeedPassport("Digitalis purpurea", "Foxglove")).toBe(false);
    expect(promptForSeedPassport(null, null)).toBe(false);
  });
});
