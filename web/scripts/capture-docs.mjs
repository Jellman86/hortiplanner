import { chromium } from "@playwright/test";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webDir = resolve(here, "..");
const repoDir = resolve(webDir, "..");
const outDir = resolve(repoDir, "docs/images");

const dbPort = Number(process.env.DOCS_DB_PORT ?? "55439");
const appPort = Number(process.env.DOCS_PORT ?? "5209");
const origin = `http://localhost:${appPort}`;
const postgresImage =
  "postgres:18.6-alpine@sha256:123b17998ccaf47e53b502e8c6a1e79afd8f579c6f3eec83c563da026f957395";
const containerName = `hortiplanner-docs-db-${process.pid}`;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHealth(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server still starting.
    }
    await sleep(500);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function waitForPostgresReady(name, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const check = spawnSync(
      "docker",
      ["exec", name, "pg_isready", "-U", "postgres", "-d", "postgres"],
      { stdio: "ignore" },
    );
    if (check.status === 0) return;
    await sleep(500);
  }
  throw new Error(`Timed out waiting for PostgreSQL container ${name}`);
}

async function settle(page) {
  await page
    .waitForLoadState("networkidle", { timeout: 4_000 })
    .catch(() => {});
  await page.waitForTimeout(350);
}

async function setTheme(page, scheme) {
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
  await page.evaluate((mode) => {
    localStorage.setItem("hortiplanner:theme", mode);
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
  }, scheme);
  await page.waitForTimeout(250);
}

async function main() {
  mkdirSync(outDir, { recursive: true });

  console.log(`Starting throwaway PostgreSQL container (${containerName})...`);
  const dbStart = spawnSync(
    "docker",
    [
      "run",
      "-d",
      "--rm",
      "--name",
      containerName,
      "-e",
      "POSTGRES_PASSWORD=docs",
      "-p",
      `${dbPort}:5432`,
      postgresImage,
    ],
    { encoding: "utf8" },
  );
  if (dbStart.status !== 0) {
    throw new Error(
      `Could not start PostgreSQL container: ${dbStart.stderr || dbStart.stdout}`,
    );
  }

  let api;
  const cleanup = () => {
    if (api && !api.killed) {
      api.kill("SIGTERM");
    }
    spawnSync("docker", ["rm", "-f", containerName], { stdio: "ignore" });
  };
  process.on("SIGINT", () => {
    cleanup();
    process.exit(130);
  });
  process.on("SIGTERM", () => {
    cleanup();
    process.exit(143);
  });

  try {
    await waitForPostgresReady(containerName, 60_000);

    console.log(`Starting Hortiplanner API at ${origin}...`);
    api = spawn(
      "dotnet",
      [
        "run",
        "--project",
        resolve(repoDir, "src/Hortiplanner.Api"),
        "--configuration",
        "Release",
        "--no-launch-profile",
      ],
      {
        cwd: repoDir,
        stdio: ["ignore", "pipe", "pipe"],
        env: {
          ...process.env,
          ASPNETCORE_URLS: origin,
          ASPNETCORE_WEBROOT: resolve(webDir, "dist"),
          ConnectionStrings__Hortiplanner: `Host=localhost;Port=${dbPort};Username=postgres;Password=docs;Database=postgres`,
          Passkeys__ServerDomain: "localhost",
          Passkeys__Origin: origin,
          Setup__Token: "docs-setup-code",
          Species__Online: "false",
          Demo__Enabled: "true",
          TZ: "Europe/London",
        },
      },
    );

    const apiErrors = [];
    api.stderr.on("data", (chunk) => apiErrors.push(chunk.toString()));

    await waitForHealth(`${origin}/api/health`, 120_000);
    console.log("Hortiplanner API is healthy. Launching Chromium...");

    const browser = await chromium.launch();
    try {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 2,
        locale: "en-GB",
        timezoneId: "Europe/London",
        reducedMotion: "reduce",
        colorScheme: "light",
        serviceWorkers: "block",
      });
      const page = await context.newPage();
      page.on("dialog", (dialog) => void dialog.accept());

      const sidebar = (name) =>
        page.locator(".sidebar").getByRole("button", { name, exact: true });
      const row = (hub, name) =>
        page
          .getByRole("navigation", { name: hub })
          .getByRole("button", { name, exact: true });

      const shot = async (filename) => {
        await settle(page);
        await page.evaluate(() => {
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
        });
        await page.waitForTimeout(100);
        const dest = resolve(outDir, filename);
        await page.screenshot({ path: dest, fullPage: false });
        console.log(`Captured ${filename}`);
      };

      // 1. Initial owner setup & built-in example data.
      await page.goto(origin);
      await page.getByLabel("Setup code").fill("docs-setup-code");
      await page.getByLabel("Your name").fill("Sam Fielding");
      await page
        .getByLabel("Password (at least 8 characters)")
        .fill("docs-example-password");
      await page.getByRole("button", { name: "Use this password" }).click();
      await page
        .getByRole("heading", { name: "Hello, Sam Fielding" })
        .waitFor({ state: "visible" });

      await sidebar("Settings").click();
      await page
        .getByRole("button", { name: "Data and backups" })
        .first()
        .click();
      await page.getByRole("button", { name: "Load example data" }).click();
      await page
        .getByRole("button", { name: "Load example data" })
        .waitFor({ state: "detached", timeout: 30_000 });

      // Add a couple of example seed stock packets so Seed stock is rich too.
      await page.evaluate(async () => {
        const plantsRes = await fetch("/api/plants");
        const plants = await plantsRes.json();
        const suppliersRes = await fetch("/api/suppliers");
        const suppliers = await suppliersRes.json();
        const seedSupplier =
          suppliers.find((s) => s.name === "Example Seeds Ltd") ?? suppliers[0];
        const byName = (needle) =>
          plants.find((p) =>
            `${p.botanicalName ?? ""} ${p.commonName ?? ""}`
              .toLowerCase()
              .includes(needle),
          );
        const locationsRes = await fetch("/api/locations");
        const locations = await locationsRes.json();
        const storage = locations[0] ?? null;
        const todayIso = new Date().toISOString().slice(0, 10);
        const items = [
          {
            plant: byName("lavender") ?? plants[0],
            description: "Lavender 'Hidcote' (example packet)",
            unit: "Packets",
            initialAmount: 4,
            seedsPerPacket: 150,
            sourceReference: "EX-LAV-26A",
            originCountry: "GB",
            sowBy: "2027-09-30",
            amount: 11.4,
          },
          {
            plant: byName("coneflower") ?? plants[1] ?? plants[0],
            description: "Coneflower 'Magnus' (example packet)",
            unit: "Packets",
            initialAmount: 2,
            seedsPerPacket: 60,
            sourceReference: "EX-ECH-26B",
            originCountry: "GB",
            sowBy: "2028-03-31",
            amount: 7.8,
          },
          {
            plant: byName("foxglove") ?? plants[2] ?? plants[0],
            description: "Foxglove (example seed)",
            unit: "Grams",
            initialAmount: 5,
            sourceReference: "EX-FOX-26C",
            originCountry: "GB",
            sowBy: "2027-06-30",
            amount: 14.0,
          },
        ];
        for (const item of items) {
          const res = await fetch("/api/seed-stock", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: crypto.randomUUID(),
              plantId: item.plant?.id ?? null,
              description: item.description,
              unit: item.unit,
              initialAmount: item.initialAmount,
              seedsPerPacket: item.seedsPerPacket ?? null,
              supplierId: seedSupplier?.id ?? null,
              locationId: storage?.id ?? null,
              packetSays: null,
              sourceReference: item.sourceReference,
              sowBy: item.sowBy,
              originCountry: item.originCountry,
              supplierDocumentRef: null,
              notes: null,
              cost: {
                eventId: crypto.randomUUID(),
                answer: "Amount",
                acquiredOn: todayIso,
                amount: item.amount,
                vatBand: "Zero",
                includesVat: true,
                note: null,
              },
            }),
          });
          if (!res.ok) {
            throw new Error(
              `Seed stock POST failed (${res.status}): ${await res.text()}`,
            );
          }
        }
      });

      // 2. Hero: Record work (light + dark)
      await sidebar("Record work").click();
      await page.getByRole("heading", { name: "Recent" }).waitFor();
      await setTheme(page, "light");
      await shot("record-work-desktop-light.png");
      await setTheme(page, "dark");
      await shot("record-work-desktop-dark.png");
      await setTheme(page, "light");

      // 3. Production & Seed stock
      await sidebar("Production").click();
      await page
        .getByRole("heading", { name: "Production", exact: true })
        .waitFor();
      await shot("production-desktop-light.png");

      await row("Production", "Seed stock").click();
      await page
        .getByRole("heading", { name: "Seed stock", exact: true })
        .waitFor();
      await shot("seed-stock-desktop-light.png");

      // 4. Trace a batch & Plant health register
      await row("Production", "Trace a batch").click();
      await page
        .getByRole("heading", { name: "Trace a batch", exact: true })
        .waitFor();
      await page.locator(".place-row").first().click();
      await page.locator("h1").filter({ hasText: "Batch" }).waitFor();
      await shot("trace-batch-desktop-light.png");

      // Open a tray from Trace report -> desktop tray + phone tray + phone Edit batch
      await page.locator(".split.trace .place-row").first().click();
      await page.locator(".tray-layout").waitFor();
      await shot("tray-desktop-light.png");

      // Phone views (390 x 920 so More actions sits cleanly above the bottom nav)
      await page.setViewportSize({ width: 390, height: 920 });
      await shot("tray-phone-light.png");

      await page.setViewportSize({ width: 390, height: 844 });
      await page
        .getByRole("button", { name: "Edit batch", exact: true })
        .click();
      await page.locator(".stage-head").first().waitFor();
      await shot("edit-batch-phone-light.png");

      // Back to desktop viewport
      await page.setViewportSize({ width: 1440, height: 900 });

      await sidebar("Production").click();
      await row("Production", "Plant health register").click();
      await page
        .getByRole("heading", { name: "Plant health register", exact: true })
        .waitFor();
      await shot("plant-health-register-desktop-light.png");

      // 5. Purchases & Purchase details
      await sidebar("Buying").click();
      await page
        .getByRole("heading", { name: "Purchases", exact: true })
        .waitFor();
      await shot("purchases-desktop-light.png");

      await page.locator("table tbody tr").first().click();
      await page.locator(".hub-nav.purchase-tabs").waitFor();
      await shot("purchase-detail-desktop-light.png");

      // 6. Figures
      await sidebar("Money and figures").click();
      await row("Money and figures", "Figures").click();
      await page
        .getByRole("heading", { name: "Figures", exact: true })
        .waitFor();
      await shot("figures-desktop-light.png");

      // 7. Settings -> My account (appearance & 10 botanical app icons)
      await sidebar("Settings").click();
      await page.getByRole("heading", { name: "My account" }).waitFor();
      await shot("settings-account-desktop-light.png");

      await context.close();
    } finally {
      await browser.close();
    }

    if (apiErrors.length > 0) {
      const joined = apiErrors.join("");
      if (joined.includes("Unhandled exception")) {
        throw new Error(`API reported an unhandled exception:\n${joined}`);
      }
    }
  } finally {
    cleanup();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
