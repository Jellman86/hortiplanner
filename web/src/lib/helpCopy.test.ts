import { describe, expect, it } from "vitest";
import { helpCopy, pathwayStep } from "./helpCopy";
import { hubs } from "./sections";

function collectStrings(
  value: unknown,
  path = "helpCopy",
): Array<{ path: string; text: string }> {
  if (typeof value === "string") {
    return [{ path, text: value }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) =>
      collectStrings(entry, `${path}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, entry]) =>
      collectStrings(entry, `${path}.${key}`),
    );
  }
  return [];
}

const shortTitlePaths = new Set([
  "helpCopy.pathway.toggleLabel",
  "helpCopy.pathway.steps[0].title",
  "helpCopy.pathway.steps[1].title",
  "helpCopy.pathway.steps[2].title",
  "helpCopy.pathway.steps[3].title",
]);

describe("plain-English help copy", () => {
  it("covers every hub in the sidebar and every page in HubNav", () => {
    for (const hub of hubs) {
      expect(helpCopy.sidebar[hub.hub]).toBeTruthy();
      for (const item of hub.items) {
        expect(helpCopy.hubPages[item.page]).toBeTruthy();
      }
    }

    expect(helpCopy.sidebar.brand).toBeTruthy();
    expect(helpCopy.sidebar.settings).toBeTruthy();
    expect(helpCopy.sidebar.collapse).toBeTruthy();
    expect(helpCopy.sidebar.expand).toBeTruthy();
  });

  it("covers all topbar tools, home actions, overview tiles, pathway steps, and key terms", () => {
    expect(
      Object.values(helpCopy.topbar).every((s) => s.trim().length > 0),
    ).toBe(true);
    expect(Object.values(helpCopy.home).every((s) => s.trim().length > 0)).toBe(
      true,
    );
    expect(
      Object.values(helpCopy.overview).every((s) => s.trim().length > 0),
    ).toBe(true);
    expect(helpCopy.pathway.steps).toHaveLength(4);
    expect(pathwayStep(1).title).toBe("Upload invoice");
    expect(pathwayStep(4).title).toBe("Sell and passport");
    expect(helpCopy.terms.provenanceGaps).toBeTruthy();
    expect(helpCopy.terms.openAphaTrace).toBeTruthy();
    expect(helpCopy.terms.plantHealthHolds).toBeTruthy();
    expect(helpCopy.terms.inspectionReadiness).toBeTruthy();
    expect(helpCopy.terms.germination).toBeTruthy();
    expect(helpCopy.terms.survival).toBeTruthy();
    expect(helpCopy.terms.lostPlantsValue).toBeTruthy();
    expect(helpCopy.terms.xylellaHost).toBeTruthy();
    expect(helpCopy.terms.seedPassportRule).toBeTruthy();
    expect(helpCopy.terms.protectedVariety).toBeTruthy();
    expect(
      Object.values(helpCopy.money).every((s) => s.trim().length > 0),
    ).toBe(true);
    expect(
      Object.values(helpCopy.seedStock).every((s) => s.trim().length > 0),
    ).toBe(true);
    expect(
      Object.values(helpCopy.resolve).every((s) => s.trim().length > 0),
    ).toBe(true);
    expect(
      Object.values(helpCopy.startBatch).every((s) => s.trim().length > 0),
    ).toBe(true);
    expect(
      Object.values(helpCopy.email).every((s) => s.trim().length > 0),
    ).toBe(true);
  });

  it("uses plain UK English sentences without em dashes or system jargon", () => {
    const entries = collectStrings(helpCopy);
    const jargon =
      /\b(entity|metadata|audit trail|sku|provenance|status|invalid)\b/i;

    for (const { path, text } of entries) {
      expect(text, `${path} must not be empty`).not.toBe("");
      expect(text, `${path} must not contain em dashes`).not.toContain(
        "\u2014",
      );
      expect(text, `${path} must not contain software jargon`).not.toMatch(
        jargon,
      );
      if (!shortTitlePaths.has(path)) {
        expect(text, `${path} should start with a capital letter`).toMatch(
          /^[A-Z]/,
        );
        expect(text, `${path} should end with a full stop`).toMatch(/\.$/);
      }
    }
  });
});
