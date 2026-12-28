import { svelte } from "@sveltejs/vite-plugin-svelte";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import {
  generateThirdPartyNotices,
  packagesWithoutNotice,
} from "./scripts/generate-third-party-notices.mjs";
import {
  collectOfflineAssets,
  type BundleChunkLike,
} from "./src/lib/offlineAssets.ts";

function offlineAssetsManifest(): Plugin {
  return {
    name: "hortiplanner-sw-assets",
    apply: "build",
    writeBundle(options, bundle) {
      const assets = collectOfflineAssets(
        bundle as unknown as Record<string, BundleChunkLike>,
      );
      const outDir = options.dir ?? "dist";
      writeFileSync(
        join(outDir, "sw-assets.json"),
        `${JSON.stringify(assets, null, 2)}\n`,
      );
    },
  };
}

/**
 * Emits `/locale-manifest.json` mapping each dynamically loaded locale code to its hashed chunk
 * URLs so the service worker can stage only the chosen language offline and across app updates.
 */
function localeManifestPlugin(): Plugin {
  return {
    name: "hortiplanner-locale-manifest",
    generateBundle(_options, bundle) {
      const manifest: Record<string, string[]> = {};

      for (const output of Object.values(bundle)) {
        if (output.type !== "chunk" || !output.facadeModuleId) {
          continue;
        }
        const match =
          /[/\\]src[/\\]lib[/\\]i18n[/\\]locales[/\\]([a-z]{2})[/\\]index\.ts$/.exec(
            output.facadeModuleId,
          );
        if (!match || match[1] === "en") {
          continue;
        }
        const files = new Set<string>([`/${output.fileName}`]);
        for (const imported of output.imports) {
          files.add(`/${imported}`);
        }
        manifest[match[1]] = [...files].sort();
      }

      this.emitFile({
        type: "asset",
        fileName: "locale-manifest.json",
        source: `${JSON.stringify(manifest, null, 2)}\n`,
      });
    },
  };
}

function thirdPartyNotices(): Plugin {
  return {
    name: "hortiplanner-third-party-notices",
    apply: "build",
    writeBundle(options, bundle) {
      const outDir = options.dir ?? "dist";
      const notices = generateThirdPartyNotices({
        requireNpm: true,
        requireNuget: false,
        requireTypst: false,
      });
      const missing = packagesWithoutNotice(
        bundle as unknown as Record<string, BundleChunkLike>,
        notices,
      );
      if (missing.length > 0) {
        this.error(
          `THIRD-PARTY-NOTICES.txt leaves out: ${missing.join(", ")}. Add them in scripts/generate-third-party-notices.mjs.`,
        );
      }
      writeFileSync(join(outDir, "THIRD-PARTY-NOTICES.txt"), notices, "utf8");
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    svelte(),
    offlineAssetsManifest(),
    localeManifestPlugin(),
    thirdPartyNotices(),
  ],
  resolve: {
    conditions: mode === "test" ? ["browser"] : undefined,
  },
  server: { proxy: { "/api": "http://localhost:5000" } },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    setupFiles: ["src/testSetup.ts"],
    // Five seconds is too short for the heaviest tests when the computer is busy with other work.
    testTimeout: 20_000,
  },
}));
