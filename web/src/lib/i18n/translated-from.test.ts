import { describe, expect, it } from "vitest";
import { en } from "./locales/en";
import record from "./locales/translated-from.txt?raw";
import { ALL_LOCALE_CODES } from "./types";

/**
 * Remembers which English each sentence was last translated from. When the English changes, this lists the sentences
 * that need translating again. Once they are done in all ten languages, `npm run i18n:translated` brings the list up
 * to date. Don't run it before then: it would hide sentences that still say the old thing.
 */
const BRINGING_UP_TO_DATE = import.meta.env.MODE === "i18n-translated";

const SERVER = import.meta.glob<Record<string, unknown>>(
  "../../../../src/Hortiplanner.Api/Localization/locales/*.json",
  { eager: true, import: "default" },
);
const LOCALES = import.meta.glob<Record<string, typeof en>>(
  "./locales/*/index.ts",
  { eager: true },
);

const serverCatalogue = (code: string) =>
  SERVER[`../../../../src/Hortiplanner.Api/Localization/locales/${code}.json`];

function collect(
  node: Record<string, unknown>,
  prefix: string,
  out: Map<string, string>,
): Map<string, string> {
  for (const [key, value] of Object.entries(node)) {
    const path = `${prefix}${key}`;
    if (typeof value === "string") {
      out.set(path, value);
    } else if (typeof (value as Record<string, unknown>).other === "string") {
      out.set(path, JSON.stringify(value));
    } else {
      collect(value as Record<string, unknown>, `${path}.`, out);
    }
  }
  return out;
}

/** A short FNV-1a fingerprint: enough to notice a change, without keeping the English twice. */
function fingerprint(text: string): string {
  let hash = 0x811c9dc5;
  for (const character of text) {
    hash = Math.imul(hash ^ character.codePointAt(0)!, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

describe("translations keep up with the English", () => {
  it("has translated every sentence again since its English last changed", async () => {
    const english = collect(en, "", new Map<string, string>());
    collect(serverCatalogue("en"), "server.", english);
    const now = [...english]
      .map(([key, text]) => [key, fingerprint(text)] as const)
      .sort(([a], [b]) => (a < b ? -1 : 1));

    if (BRINGING_UP_TO_DATE) {
      await expect(
        `${now.map(([key, print]) => `${key} ${print}`).join("\n")}\n`,
      ).toMatchFileSnapshot("./locales/translated-from.txt");
      return;
    }

    const translated = new Map(
      record
        .trimEnd()
        .split("\n")
        .map((line): [string, string] => [line.slice(0, -9), line.slice(-8)]),
    );
    expect(
      now
        .filter(([key, print]) => translated.get(key) !== print)
        .map(([key]) => `${key}: "${english.get(key)}"`),
      "Translate these again in all ten languages, then run npm run i18n:translated",
    ).toEqual([]);
    expect(
      [...translated.keys()].filter((key) => !english.has(key)),
      "These sentences are gone. Run npm run i18n:translated",
    ).toEqual([]);
  });

  it("gives Ask Hortiplanner the names of screens that people see", () => {
    const screens = (tree: typeof en): string[] => [
      ...Object.values(tree.nav.hubs),
      ...Object.values(tree.nav.pages),
      ...Object.values(tree.nav.settingsPages),
    ];

    for (const code of ALL_LOCALE_CODES.filter((item) => item !== "en")) {
      const told = String(serverCatalogue(code)["assistant.screenNames"]).split(
        /[;；] ?/,
      );
      const seen = screens(LOCALES[`./locales/${code}/index.ts`][code]);
      expect(told, code).toEqual(
        expect.arrayContaining(
          screens(en).map((name, index) => `${name} = ${seen[index]}`),
        ),
      );
    }
  });
});
