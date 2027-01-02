import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

// Plant health examinations with notifiable-pest hold and consignment passport preview on a phone.
test.use({ viewport: { width: 390, height: 844 } });

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

function localTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

test("plant health hold and consignment passport preview work end to end", async ({
  page,
}) => {
  const today = localTodayIso();
  const trayId = "00000000-0000-0000-0000-000000000101";
  const batchId = "00000000-0000-0000-0000-000000000102";
  const consignmentId = "00000000-0000-0000-0000-000000000201";
  const packageId = "00000000-0000-0000-0000-000000000202";
  const supplierId = "00000000-0000-0000-0000-000000000301";
  const holdId = "00000000-0000-0000-0000-000000000401";

  let onHold = false;
  let released = false;
  let passportIssued = false;
  let prints = 0;

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const method = request.method();

    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, json: body });

    if (path === "/api/printers") {
      return json([
        {
          id: "00000000-0000-0000-0000-000000000801",
          name: "Shed",
          labels: ["PlantPassport"],
        },
        {
          id: "00000000-0000-0000-0000-000000000802",
          name: "Dispatch",
          labels: ["PackagePassport"],
        },
      ]);
    }
    if (path.endsWith("/print") && method === "POST") {
      expect(path).toContain("00000000-0000-0000-0000-000000000802");
      prints += 1;
      return prints === 1
        ? json({ problem: "MultiPagePassport" }, 422)
        : json({ attention: "HeadOpen" });
    }
    if (path === "/api/account/me") {
      return json({
        id: "00000000-0000-0000-0000-000000000001",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      });
    }
    if (path === "/api/bench/people") return json(null);
    if (path === "/api/settings/features") {
      return json(
        ["Passports", "Invoices", "Purchases", "Jobs", "TraySales"].map(
          (feature) => ({ feature, on: true }),
        ),
      );
    }
    if (path === "/api/assistant/status") {
      return json({ configured: false, canAsk: false });
    }
    if (path === "/api/backups/status") {
      return json({ known: true, healthy: true });
    }
    if (path === "/api/money/summary") {
      return json({ months: [], owed: 0, owedToUs: 0 });
    }
    if (path === "/api/suppliers") {
      return json([
        {
          id: supplierId,
          name: "Seed Co",
          passportRegistrationNumber: "GB 12345",
          otherRegistrations: null,
          archived: false,
        },
      ]);
    }
    if (path === "/api/containers/by-label/C000001") {
      return json({
        id: trayId,
        labelCode: "C000001",
        kind: "Tray",
        locationId: null,
        locationName: null,
        potSizeId: null,
        potSizeName: "9cm",
        stage: "Ready",
        stageSince: "2026-12-01T10:00:00Z",
        startedAt: "2026-11-01T10:00:00Z",
        contents: [
          {
            batchId,
            traceabilityCode: "B000001",
            plantId: "00000000-0000-0000-0000-000000000501",
            commonName: "Tomato",
            variety: "Sungold",
            quantity: 20,
            source: "SeedLot",
            notCounted: false,
            rough: false,
            sown: null,
            costMissing: false,
          },
        ],
      });
    }
    if (path === `/api/containers/${trayId}/plant-health`) {
      if (method === "GET") {
        return json({ onHold, releaseHoldId: onHold ? holdId : null });
      }
      if (method === "POST") {
        const body = request.postDataJSON() as { outcome: string };
        if (body.outcome === "Suspected") onHold = true;
        if (body.outcome === "Released") {
          onHold = false;
          released = true;
        }
        return json({ eventId: holdId }, 201);
      }
    }
    if (path === "/api/consignments") {
      return json([
        {
          id: consignmentId,
          number: 1,
          kind: "TradeSale",
          sentTo: "Hilltop Garden Centre",
          sentOn: today,
          packages: 1,
          passportNeeded: true,
          packagesPassported: passportIssued ? 1 : 0,
        },
      ]);
    }
    if (path === `/api/consignments/${consignmentId}`) {
      return json({
        id: consignmentId,
        number: 1,
        kind: "TradeSale",
        sentTo: "Hilltop Garden Centre",
        sentOn: today,
        notes: null,
        passportNeeded: true,
        why: "Trade sale of plants for planting.",
        packages: [
          {
            id: packageId,
            number: 1,
            lines: [
              {
                batchId,
                traceabilityCode: "B000001",
                plantName: "Tomato 'Sungold'",
                labelCode: "C000001",
                quantity: 10,
                invoiceNumber: null,
                propagatingMaterial: false,
              },
            ],
            passport: passportIssued
              ? {
                  partB: "GB 99999",
                  issuedOn: today,
                  lines: [
                    {
                      partA: "Solanum lycopersicum",
                      partC: "B000001",
                      partD: "GB",
                      rule: "Sown here",
                      quantity: 10,
                    },
                  ],
                }
              : null,
          },
        ],
      });
    }
    if (
      path ===
      `/api/consignments/${consignmentId}/packages/${packageId}/passport-draft`
    ) {
      return json({
        passport: {
          partB: "GB 99999",
          issuedOn: today,
          lines: [
            {
              partA: "Solanum lycopersicum",
              partC: "B000001",
              partD: "GB",
              rule: "Sown here",
              quantity: 10,
            },
          ],
        },
        fingerprint: "fp-preview-1",
        problems: [],
      });
    }
    if (
      path ===
      `/api/consignments/${consignmentId}/packages/${packageId}/passport`
    ) {
      passportIssued = true;
      return json({ id: "00000000-0000-0000-0000-000000000601" }, 201);
    }

    return json([]);
  });

  await page.goto("/");
  await page.getByLabel("Scan a label").fill("C000001");
  await button(page, "Open this label").click();
  await expect(page.getByRole("heading", { name: "C000001" })).toBeVisible();

  // 1. On a phone, secondary tray actions start collapsed behind More actions.
  await expect(button(page, "Plant health check")).toBeHidden();
  const moreToggle = page.getByRole("button", {
    name: /^More actions \(\d+\)$/,
  });
  await expect(moreToggle).toHaveAttribute("aria-expanded", "false");
  await moreToggle.click();
  await expect(
    page.getByRole("button", { name: "Hide more actions" }),
  ).toHaveAttribute("aria-expanded", "true");

  // Record a suspected pest examination -> tray shows plant health hold.
  await button(page, "Plant health check").click();
  await expect(
    page.getByRole("heading", { name: "Plant health check" }),
  ).toBeVisible();
  await page
    .getByLabel("I suspect a pest or disease that must be reported.")
    .check();
  await expect(page.getByText(/0300 1000 313/)).toBeVisible();
  await page.getByLabel("What did you see?").fill("Suspicious leaf spot.");
  await expectAccessible(page, "Plant health suspected");
  await button(page, "Save and put the plants on hold").click();

  await expect(
    page.getByText(
      "These plants are on a plant health hold. Keep them isolated and follow the steps under Plant health before moving, selling or treating them.",
    ),
  ).toBeVisible();

  // Owner clears the hold.
  await button(page, "Plant health check").click();
  await page
    .getByLabel("The plant health inspector has cleared the hold.")
    .check();
  await page
    .getByLabel("Who cleared the hold, and what did they say?")
    .fill("APHA inspector cleared after lab test.");
  await button(page, "Save the clearance").click();
  expect(released).toBe(true);

  // 2. Consignment package passport previews automatically and requires examination before issue.
  await button(page, "More").click();
  await button(page, "Consignments").click();
  await page.getByRole("button", { name: /Hilltop Garden Centre/ }).click();
  await expect(page.getByText("Solanum lycopersicum")).toBeVisible();
  await expect(
    page.getByText(
      "A is the botanical name, B is our registration number, C is our batch code and D is the country the plants were grown in. E is left empty.",
    ),
  ).toBeVisible();
  await expect(button(page, "Issue its passport")).toBeDisabled();
  await expect(
    page.getByText(
      "Tick the box above to confirm you've examined the plants in this package.",
    ),
  ).toBeVisible();
  await page
    .getByLabel(
      "I've examined the plants in this package just now and they're fit to move",
    )
    .check();
  await expect(button(page, "Issue its passport")).toBeEnabled();
  await expectAccessible(page, "Consignment passport preview");
  await button(page, "Issue its passport").click();
  await button(page, "Print the passport").click();
  await expect(page.getByRole("status")).toContainText("print every page");
  await expect(
    page.getByRole("link", { name: "Open the PDF instead" }),
  ).toHaveAttribute("href", new RegExp("/api/labels/passports/" + packageId));
  // The label was taken, but the printer can't get it out until someone goes to it.
  await button(page, "Print the passport").click();
  await expect(page.getByText("It has been sent to Dispatch.")).toBeVisible();
  await expect(
    page.getByText(
      "Its print head is open. Nothing will come out until you close it.",
    ),
  ).toBeVisible();
});

test("a consignment sent on a past date offers no way to issue a late passport", async ({
  page,
}) => {
  // Held in the year the plants went, so their date is said without it whenever the test runs.
  await page.clock.setFixedTime(new Date("2026-12-10T10:00:00Z"));
  const consignmentId = "00000000-0000-0000-0000-000000000299";
  const packageId = "00000000-0000-0000-0000-000000000298";
  const batchId = "00000000-0000-0000-0000-000000000102";

  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, json: body });

    if (path === "/api/account/me") {
      return json({
        id: "00000000-0000-0000-0000-000000000001",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      });
    }
    if (path === "/api/bench/people") return json(null);
    if (path === "/api/settings/features") {
      return json(
        ["Passports", "Invoices", "Purchases", "Jobs", "TraySales"].map(
          (feature) => ({ feature, on: true }),
        ),
      );
    }
    if (path === "/api/backups/status") {
      return json({ known: true, healthy: true });
    }
    if (path === "/api/money/summary") {
      return json({ months: [], owed: 0, owedToUs: 0 });
    }
    if (path === "/api/consignments") {
      return json([
        {
          id: consignmentId,
          number: 2,
          kind: "TradeSale",
          sentTo: "Hilltop Garden Centre",
          sentOn: "2026-12-04",
          packages: 1,
          passportNeeded: true,
          packagesPassported: 0,
        },
      ]);
    }
    if (path === `/api/consignments/${consignmentId}`) {
      return json({
        id: consignmentId,
        number: 2,
        kind: "TradeSale",
        sentTo: "Hilltop Garden Centre",
        sentOn: "2026-12-04",
        notes: null,
        passportNeeded: true,
        why: "Trade sale of plants for planting.",
        packages: [
          {
            id: packageId,
            number: 1,
            lines: [
              {
                batchId,
                traceabilityCode: "B000001",
                plantName: "Tomato 'Sungold'",
                labelCode: "C000001",
                quantity: 10,
                invoiceNumber: null,
                propagatingMaterial: false,
              },
            ],
            passport: null,
          },
        ],
      });
    }
    return json([]);
  });

  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Consignments").click();
  await page.getByRole("button", { name: /Hilltop Garden Centre/ }).click();
  await expect(
    page.getByText(
      "These plants went on 4 December. A plant passport has to go with them, so it can't be made now. Contact your plant health inspector about what to do.",
    ),
  ).toBeVisible();
  await expect(button(page, "Issue its passport")).toHaveCount(0);
  await expect(button(page, "Preview the passport")).toHaveCount(0);
  await expect(
    page.getByLabel(
      "I've examined the plants in this package just now and they're fit to move",
    ),
  ).toHaveCount(0);
  await expect(button(page, "Record what was done")).toBeVisible();
});
