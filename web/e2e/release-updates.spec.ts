import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { type APIRequestContext, type Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, "..", "dist");
const OWNER_PASSWORD = "correct horse battery";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

type ReleaseMode = "v1" | "v2" | "v2-bad-manifest" | "v1-fail-settings-chunk";

interface ReleaseProxy {
  url: string;
  setMode: (mode: ReleaseMode) => void;
  close: () => Promise<void>;
}

/**
 * Serves the real built web/dist bundle with a toggleable pretend v2 release (every JS/CSS asset renamed and old v1
 * hashes returning 404) while proxying /api/* to the live Playwright backend.
 */
async function startReleaseProxy(backendOrigin: string): Promise<ReleaseProxy> {
  const backend = new URL(backendOrigin);
  let mode: ReleaseMode = "v1";

  const assetsDir = path.join(DIST_DIR, "assets");
  const assetFiles = fs.readdirSync(assetsDir);
  const renameMap = new Map<string, string>();
  const reverseMap = new Map<string, string>();
  for (const file of assetFiles) {
    const ext = path.extname(file);
    if (ext !== ".js" && ext !== ".css") continue;
    const base = file.slice(0, -ext.length);
    const v2Name = `${base}-v2${ext}`;
    renameMap.set(file, v2Name);
    reverseMap.set(v2Name, file);
  }
  const sortedRenames = [...renameMap.entries()].sort(
    (a, b) => b[0].length - a[0].length,
  );
  const rewriteToV2 = (text: string): string => {
    let out = text;
    for (const [oldName, newName] of sortedRenames) {
      out = out.split(oldName).join(newName);
    }
    return out;
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");

    if (url.pathname.startsWith("/api/")) {
      const headers = { ...req.headers, host: backend.host };
      const proxyReq = http.request(
        {
          hostname: backend.hostname,
          port: backend.port || 80,
          path: req.url,
          method: req.method,
          headers,
        },
        (proxyRes) => {
          const outHeaders = { ...proxyRes.headers };
          if (outHeaders["set-cookie"]) {
            outHeaders["set-cookie"] = outHeaders["set-cookie"].map((cookie) =>
              cookie.replace(/;\s*secure\b/gi, ""),
            );
          }
          res.writeHead(proxyRes.statusCode ?? 502, outHeaders);
          proxyRes.pipe(res);
        },
      );
      proxyReq.on("error", (err) => {
        res.writeHead(502);
        res.end(err.message);
      });
      req.pipe(proxyReq);
      return;
    }

    if (url.pathname === "/sw-assets.json" && mode === "v2-bad-manifest") {
      res.writeHead(500, {
        "Content-Type": "text/plain",
        "Cache-Control": "no-cache",
      });
      res.end("Transient error");
      return;
    }

    if (
      mode === "v1-fail-settings-chunk" &&
      url.pathname.startsWith("/assets/Settings-") &&
      url.pathname.endsWith(".js")
    ) {
      res.writeHead(500, {
        "Content-Type": "text/plain",
        "Cache-Control": "no-store",
      });
      res.end("Transient server fault");
      return;
    }

    const isV2 = mode === "v2" || mode === "v2-bad-manifest";
    let rel = url.pathname === "/" ? "/index.html" : url.pathname;

    if (isV2 && rel.startsWith("/assets/")) {
      const fname = path.basename(rel);
      const original = reverseMap.get(fname);
      if (original) {
        rel = `/assets/${original}`;
      } else {
        res.writeHead(404, {
          "Content-Type": "text/plain",
          "Cache-Control": "no-store",
        });
        res.end("Replaced by v2");
        return;
      }
    }

    let filePath = path.join(DIST_DIR, rel);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      if (path.extname(rel) && rel !== "/index.html") {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not found");
        return;
      }
      filePath = path.join(DIST_DIR, "index.html");
      rel = "/index.html";
    }

    const ext = path.extname(filePath);
    const mime = MIME[ext] ?? "application/octet-stream";
    const cacheControl =
      rel === "/index.html" || rel === "/sw.js" || rel === "/sw-assets.json"
        ? "no-cache"
        : rel.startsWith("/assets/")
          ? "public, max-age=31536000, immutable"
          : "no-cache";

    let body = fs.readFileSync(filePath);
    if (
      isV2 &&
      (ext === ".html" ||
        ext === ".js" ||
        ext === ".css" ||
        rel === "/sw-assets.json")
    ) {
      const rewritten = rewriteToV2(body.toString("utf8"));
      body = Buffer.from(rewritten, "utf8");
    }

    res.writeHead(200, {
      "Content-Type": mime,
      "Cache-Control": cacheControl,
      "Content-Length": body.length,
    });
    res.end(body);
  });

  await new Promise<void>((resolve) => server.listen(0, "localhost", resolve));
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Could not determine proxy port");
  }
  return {
    url: `http://localhost:${address.port}`,
    setMode(next) {
      mode = next;
    },
    close: () =>
      new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve())),
      ),
  };
}

async function ensureOwnerSignedIn(
  request: APIRequestContext,
  proxyUrl: string,
) {
  const statusRes = await request.get(`${proxyUrl}/api/setup/status`);
  expect(statusRes.ok()).toBe(true);
  const { needsSetup } = (await statusRes.json()) as { needsSetup: boolean };
  if (needsSetup) {
    const setupRes = await request.post(
      `${proxyUrl}/api/setup/complete-with-password`,
      {
        data: {
          token: "e2e-setup-code",
          name: "Sam Fielding",
          password: OWNER_PASSWORD,
        },
      },
    );
    expect(setupRes.ok()).toBe(true);
  } else {
    const loginRes = await request.post(
      `${proxyUrl}/api/account/sign-in/password`,
      {
        data: { name: "Sam Fielding", password: OWNER_PASSWORD },
      },
    );
    expect(loginRes.ok()).toBe(true);
  }
}

async function waitForActiveRelease(page: Page): Promise<string> {
  return await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 80; i += 1) {
      const meta = await caches.open("hortiplanner-meta");
      const active = await meta.match("/__hortiplanner_active_release__");
      if (active) {
        return (await active.text()).trim();
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    throw new Error("Timed out waiting for service worker active release");
  });
}

async function runningEntryScript(page: Page): Promise<string> {
  return await page.evaluate(() => {
    const script = document.querySelector<HTMLScriptElement>(
      'script[type="module"][src*="/assets/"]',
    );
    return script?.getAttribute("src") ?? "";
  });
}

test.describe("built app release updates and offline resilience (fixes 1 to 6 & 8)", () => {
  test.use({ serviceWorkers: "allow" });

  test("handles failed manifests, retained previous release, slow startup banner, Reopen staging, transient 500s and single-message display", async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(180_000);
    expect(
      fs.existsSync(path.join(DIST_DIR, "sw-assets.json")),
      "Run npm run build before release-updates.spec.ts",
    ).toBe(true);

    const proxy = await startReleaseProxy(baseURL ?? "http://localhost:5199");

    try {
      // 1. Failed /sw-assets.json keeps v1 intact and offline forms (New batch, Move trays, Plant health check) still open (fixes 1 & 8).
      {
        const context = await browser.newContext({
          viewport: { width: 390, height: 844 },
          hasTouch: true,
          isMobile: true,
          serviceWorkers: "allow",
        });
        await ensureOwnerSignedIn(context.request, proxy.url);
        const page = await context.newPage();

        await page.goto(proxy.url);
        await expect(
          page.getByRole("textbox", { name: /Scan a label/i }),
        ).toBeVisible();
        const v1Release = await waitForActiveRelease(page);
        expect(await runningEntryScript(page)).not.toContain("-v2.js");

        // Switch server to v2 with failing /sw-assets.json and reload online.
        proxy.setMode("v2-bad-manifest");
        await page.reload();
        await expect(
          page.getByRole("textbox", { name: /Scan a label/i }),
        ).toBeVisible();
        await page.waitForTimeout(1000);

        // Working v1 release must stay active, and no update-ready banner should appear.
        expect(await waitForActiveRelease(page)).toBe(v1Release);
        await expect(page.getByTestId("update-ready")).toHaveCount(0);

        // Go offline: app, New batch, Plant health check and Move trays still open from v1 cache.
        await context.setOffline(true);
        await page.reload();
        await expect(
          page.getByRole("textbox", { name: /Scan a label/i }),
        ).toBeVisible();
        const phoneNav = page.getByRole("navigation", { name: "Phone" });
        const newTrigger = phoneNav.getByRole("button", {
          name: "+ New",
          exact: true,
        });
        const newMenu = page.getByRole("menu", { name: "Start something new" });

        await newTrigger.click();
        await newMenu.getByRole("menuitem", { name: /^Batch\b/ }).click();
        // It opens, and says once that starting a batch needs a signal.
        await expect(
          page.getByRole("heading", { name: "Find the plant" }),
        ).toBeVisible();
        await expect(
          page.getByText(
            "What you need to start a batch couldn't be loaded. Check your signal and try again.",
          ),
        ).toBeVisible();

        await newTrigger.click();
        await newMenu
          .getByRole("menuitem", { name: /^Plant health check\b/ })
          .click();
        await expect(
          page.getByRole("heading", { name: /Where are you checking/i }),
        ).toBeVisible();

        await newTrigger.click();
        await newMenu.getByRole("menuitem", { name: /^Move trays\b/ }).click();
        await expect(
          page.getByRole("heading", { name: /^Move trays$/i }),
        ).toBeVisible();

        await context.close();
      }

      // 2. Open tab keeps cached screens across v2, slow-loading tab still sees update-ready banner,
      //    and an uncached screen hides the top banner so only one message shows (fixes 2, 3 & 6).
      {
        proxy.setMode("v1");
        const context = await browser.newContext({
          viewport: { width: 390, height: 844 },
          hasTouch: true,
          isMobile: true,
          serviceWorkers: "allow",
        });
        await ensureOwnerSignedIn(context.request, proxy.url);
        const tab1 = await context.newPage();
        const tab2 = await context.newPage();

        await tab1.goto(proxy.url);
        await expect(
          tab1.getByRole("textbox", { name: /Scan a label/i }),
        ).toBeVisible();
        const v1Release = await waitForActiveRelease(tab1);

        // Visit Production on v1 so its chunks are cached in v1, then return home.
        await tab1.getByRole("button", { name: "Production" }).first().click();
        await expect(
          tab1.getByRole("heading", { name: "Production", exact: true }),
        ).toBeVisible();
        await tab1.getByRole("button", { name: "Record", exact: true }).click();

        await tab2.goto(proxy.url);
        await expect(
          tab2.getByRole("textbox", { name: /Scan a label/i }),
        ).toBeVisible();

        // Deploy v2 (all v1 assets now 404 on the server). Delay /api/account/me on tab1 so Home mounts AFTER v2 stages.
        proxy.setMode("v2");
        await tab1.route("**/api/account/me", async (route) => {
          await new Promise((r) => setTimeout(r, 1200));
          await route.continue();
        });
        await tab1.reload();
        await expect(
          tab1.getByRole("textbox", { name: /Scan a label/i }),
        ).toBeVisible();
        await tab1.unroute("**/api/account/me");

        // Wait until v2 is active and confirm slow-loading tab1 STILL shows the update-ready banner (fix 3).
        await expect
          .poll(() => waitForActiveRelease(tab1), { timeout: 15_000 })
          .not.toBe(v1Release);
        await expect(tab1.getByTestId("update-ready")).toBeVisible();
        await expect(tab1.getByTestId("update-ready")).toContainText(
          "Save what you're doing before you reload.",
        );

        // Open tab2 (still on v1) keeps Production working from the retained previous release cache even though v1 404s on server (fix 2).
        await expect(tab2.getByTestId("update-ready")).toBeVisible();
        await tab2.getByRole("button", { name: "Production" }).first().click();
        await expect(
          tab2.getByRole("heading", { name: "Production", exact: true }),
        ).toBeVisible();

        // Now tab2 opens Settings (never cached on v1 -> 404 on server, live /index.html is v2):
        // shows Reopen Hortiplanner and hides the top update-ready banner (one message at a time, fix 6).
        await tab2
          .getByRole("button", { name: "Settings", exact: true })
          .click();
        await expect(
          tab2.getByText("Hortiplanner has been updated. Please reopen it."),
        ).toBeVisible();
        await expect(tab2.getByTestId("update-ready")).toHaveCount(0);

        await context.close();
      }

      // 3. Reopen Hortiplanner stages v2 before reloading, reports fetch failure with Try again, and lands on v2 on retry (fix 4).
      {
        proxy.setMode("v1");
        const context = await browser.newContext({
          viewport: { width: 390, height: 844 },
          hasTouch: true,
          isMobile: true,
          serviceWorkers: "allow",
        });
        await ensureOwnerSignedIn(context.request, proxy.url);
        const page = await context.newPage();

        await page.goto(proxy.url);
        await expect(
          page.getByRole("textbox", { name: /Scan a label/i }),
        ).toBeVisible();
        await waitForActiveRelease(page);

        // Deploy v2 with a failing manifest WITHOUT reloading first (so SW active cache is still v1).
        proxy.setMode("v2-bad-manifest");
        await page
          .getByRole("button", { name: "Settings", exact: true })
          .click();
        await expect(
          page.getByText("Hortiplanner has been updated. Please reopen it."),
        ).toBeVisible();

        // Clicking Reopen while staging fails says so plainly with Try again and does not reload in a loop.
        await page.getByRole("button", { name: "Reopen Hortiplanner" }).click();
        await expect(
          page.getByText(
            "The new version couldn't be fetched just now. Check your signal and try again.",
          ),
        ).toBeVisible();
        expect(await runningEntryScript(page)).not.toContain("-v2.js");

        // Once v2 is healthy, Try again stages v2 and reloads directly onto v2 (not v1).
        proxy.setMode("v2");
        await page.getByRole("button", { name: "Try again" }).click();
        await expect
          .poll(() => runningEntryScript(page), { timeout: 15_000 })
          .toContain("-v2.js");
        await expect(
          page.getByRole("heading", { name: "Settings", exact: true }),
        ).toBeVisible();

        await context.close();
      }

      // 4. Online transient HTTP 500 on a lazy chunk while server is still on v1 is NOT blamed on an update, and Try again works (fix 5).
      {
        proxy.setMode("v1");
        const context = await browser.newContext({
          viewport: { width: 390, height: 844 },
          hasTouch: true,
          isMobile: true,
          serviceWorkers: "allow",
        });
        await ensureOwnerSignedIn(context.request, proxy.url);
        const page = await context.newPage();

        await page.goto(proxy.url);
        await expect(
          page.getByRole("textbox", { name: /Scan a label/i }),
        ).toBeVisible();
        await waitForActiveRelease(page);

        proxy.setMode("v1-fail-settings-chunk");
        await page
          .getByRole("button", { name: "Settings", exact: true })
          .click();
        await expect(
          page.getByText("This screen couldn't be opened just now."),
        ).toBeVisible();
        await expect(
          page.getByText("Hortiplanner has been updated. Please reopen it."),
        ).toHaveCount(0);

        proxy.setMode("v1");
        await page.getByRole("button", { name: "Try again" }).click();
        await expect(
          page.getByRole("heading", { name: "Settings", exact: true }),
        ).toBeVisible();

        await context.close();
      }
    } finally {
      await proxy.close();
    }
  });
});
