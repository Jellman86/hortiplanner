import { chromium } from "@playwright/test";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webDir = resolve(here, "..");
const repoDir = resolve(webDir, "..");
const outDir = resolve(repoDir, "docs/images");

const existingOrigin = process.env.DOCS_ORIGIN ?? "";
const existingStorageState = process.env.DOCS_STORAGE_STATE ?? "";
const dbPort = Number(process.env.DOCS_DB_PORT ?? "55439");
const appPort = Number(process.env.DOCS_PORT ?? "5209");
const origin = existingOrigin || `http://localhost:${appPort}`;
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

/** Changes the theme the way My account does, then makes sure the page really is dark or light. */
async function setTheme(page, scheme) {
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
  await page.evaluate(
    (mode) => localStorage.setItem("hortiplanner.theme", mode),
    scheme,
  );
  await page.reload();
  await settle(page);
  const background = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  const parts = background.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  if (!parts) {
    throw new Error(`Couldn't read the page's colour: ${background}`);
  }
  const [r, g, b] = parts.slice(1).map(Number);
  const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (scheme === "dark" ? brightness > 80 : brightness < 180) {
    throw new Error(`The page isn't ${scheme}: its colour is ${background}`);
  }
}

async function main() {
  mkdirSync(outDir, { recursive: true });

  let api;
  const startedOwnStack = !existingOrigin;
  const cleanup = () => {
    if (!startedOwnStack) return;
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
    if (startedOwnStack) {
      console.log(
        `Starting throwaway PostgreSQL container (${containerName})...`,
      );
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
          `127.0.0.1:${dbPort}:5432`,
          postgresImage,
        ],
        { encoding: "utf8" },
      );
      if (dbStart.status !== 0) {
        throw new Error(
          `Could not start PostgreSQL container: ${dbStart.stderr || dbStart.stdout}`,
        );
      }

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
            Email__Disabled: "true",
            TZ: "Europe/London",
          },
        },
      );
    }

    const apiErrors = [];
    api?.stderr.on("data", (chunk) => apiErrors.push(chunk.toString()));

    await waitForHealth(`${origin}/api/health`, 120_000);
    console.log("Hortiplanner API is healthy. Launching Chromium...");

    const browser = await chromium.launch();
    try {
      const context = await browser.newContext({
        ...(existingStorageState ? { storageState: existingStorageState } : {}),
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 2,
        locale: "en-GB",
        timezoneId: "Europe/London",
        reducedMotion: "reduce",
        colorScheme: "light",
        serviceWorkers: "block",
      });
      await context.addInitScript(() => {
        if (!localStorage.getItem("hortiplanner.theme")) {
          localStorage.setItem("hortiplanner.theme", "light");
        }
      });
      const page = await context.newPage();
      page.on("dialog", (dialog) => void dialog.accept());

      const sidebar = (name) =>
        page.locator(".sidebar").getByRole("button", { name, exact: true });
      const shot = async (filename) => {
        await settle(page);
        // Off to one side, so no button looks as if it's being pointed at.
        await page.mouse.move(0, 0);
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

      await page.goto(origin);

      if (!existingStorageState) {
        // 1. Initial owner setup & built-in example data.
        await page.getByLabel("Setup code").fill("docs-setup-code");
        await page.getByLabel("Your name").fill("Sam Fielding");
        await page
          .getByLabel("Password (at least 12 characters)")
          .fill("docs-example-password");
        await page.getByRole("button", { name: "Use this password" }).click();
        await page
          .getByRole("heading", { name: "Hello, Sam Fielding" })
          .waitFor({ state: "visible" });

        // A new nursery, for Getting started.
        await page
          .getByRole("heading", { name: "Get your nursery ready" })
          .waitFor();
        await page.getByLabel("Nursery name").fill("Example Nursery");
        await page
          .getByLabel("Address", { exact: true })
          .fill("1 Example Lane\nExampletown\nEX1 1EX");
        await shot("get-ready-desktop-light.png");

        // An invented name and address, so the finished screens don't ask for them.
        await sidebar("Settings").click();
        await page.getByRole("button", { name: "Nursery details" }).click();
        await page.getByLabel("Name", { exact: true }).fill("Example Nursery");
        await page
          .getByLabel("Address", { exact: true })
          .fill("1 Example Lane\nExampletown\nEX1 1EX");
        await page
          .getByLabel("Plant health registration number")
          .fill("GB-00000");
        await page.getByText("Yes, APHA has authorised us").click();
        await page.getByRole("button", { name: "Save details" }).click();
        await page
          .getByText("The nursery's details have been saved.")
          .waitFor();

        await page
          .getByRole("button", { name: "Data and backups" })
          .first()
          .click();
        await page.getByRole("button", { name: "Load example data" }).click();
        await page
          .getByRole("button", { name: "Load example data" })
          .waitFor({ state: "detached", timeout: 30_000 });

        // Add synthetic example seed packets so Seed store is rich too.
        await page.evaluate(async () => {
          const plantsRes = await fetch("/api/plants");
          const plants = await plantsRes.json();
          const suppliersRes = await fetch("/api/suppliers");
          const suppliers = await suppliersRes.json();
          const seedSupplier =
            suppliers.find((s) => s.name === "Example Seeds Ltd") ??
            suppliers[0];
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
      }

      // 2. The first screen, light and dark, for the README and the list of guides
      await sidebar("Record work").click();
      await page.getByRole("heading", { name: "Recent" }).waitFor();
      await setTheme(page, "dark");
      await page.getByRole("heading", { name: "Recent" }).waitFor();
      await shot("record-work-desktop-dark.png");
      await setTheme(page, "light");
      await page.getByRole("heading", { name: "Recent" }).waitFor();
      await shot("record-work-desktop-light.png");

      // 3. The first screen and a tray on a phone
      const wide = { width: 1440, height: 900 };
      const phone = { width: 390, height: 844 };
      await page.setViewportSize(phone);
      await shot("record-work-phone-light.png");
      await page.getByLabel("Scan a label or type its code").fill("C000001");
      await page.getByRole("button", { name: "Open this label" }).click();
      await page.getByRole("button", { name: /^More actions/ }).waitFor();
      await shot("tray-phone-light.png");
      await page.setViewportSize(wide);

      // 4. Production
      await sidebar("Production").click();
      await page
        .getByRole("heading", { name: "Production", exact: true })
        .waitFor();
      await shot("production-desktop-light.png");

      // 5. The bell
      await page.getByRole("button", { name: /^Needs a look/ }).click();
      await page
        .getByRole("heading", { name: "Needs a look", exact: true })
        .waitFor();
      await shot("needs-a-look-desktop-light.png");

      // 6. Seed store
      await sidebar("Seed store").click();
      await page
        .getByRole("heading", { name: "Seed store", exact: true })
        .waitFor();
      await shot("seed-store-desktop-light.png");

      // 7. A supplier's invoice
      await sidebar("Buying").click();
      await page
        .getByRole("heading", { name: "Supplier invoices", exact: true })
        .waitFor();
      await page.locator("table tbody tr").first().click();
      await page.getByRole("heading", { name: /^Items \(/ }).waitFor();
      await shot("supplier-invoice-desktop-light.png");

      // 8. Where we stand
      await sidebar("Plant passports").click();
      await page
        .getByRole("heading", { name: "Where we stand", exact: true })
        .waitFor();
      await shot("where-we-stand-desktop-light.png");

      // 9. Labels on sticker sheets
      await sidebar("Record work").click();
      await page.getByRole("button", { name: /^Print labels on A4/ }).click();
      await page
        .getByRole("heading", { name: "Print labels on A4", exact: true })
        .waitFor();
      await page.getByRole("checkbox", { name: /^C000001/ }).check();
      await page.getByRole("checkbox", { name: /^C000002/ }).check();
      await page.getByRole("button", { name: /^Make the labels/ }).waitFor();
      await shot("print-labels-desktop-light.png");

      // 10. Money
      await sidebar("Money and figures").click();
      await page.getByRole("heading", { name: "Money", exact: true }).waitFor();
      await shot("money-desktop-light.png");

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
