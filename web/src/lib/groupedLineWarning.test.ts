import { describe, expect, it } from "vitest";
import { GROUPED_LINE_WARNING, groupedLineWarning } from "./groupedLineWarning";

describe("groupedLineWarning", () => {
  it.each([
    ["seeds mixed varieties see receipt", "Seed"],
    ["a group of seeds", "Seed"],
    ["group of seeds", "Seed"],
    ["mixed seeds", "Seed"],
    ["assorted seeds", "Seed"],
    ["various seeds", "Seed"],
    ["various plants", "Plants"],
    ["seed bundle", "Seed"],
    ["seed collection", "Seed"],
    ["bulk seeds", "Seed"],
    ["plants - see invoice", "Plants"],
    ["mixed flower seeds see attached", "Seed"],
    ["assorted bedding plants (20 trays)", "Plants"],
    ["misc plants", "Plants"],
    ["collection of herb seeds", "Seed"],
  ] as const)("flags vague grouped line %j (%s)", (description, kind) => {
    expect(groupedLineWarning(description, kind)).toBe(GROUPED_LINE_WARNING);
  });

  it.each([
    ["Sweet Pea Mammoth Mixed", "Seed"],
    ["Dahlia Bishops Children", "Seed"],
    ["Petunia Eagle Mix F1", "Seed"],
    ["Pansy Premier Mixed F1", "Seed"],
    ["Cosmos Sensation Mixed", "Seed"],
    ["Marigold Zenith Mix", "Seed"],
    ["Lavandula angustifolia Hidcote 9cm", "Plants"],
    ["Tomato Moneymaker 250 seeds", "Seed"],
    ["Wildflower Meadow Seed Mix 50g", "Seed"],
    ["", "Seed"],
  ] as const)(
    "does not flag named plant or cultivar colour mix %j (%s)",
    (description, kind) => {
      expect(groupedLineWarning(description, kind)).toBeNull();
    },
  );

  it("ignores Sundries lines even with vague descriptions", () => {
    expect(
      groupedLineWarning("mixed seeds see receipt", "Sundries"),
    ).toBeNull();
    expect(groupedLineWarning("various plants", "Sundries")).toBeNull();
    expect(groupedLineWarning("seed bundle", "Sundries")).toBeNull();
  });
});
