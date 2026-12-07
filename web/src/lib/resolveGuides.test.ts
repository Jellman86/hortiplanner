import { describe, expect, it } from "vitest";
import { resolveCategories } from "./resolve";
import { resolveCategoryGuides } from "./resolveGuides";
import { GB_HIGH_RISK_XYLELLA_SUMMARY } from "./xylella";

describe("resolveCategoryGuides", () => {
  it("provides plain-English guidance without em dashes for every Missing details filter", () => {
    for (const category of resolveCategories) {
      const guide = resolveCategoryGuides[category];
      expect(guide.title.length).toBeGreaterThan(5);
      expect(guide.summary.length).toBeGreaterThan(10);
      expect(guide.whyItMatters.length).toBeGreaterThan(15);
      expect(guide.howToResolve.length).toBeGreaterThanOrEqual(2);

      const allText = [
        guide.title,
        guide.summary,
        guide.whyItMatters,
        guide.urgentNote ?? "",
        ...guide.howToResolve,
        ...(guide.photos ?? []).flatMap((p) => [p.alt, p.caption, p.credit]),
        ...(guide.links ?? []).map((l) => l.label),
      ].join("\n");

      expect(allText).not.toContain("\u2014");
    }
  });

  it("includes offline Xylella photos, APHA reporting info, high-risk genera and official links", () => {
    const xylella = resolveCategoryGuides.PlantXylellaUnchecked;

    expect(xylella.whyItMatters).toContain(GB_HIGH_RISK_XYLELLA_SUMMARY);
    expect(xylella.urgentNote).toContain("0300 1000 313");
    expect(xylella.photos).toHaveLength(3);
    expect(xylella.photos?.map((p) => p.src)).toEqual([
      "/guides/xylella/oleander-leaf-scorch.jpg",
      "/guides/xylella/olive-dieback.jpg",
      "/guides/xylella/meadow-froghopper.jpg",
    ]);
    for (const photo of xylella.photos ?? []) {
      expect(photo.credit).toMatch(/CC BY-SA/);
      expect(photo.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    }

    expect(xylella.links).toHaveLength(5);
    const hrefs = xylella.links?.map((l) => l.href) ?? [];
    expect(hrefs).toEqual(
      expect.arrayContaining([
        expect.stringContaining("gov.uk/guidance/issuing-plant-passports"),
        expect.stringContaining(
          "gov.uk/government/publications/list-of-plants",
        ),
        expect.stringContaining("planthealthportal.defra.gov.uk"),
        expect.stringContaining("en.wikipedia.org/wiki/Xylella_fastidiosa"),
      ]),
    );
  });
});
