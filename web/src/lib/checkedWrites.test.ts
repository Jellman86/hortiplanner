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
 * Explicitly allowed write shapes that either delegate response checking to their caller
 * or must proceed offline regardless of the server response.
 */
const ALLOWED_WRITES = new Map<string, string>([
  [
    "screens/Home.svelte:/api/account/sign-out",
    "Best-effort sign-out: clears the local device session even when offline.",
  ],
  [
    "lib/queue.ts:/api/work",
    "Offline queue sender helper: returns fetch Response directly to its caller which checks response.ok/status.",
  ],
  [
    "lib/upload.ts:/api/purchases/read-invoice",
    "Invoice upload helper: inspects response.ok via helper wrapper or returns result to checked caller.",
  ],
  [
    "lib/upload.ts:/api/purchases/${...}",
    "Receipt read helper: returns fetch result to checked caller.",
  ],
  [
    "screens/work/HealthCheckWizard.svelte:/api/containers/{id}/plant-health",
    "Passes response to saveBenchChecks which checks response.ok for every tray.",
  ],
  [
    "screens/settings/PrinterAdjust.svelte:/api/printers/{id}/calibrate",
    "Callback passed to PrinterAdjust.send(), which checks response.ok and reports failure in notes.",
  ],
  [
    "screens/settings/PrinterAdjust.svelte:/api/printers/{id}/test",
    "Callback passed to PrinterAdjust.send(), which checks response.ok and reports failure in notes.",
  ],
  [
    "screens/settings/PrinterAdjust.svelte:/api/printers/{id}",
    "Callback passed to PrinterAdjust.send(), which checks response.ok and reports failure in notes.",
  ],
]);

describe("Checked write guard", () => {
  it("catches every bad shape fed to itself (self-tests)", () => {
    const badSamples: Array<[string, string, string]> = [
      [
        "second <script> block after <script module>",
        "Fake.svelte",
        `<script module lang="ts">export const x = 1;</script>
         <script lang="ts">
           async function f() { await api.POST("/api/items"); }
         </script>`,
      ],
      [
        ".then() chain ignoring response",
        "Fake.ts",
        `function f() { void api.POST("/api/items").then(({ data }) => data); }`,
      ],
      [
        "void expression",
        "Fake.ts",
        `function f() { void api.DELETE("/api/items"); }`,
      ],
      [
        "unawaited return",
        "Fake.ts",
        `function f() { return api.POST("/api/items"); }`,
      ],
      [
        "unchecked Promise.all",
        "Fake.ts",
        `async function f() { await Promise.all([api.POST("/api/items")]); }`,
      ],
      [
        "window.fetch unchecked",
        "Fake.ts",
        `async function f() { await window.fetch("/api/items", { method: "POST" }); }`,
      ],
      [
        "globalThis.fetch unchecked",
        "Fake.ts",
        `async function f() { await globalThis.fetch("/api/items", { method: "PUT" }); }`,
      ],
      [
        'computed api["POST"]',
        "Fake.ts",
        `async function f() { const { response } = await api["POST"]("/api/items"); if (response.ok) {} }`,
      ],
      [
        "bare if (response) without .ok or .status",
        "Fake.ts",
        `async function f() { const { response } = await api.POST("/api/items"); if (response) { console.log("ok"); } }`,
      ],
      [
        "bare if (res) on fetch without .ok or .status",
        "Fake.ts",
        `async function f() { const res = await fetch("/api/items", { method: "DELETE" }); if (res) { console.log("ok"); } }`,
      ],
      [
        "destructuring only data",
        "Fake.ts",
        `async function f() { const { data } = await api.POST("/api/items"); console.log(data); }`,
      ],
      [
        "withTimeout result never checked",
        "Fake.ts",
        `async function f() { await withTimeout(5, (signal) => api.POST("/api/items", { signal })); }`,
      ],
    ];

    for (const [label, file, code] of badSamples) {
      const found = scanCodeForApiCalls(file, code, "write", new Map());
      expect(found.length, `expected guard to catch: ${label}`).toBeGreaterThan(
        0,
      );
    }

    // Confirm valid shapes pass cleanly.
    const goodCode = `
      async function ok1() {
        const { response } = await api.POST("/api/a");
        if (!response.ok) return;
      }
      async function ok2() {
        const res = await fetch("/api/b", { method: "PUT" });
        if (res.status === 204) return;
      }
      async function ok3() {
        const [r1] = await Promise.all([api.DELETE("/api/c")]);
        if (!r1.response.ok) return;
      }
    `;
    expect(
      scanCodeForApiCalls("Good.ts", goodCode, "write", new Map()),
    ).toEqual([]);
  });

  it("every api POST/PUT/PATCH/DELETE and write fetch in web/src uses an explicitly checked shape", () => {
    const entries = Object.entries(sourceFiles);
    expect(entries.length).toBeGreaterThan(50);

    const violations = entries.flatMap(([filePath, raw]) => {
      const rel = filePath.replace(/^\.\.\//, "");
      return scanCodeForApiCalls(rel, raw, "write", ALLOWED_WRITES);
    });

    expect(
      violations.map(
        (v) => `${v.file}:${v.line} ${v.method}(${v.url}): ${v.reason}`,
      ),
    ).toEqual([]);
  });
});
