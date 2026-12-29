import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import aboutSource from "../src/screens/settings/About.svelte?raw";
import swSource from "../public/sw.js?raw";
import {
  bundledPackages,
  generateThirdPartyNotices,
  packagesWithoutNotice,
} from "./generate-third-party-notices.mjs";

describe("third-party licence notices (SEC-07)", () => {
  it("generates notices covering npm runtime packages, NuGet packages, and Typst", () => {
    const notices = generateThirdPartyNotices({
      requireNpm: true,
      requireNuget: false,
      requireTypst: false,
    });

    expect(notices).toContain("THIRD-PARTY SOFTWARE NOTICES");
    expect(notices).toContain("Permission is hereby granted");
    expect(notices).toContain("Copyright");
    expect(notices).toContain("marked");
    expect(notices).toContain("dompurify");
    expect(notices).toContain("openapi-fetch");
    expect(notices).toContain("leaflet");
    expect(notices).toContain("svelte");
    expect(notices).toContain("SkiaSharp");
    expect(notices).toContain("MailKit");
    expect(notices).toContain("MimeKit.Core");
    expect(notices).toContain("Typst");
    expect(notices).toContain("Apache License");
  });

  it("prints whole licences, not shortened ones", () => {
    const notices = generateThirdPartyNotices({ requireNpm: true });
    const standard = notices.slice(
      notices.indexOf("4. STANDARD LICENCE TEXTS"),
    );

    expect(standard).toContain("=== Apache-2.0 ===");
    // One sentence from the end of each section that is easily cut short.
    for (const sentence of [
      "then any patent licenses granted to You under this License for that Work shall terminate",
      "You may add Your own copyright statement to Your modifications",
      "nothing herein shall supersede or modify the terms of any separate license agreement",
      "You are solely responsible for determining the appropriateness of using or redistributing the Work",
      "harmless for any liability incurred by, or claims asserted against, such Contributor",
    ]) {
      expect(standard).toContain(sentence);
    }
  });

  it("passes on Typst's own notices with its licence", () => {
    const typstDir = mkdtempSync(join(tmpdir(), "typst-notices-"));
    try {
      writeFileSync(join(typstDir, "LICENSE"), "Typst licence wording");
      expect(() =>
        generateThirdPartyNotices({ typstDir, requireTypst: true }),
      ).toThrow("NOTICE");

      writeFileSync(join(typstDir, "NOTICE"), "Typst font credits");
      const notices = generateThirdPartyNotices({
        typstDir,
        requireTypst: true,
      });
      expect(notices).toContain("Typst licence wording");
      expect(notices).toContain("Typst font credits");
    } finally {
      rmSync(typstDir, { recursive: true });
    }
  });

  it("spots a package that is in the build but not in the notices", () => {
    const bundle = {
      "assets/a.js": {
        moduleIds: [
          "/app/src/App.svelte",
          "/app/node_modules/marked/lib/marked.esm.js",
          "/app/node_modules/svelte/node_modules/@scope/inner/index.js?v=1",
        ],
      },
      "assets/a.css": {},
    };

    expect(bundledPackages(bundle)).toEqual(["@scope/inner", "marked"]);
    expect(
      packagesWithoutNotice(
        bundle,
        generateThirdPartyNotices({ requireNpm: true }),
      ),
    ).toEqual(["@scope/inner"]);
  });

  it("links THIRD-PARTY-NOTICES.txt from About and credits bundled libraries", () => {
    expect(aboutSource).toContain('href="/THIRD-PARTY-NOTICES.txt"');
    expect(aboutSource).toContain("i18n.m.account.about.readNotices");
    for (const name of [
      "marked",
      "DOMPurify",
      "openapi-fetch",
      "SkiaSharp",
      "MailKit",
      "MimeKit",
    ]) {
      expect(aboutSource).toContain(`name: "${name}"`);
    }
  });

  it("lets the service worker pass /THIRD-PARTY-NOTICES.txt straight to the server", () => {
    expect(swSource).toContain('url.pathname === "/THIRD-PARTY-NOTICES.txt"');
  });
});
