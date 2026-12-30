import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** Stands in for the server: the owner, with some parts of Hortiplanner turned off. */
async function standIn(page: Page, off: string[]) {
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/settings/features": [
        "Climate",
        "PlacesMap",
        "Passports",
        "MotherPlants",
        "Jobs",
        "Invoices",
        "Purchases",
        "BatchPhotos",
        "Assistant",
        "Costs",
        "TraySales",
        "BenchStations",
      ].map((feature) => ({ feature, on: !off.includes(feature) })),
      "/api/money/summary": { months: [], owed: 0, owedToUs: 0 },
      "/api/where-we-stand": {
        checkedAt: "2026-12-06T09:00:00Z",
        nurseryName: "Croft View Nursery",
        registrationNumber: "123456",
        passportAuthorisationStatus: "Yes",
        authorisationRenewsOn: "2027-04-01",
        needsDoingToday: [],
        comingUp: [],
        goodPractice: [],
        declarations: [],
        pastGaps: [],
        activeHolds: [],
      },
      "/api/passport-register": {
        operator: {
          nurseryName: "Croft View Nursery",
          registrationNumber: "123456",
          authorisationRenewsOn: "2027-04-01",
        },
        from: "2023-12-06",
        to: "2026-12-06",
        issued: [],
        received: [],
        examinations: [],
      },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

const sidebar = (page: Page) => page.getByRole("navigation", { name: "Main" });

test("on a desk the sidebar has the places, and Selling goes when nothing in it is on", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await standIn(page, []);
  await page.goto("/");
  await expect(sidebar(page).getByRole("button")).toHaveText([
    "Record work",
    "Jobs",
    "Production",
    "Seed store",
    "Plants",
    "Places",
    "Selling",
    "Buying",
    "Plant passports",
    "Money and figures",
  ]);

  // Selling opens on Trade invoices, with Customers in a row under the heading.
  await sidebar(page).getByRole("button", { name: "Selling" }).click();
  await expect(
    page.getByRole("heading", { name: "Trade invoices" }),
  ).toBeVisible();
  const row = page.getByRole("navigation", { name: "Selling" });
  await expect(row.getByRole("button")).toHaveText([
    "Trade invoices",
    "Customers",
  ]);
  await expect(
    row.getByRole("button", { name: "Trade invoices" }),
  ).toHaveAttribute("aria-current", "page");
  await row.getByRole("button", { name: "Customers" }).click();
  await expect(page.getByRole("heading", { name: "Customers" })).toBeVisible();
  await expect(
    sidebar(page).getByRole("button", { name: "Selling" }),
  ).toHaveAttribute("aria-current", "page");
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumbs).toContainText("Selling");

  // Plant passports opens on Where we stand, with Plant health register and Consignments beside it.
  await sidebar(page).getByRole("button", { name: "Plant passports" }).click();
  await expect(
    page.getByRole("heading", { name: "Where we stand" }),
  ).toBeVisible();
  const passportsRow = page.getByRole("navigation", {
    name: "Plant passports",
  });
  await expect(passportsRow.getByRole("button")).toHaveText([
    "Where we stand",
    "Plant health register",
    "Consignments",
  ]);

  // With jobs, trade invoices and plant passports off, Jobs, Selling and Plant passports all hide.
  await standIn(page, ["Jobs", "Invoices", "Passports"]);
  await page.reload();
  await expect(
    sidebar(page).getByRole("button", { name: "Record work" }),
  ).toBeVisible();
  await expect(sidebar(page).getByRole("button", { name: "Jobs" })).toHaveCount(
    0,
  );
  await expect(
    sidebar(page).getByRole("button", { name: "Selling" }),
  ).toHaveCount(0);
  await expect(
    sidebar(page).getByRole("button", { name: "Plant passports" }),
  ).toHaveCount(0);
});

test("on a phone More lists the places that aren't in the bar below", async ({
  page,
}) => {
  await standIn(page, ["Purchases"]);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More" })
    .click();
  await expect(page.getByRole("heading", { name: "More" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "Jobs",
    "Seed store",
    "Plants",
    "Places",
    "Selling",
    "Buying",
    "Plant passports",
    "Money and figures",
  ]);
  // Purchases is off, so Buying is just Suppliers; and Trace a batch is on Production.
  await expect(
    page.getByRole("button", { name: "Supplier invoices", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Trace a batch" })).toHaveCount(
    0,
  );

  await page.getByRole("button", { name: "Suppliers", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Suppliers" })).toBeVisible();
  // Alone in its place, so no row.
  await expect(page.getByRole("navigation", { name: "Buying" })).toHaveCount(0);
  await page.getByRole("button", { name: "Back to More" }).click();
  await expect(page.getByRole("heading", { name: "More" })).toBeVisible();
});
