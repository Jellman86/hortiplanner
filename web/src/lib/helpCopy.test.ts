import { describe, expect, it } from "vitest";
import { helpCopy } from "./helpCopy";
import { hubs, listedPages, type HubPage } from "./sections";

const sourceFiles = import.meta.glob<string>("../**/*.{svelte,ts}", {
  query: "?raw",
  import: "default",
  eager: true,
});

const screenFiles = import.meta.glob<string>("../screens/**/*.svelte", {
  query: "?raw",
  import: "default",
  eager: true,
});

const libFiles = import.meta.glob<string>("./*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});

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

/** Takes out every match, again and again until there's nothing left to take out. */
function removeAll(source: string, pattern: RegExp): string {
  let text = source;
  let before: string;
  do {
    before = text;
    text = text.replace(pattern, "");
  } while (text !== before);
  return text;
}

/** Extracts visible template text, UI label attributes and quoted user-facing text from a Svelte file. */
function extractSvelteUserText(source: string): string[] {
  const withoutStyle = removeAll(
    source,
    /<style\b[^>]*>[\s\S]*?<\/style[^>]*>/gi,
  );
  const withoutScript = removeAll(
    withoutStyle,
    /<script\b[^>]*>[\s\S]*?<\/script[^>]*>/gi,
  );
  const withoutComments = removeAll(withoutScript, /<!--[\s\S]*?-->/g);
  const snippets: string[] = [];

  // Label/copy attributes in markup
  const attrRe =
    /\b(?:aria-label|placeholder|title|label|helpText|helpTopic|topic|actionLabel|primaryLabel|secondaryLabel|cancelLabel|backLabel|message|emptyText)="([^"]+)"/g;
  for (const match of withoutComments.matchAll(attrRe)) {
    if (!match[1].includes("{")) snippets.push(match[1]);
  }

  // Plain text between tags: remove Svelte blocks/expressions first (which may contain ">"), then strip HTML tags.
  let noExpr = withoutComments;
  let prev = "";
  while (noExpr !== prev) {
    prev = noExpr;
    noExpr = noExpr.replace(/\{[^{}]*\}/g, " ");
  }
  const textOnly = noExpr.replace(/<[^>]+>/g, "\n");
  for (const line of textOnly.split("\n")) {
    const trimmed = line.trim();
    if (trimmed) snippets.push(trimmed);
  }

  // User-facing string literals in <script> (sentences or labels with spaces, excluding URLs/paths/identifiers)
  for (const scriptMatch of withoutStyle.matchAll(
    /<script\b[^>]*>([\s\S]*?)<\/script[^>]*>/gi,
  )) {
    const scriptBody = scriptMatch[1]
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    for (const strMatch of scriptBody.matchAll(/"([^"\n\\]+)"/g)) {
      const value = strMatch[1];
      if (
        value.startsWith("/") ||
        value.startsWith("http") ||
        value.includes("hortiplanner.") ||
        value.includes("invalid report") ||
        value.includes("[")
      ) {
        continue;
      }
      if (
        /\s/.test(value) ||
        /^[A-Z][a-z]+$/.test(value) ||
        /^(OCR|SKU)$/i.test(value)
      ) {
        snippets.push(value);
      }
    }
  }

  return snippets;
}

describe("plain-English help copy", () => {
  it("covers every hub in the sidebar and every page shown in HubNav", () => {
    const hubPages: Partial<Record<HubPage, string>> = helpCopy.hubPages;
    for (const hub of hubs) {
      expect(helpCopy.sidebar[hub.hub]).toBeTruthy();
      const visible = listedPages(hub, true);
      if (visible.length > 1) {
        for (const item of visible) {
          expect(
            hubPages[item.page],
            `HubNav page ${item.page} needs help copy`,
          ).toBeTruthy();
        }
      }
    }

    expect(helpCopy.sidebar.brand).toBeTruthy();
    expect(helpCopy.sidebar.settings).toBeTruthy();
    expect(helpCopy.sidebar.collapse).toBeTruthy();
    expect(helpCopy.sidebar.expand).toBeTruthy();
  });

  it("covers all topbar tools, home actions, overview tiles and key terms", () => {
    expect(
      Object.values(helpCopy.topbar).every((s) => s.trim().length > 0),
    ).toBe(true);
    expect(Object.values(helpCopy.home).every((s) => s.trim().length > 0)).toBe(
      true,
    );
    expect(
      Object.values(helpCopy.overview).every((s) => s.trim().length > 0),
    ).toBe(true);
    expect(helpCopy.topbar.new).toContain("Press N");
    expect(helpCopy.terms.healthCheckWizard).toContain("place");
    expect(helpCopy.terms.provenanceGaps).toBeTruthy();
    expect(helpCopy.terms.openBatchTrace).toBeTruthy();
    expect(helpCopy.terms.plantHealthHolds).toBeTruthy();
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

  it("uses plain UK English sentences of 50 words or fewer without em dashes or system jargon", () => {
    const entries = collectStrings(helpCopy);
    const jargon =
      /\b(entity|metadata|audit trail|sku|provenance|status|invalid|ocr|running net|batch links)\b/i;

    for (const { path: keyPath, text } of entries) {
      expect(text, `${keyPath} must not be empty`).not.toBe("");
      expect(text, `${keyPath} must not contain em dashes`).not.toContain(
        "\u2014",
      );
      expect(text, `${keyPath} must not contain software jargon`).not.toMatch(
        jargon,
      );
      expect(
        keyPath && text,
        `${keyPath} should start with a capital letter`,
      ).toMatch(/^[A-Z]/);
      expect(text, `${keyPath} should end with a full stop`).toMatch(/\.$/);
      const wordCount = text.trim().split(/\s+/).length;
      expect(
        wordCount,
        `${keyPath} has ${wordCount} words (maximum 50 so it fits on a phone)`,
      ).toBeLessThanOrEqual(50);
    }
  });

  it("keeps no unused help texts", () => {
    const corpus = Object.entries(sourceFiles)
      .filter(
        ([filePath]) =>
          !filePath.endsWith(".test.ts") &&
          !filePath.includes("/api/") &&
          !filePath.endsWith("/helpCopy.ts"),
      )
      .map(([, content]) => content)
      .join("\n");
    expect(corpus.length).toBeGreaterThan(0);
    const multiPageHubPages = new Set(
      hubs
        .filter((hub) => listedPages(hub, true).length > 1)
        .flatMap((hub) => listedPages(hub, true).map((item) => item.page)),
    );
    // Shown in a row of tabs only while another part is off.
    for (const item of hubs.flatMap((hub) => hub.items)) {
      if (item.without) multiPageHubPages.add(item.page);
    }

    for (const { path: fullPath } of collectStrings(helpCopy)) {
      const rel = fullPath.replace(/^helpCopy\./, "");
      if (rel.startsWith("sidebar.")) continue;
      if (rel.startsWith("terms.stageFilter.")) continue;
      if (rel.startsWith("terms.lineKind.")) continue;
      if (rel.startsWith("hubPages.")) {
        const page = rel.slice("hubPages.".length);
        const directlyUsed =
          corpus.includes(`helpCopy.hubPages.${page}`) ||
          corpus.includes(`helpCopy.hubPages["${page}"]`);
        expect(
          multiPageHubPages.has(page as never) || directlyUsed,
          `Unused hubPages entry: ${fullPath}`,
        ).toBe(true);
        continue;
      }
      expect(
        corpus.includes(fullPath),
        `Unused helpCopy entry: ${fullPath}`,
      ).toBe(true);
    }
  });

  it("bans software jargon and em dashes from screen labels and visible text", () => {
    const jargon =
      /\b(entity|metadata|audit trail|sku|provenance|status|invalid|ocr|running net|batch links)\b/i;
    const violations: string[] = [];

    expect(Object.keys(screenFiles).length).toBeGreaterThan(0);
    for (const [filePath, content] of Object.entries(screenFiles)) {
      const rel = filePath.replace(/^\.\.\//, "");
      for (const snippet of extractSvelteUserText(content)) {
        if (snippet.includes("\u2014")) {
          violations.push(`${rel}: em dash in "${snippet.slice(0, 80)}"`);
        }
        if (jargon.test(snippet)) {
          violations.push(`${rel}: jargon in "${snippet.slice(0, 80)}"`);
        }
      }
    }

    const labelHelpers = [
      "lifecycles.ts",
      "register.ts",
      "trace.ts",
      "resolve.ts",
      "resolveGuides.ts",
      "batchPurpose.ts",
      "newItems.ts",
      "sections.ts",
      "settings.ts",
      "tray.ts",
      "invoices.ts",
      "purchases.ts",
      "money.ts",
      "archive.ts",
      "printing.ts",
      "healthCheck.ts",
      "seedStock.ts",
    ];
    for (const helper of labelHelpers) {
      const raw = libFiles[`./${helper}`];
      expect(raw, `Missing helper ${helper}`).toBeTruthy();
      const content = raw
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");
      for (const match of content.matchAll(/"([^"\n\\]+)"/g)) {
        const value = match[1];
        if (
          !/\s/.test(value) &&
          !/^(Provenance|Status|Entity|Metadata|Invalid|SKU|OCR)$/i.test(value)
        ) {
          continue;
        }
        if (value.startsWith("/api/")) continue;
        if (value.includes("\u2014")) {
          violations.push(`lib/${helper}: em dash in "${value.slice(0, 80)}"`);
        }
        if (jargon.test(value)) {
          violations.push(`lib/${helper}: jargon in "${value.slice(0, 80)}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
