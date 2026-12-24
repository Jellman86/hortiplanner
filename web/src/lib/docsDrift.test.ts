import { describe, expect, it } from "vitest";
import { hubs } from "./sections";
import { settingsGroups } from "./settings";

const docFiles = import.meta.glob<string>("../../../docs/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const assistantFiles = import.meta.glob<string>(
  "../../../src/Hortiplanner.Api/Assistant/*.cs",
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
);

describe("documentation alignment", () => {
  const userFacingDocs = Object.entries(docFiles)
    .filter(([filePath]) => !filePath.endsWith("/images/README.md"))
    .map(([, content]) => content)
    .join("\n");

  it("documents every live ManageSection and SettingsPage label", () => {
    const manageLabels = hubs.flatMap((hub) =>
      hub.items.map((item) => item.label),
    );
    const settingsLabels = settingsGroups(true).flatMap((group) =>
      group.items.map((item) => item.label),
    );

    expect(Object.keys(docFiles).length).toBeGreaterThan(0);

    for (const label of new Set([...manageLabels, ...settingsLabels])) {
      expect(
        userFacingDocs.includes(label),
        `Expected docs/ to document live label "${label}"`,
      ).toBe(true);
    }
  });

  it("contains no stale moved UI navigation paths", () => {
    const stalePaths = [
      "Manage -> Seed stock",
      "Manage -> Selling -> Trade invoices",
      "Passports -> Consignments",
      "Passports -> Register",
      "Selling -> Trade invoices",
      "Selling -> Cash takings",
      // Now each printer's Adjust and test page, and Label rolls.
      "Test bench",
      "Label stock rolls",
    ];

    for (const stale of stalePaths) {
      expect(
        userFacingDocs.includes(stale),
        `Stale navigation path "${stale}" found in docs/`,
      ).toBe(false);
    }
  });

  it("contains zero em dashes across docs and assistant source", () => {
    const allChecked = [
      ...Object.entries(docFiles),
      ...Object.entries(assistantFiles),
    ];

    expect(allChecked.length).toBeGreaterThan(0);

    for (const [filePath, content] of allChecked) {
      expect(content.includes("\u2014"), `Em dash found in ${filePath}`).toBe(
        false,
      );
    }
  });
});
