import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

/** Stands in for the server: the owner signed in, one supplier, the VAT rates (unless they fail), and what's saved. */
async function standIn(
  page: Page,
  saved: unknown[],
  { ratesFail = false } = {},
) {
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;

    if (path === "/api/purchases" && request.method() === "POST") {
      saved.push(request.postDataJSON());
      await route.fulfill({ status: 201, json: {} });
      return;
    }

    if (path === "/api/settings/vat-rates") {
      await (ratesFail
        ? route.fulfill({ status: 500, body: "" })
        : route.fulfill({
            json: { standard: 20, reduced: 5, changes: [] },
          }));
      return;
    }

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/suppliers": [
        { id: "0193a6f0-0000-7000-8000-0000000000b1", name: "Hillside Plants" },
      ],
      "/api/money/summary": { months: [], owed: 0, owedToUs: 0 },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

async function openPurchases(page: Page) {
  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Purchases").click();
  await button(page, "Add a purchase").click();
}

test("the VAT on each item is worked out, adding up to the VAT on the total", async ({
  page,
}) => {
  const saved: unknown[] = [];
  await standIn(page, saved);
  await openPurchases(page);

  await page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select")
    .selectOption({ label: "Hillside Plants" });
  const items = page.locator(".card", { has: page.getByLabel("Item") });
  const costs = page.getByLabel("Cost before VAT (£)");
  const vats = page.getByLabel("VAT (£)", { exact: true });
  const rates = page.getByLabel("VAT rate");

  // Three items at 33p: 6.6p of VAT apiece, and 20p on the total, as the invoice shows it.
  for (const [index, name] of ["Lavender", "Rosemary", "Thyme"].entries()) {
    if (index > 0) {
      await button(page, "Add another item").click();
    }

    await items.nth(index).getByLabel("Item").fill(name);
    await costs.nth(index).fill("0.33");
  }

  await expect(vats.nth(0)).toHaveValue("0.07");
  await expect(vats.nth(1)).toHaveValue("0.07");
  await expect(vats.nth(2)).toHaveValue("0.06");
  await expect(page.getByText("VAT at 20%: £0.20")).toBeVisible();

  // Edible plants are zero rated, and a figure typed in is kept.
  await rates.nth(2).selectOption("0");
  await expect(vats.nth(2)).toHaveValue("0.00");
  await expect(vats.nth(0)).toHaveValue("0.07");
  await expect(vats.nth(1)).toHaveValue("0.06");
  await vats.nth(0).fill("0.10");
  await expect(vats.nth(1)).toHaveValue("0.07");
  await expect(page.getByText("Cost before VAT: £0.99")).toBeVisible();
  await expect(page.getByText("VAT at 20%: £0.17")).toBeVisible();
  await expect(page.getByText("Total with VAT: £1.16")).toBeVisible();
  await expectAccessible(page, "Purchases, adding one with VAT");

  // An emptied box goes back to the VAT worked out for it.
  await vats.nth(0).fill("");
  await costs.nth(0).click();
  await expect(vats.nth(0)).toHaveValue("0.07");

  // An item put in by mistake can be taken out before saving.
  await button(page, "Add another item").click();
  await items.nth(3).getByLabel("Item").fill("Typed by mistake");
  await costs.nth(3).fill("50");
  await expect(page.getByText("Cost before VAT: £50.99")).toBeVisible();
  await items.nth(3).getByRole("button", { name: "Remove this item" }).click();
  await expect(items).toHaveCount(3);
  await expect(page.getByText("Cost before VAT: £0.99")).toBeVisible();

  await button(page, "Save purchase").click();
  await expect.poll(() => saved.length).toBe(1);
  const body = saved[0] as { lines: { netCost: number; vat: number }[] };
  expect(body.lines.map((line) => [line.netCost, line.vat])).toEqual([
    [0.33, 0.07],
    [0.33, 0.06],
    [0.33, 0],
  ]);
});

test("without the VAT rates, the VAT is typed in by hand", async ({ page }) => {
  await standIn(page, [], { ratesFail: true });
  await openPurchases(page);

  await expect(
    page.getByText(
      "The VAT rates couldn't be fetched just now, so please type in the VAT for each item.",
    ),
  ).toBeVisible();
  await expect(page.getByLabel("VAT rate")).toHaveCount(0);
  await page.getByLabel("Cost before VAT (£)").fill("10");
  await expect(page.getByLabel("VAT (£)", { exact: true })).toHaveValue("");
  await page.getByLabel("VAT (£)", { exact: true }).fill("2");
  await expect(page.getByText("Total with VAT: £12.00")).toBeVisible();
});
