import { describe, expect, it } from "vitest";
import { scanCodeForApiCalls } from "./apiCallGuard";

const sourceFiles = import.meta.glob<string>(
  ["../**/*.ts", "../**/*.svelte", "!../**/*.test.ts", "!../**/*.d.ts"],
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
);

/**
 * Reads explicitly allowed to fail quietly (or handled by a caller/wrapper outside this function),
 * each with a clear reason for review.
 */
export const ALLOWED_QUIET_READS = new Map<string, string>([
  [
    "App.svelte:/api/account/me",
    "Boot session check owned by Batch A; failure falls back to offline/signed-out flow.",
  ],
  [
    "App.svelte:/api/bench/people",
    "Boot bench station check owned by Batch A.",
  ],
  [
    "App.svelte:/api/setup/status",
    "Boot first-run setup check owned by Batch A.",
  ],
  [
    "screens/Home.svelte:/api/purchases",
    "Background Home badge count; Home.svelte kept minimal for Batch A.",
  ],
  [
    "screens/Home.svelte:/api/seed-stock",
    "Background Home badge count; Home.svelte kept minimal for Batch A.",
  ],
  [
    "screens/Home.svelte:/api/production",
    "Background Home badge count and offline cache warmer; Home.svelte kept minimal for Batch A.",
  ],
  [
    "screens/Home.svelte:/api/events/recent",
    "Background Home recent-activity feed; Home.svelte kept minimal for Batch A.",
  ],
  [
    "screens/Home.svelte:/api/backups/status",
    "Background Home backup-status badge; Home.svelte kept minimal for Batch A.",
  ],
  [
    "screens/Home.svelte:/api/containers/active",
    "Background offline cache warmer for active trays on Home.",
  ],
  [
    "screens/Home.svelte:/api/locations",
    "Background offline cache warmer for places on Home.",
  ],
  [
    "./assistant.svelte.ts:/api/assistant/status",
    "Background check of whether Ask Hortiplanner is switched on; fails closed without blocking work.",
  ],
  [
    "./features.svelte.ts:/api/settings/features",
    "Background feature-toggle fetch; falls back safely to defaults/remembered toggles.",
  ],
  [
    "./needs.svelte.ts:/api/alerts",
    "Background bell-badge alert poll; fails quietly without interrupting current work.",
  ],
  [
    "screens/Bench.svelte:/api/account/sign-in-mode",
    "Checks whether bench sign-in needs a PIN; fails closed to requiring a PIN.",
  ],
  [
    "screens/manage/Plants.svelte:/api/species/{id}/details",
    "Optional Wikipedia plant description preview; never blocks choosing or saving a plant.",
  ],
  [
    "screens/work/StartBatch.svelte:/api/species/{id}/details",
    "Optional Wikipedia plant description preview; never blocks starting a batch.",
  ],
  [
    "screens/work/Germinate.svelte:/api/batches/{id}/seedling-guess",
    "Optional pre-filled seedling count suggestion; the person can always type the count.",
  ],
  [
    "screens/work/Treat.svelte:/api/treatments/choices",
    "Optional quick-tap chips of previously used products; the person can always type any product.",
  ],
  [
    "screens/work/ContainerView.svelte:/api/locations",
    "Background place-cache lookup for USB barcode scanner moves; falls back to saved places and keeps ContainerView minimal for Batch A.",
  ],
]);

describe("Checked read guard", () => {
  it("catches every bad read shape fed to itself (self-tests)", () => {
    const badSamples: Array<[string, string, string]> = [
      [
        "second <script> block after <script module>",
        "Fake.svelte",
        `<script module lang="ts">export const x = 1;</script>
         <script lang="ts">
           async function f() { const { data } = await api.GET("/api/items"); return data; }
         </script>`,
      ],
      [
        ".then() chain reading only data",
        "Fake.ts",
        `function f() { void api.GET("/api/items").then(({ data }) => data); }`,
      ],
      [
        "unchecked Promise.all",
        "Fake.ts",
        `async function f() { const [a] = await Promise.all([api.GET("/api/items")]); console.log(a.data); }`,
      ],
      [
        "window.fetch unchecked",
        "Fake.ts",
        `async function f() { await window.fetch("/api/items"); }`,
      ],
      [
        'computed api["GET"]',
        "Fake.ts",
        `async function f() { const { response } = await api["GET"]("/api/items"); if (response.ok) {} }`,
      ],
      [
        "bare if (response) without .ok or .status",
        "Fake.ts",
        `async function f() { const { response } = await api.GET("/api/items"); if (response) {} }`,
      ],
      [
        "destructuring only data",
        "Fake.ts",
        `async function f() { const { data } = await api.GET("/api/items"); console.log(data); }`,
      ],
      [
        "withTimeout result never checked",
        "Fake.ts",
        `async function f() { const { data } = await withTimeout(5, (signal) => api.GET("/api/items", { signal })); return data; }`,
      ],
      [
        "withTimeout not awaited",
        "Fake.ts",
        `function f() { void withTimeout(5, (signal) => fetch("/api/items", { signal })); }`,
      ],
    ];

    for (const [label, file, code] of badSamples) {
      const found = scanCodeForApiCalls(file, code, "read", new Map());
      expect(found.length, `expected guard to catch: ${label}`).toBeGreaterThan(
        0,
      );
    }

    const goodCode = `
      async function ok1() {
        const res = expectLoaded(await api.GET("/api/a"), "Failed");
        return res;
      }
      async function ok2() {
        const { data, response } = await api.GET("/api/b");
        if (!response.ok) return null;
        return data;
      }
      async function ok3() {
        const [a, b] = await Promise.all([api.GET("/api/c"), api.GET("/api/d")]);
        if (!a.response.ok || !b.response.ok) return;
      }
      async function ok4() {
        const res = await withTimeout(5, (signal) => api.GET("/api/e", { signal })).catch(() => null);
        if (!res?.response.ok) return null;
        return res.data;
      }
    `;
    expect(scanCodeForApiCalls("Good.ts", goodCode, "read", new Map())).toEqual(
      [],
    );
  });

  it("every api.GET and read fetch in web/src checks response.ok/status unless explicitly allowlisted", () => {
    const entries = Object.entries(sourceFiles);
    expect(entries.length).toBeGreaterThan(50);

    const violations = entries.flatMap(([filePath, raw]) => {
      const rel = filePath.replace(/^\.\.\//, "");
      return scanCodeForApiCalls(rel, raw, "read", ALLOWED_QUIET_READS);
    });

    expect(
      violations.map(
        (v) => `${v.file}:${v.line} ${v.method}(${v.url}): ${v.reason}`,
      ),
    ).toEqual([]);
  });
});
