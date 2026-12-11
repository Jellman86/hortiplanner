import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import { pretendNursery } from "./pretendNursery";

test.use({ viewport: { width: 390, height: 844 } });

test("the bottom bar's New button opens a sheet", async ({ page }) => {
  await pretendNursery(page, { owner: false, features: ["Passports"] });
  await page.goto("/");
  const trigger = page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "+ New", exact: true });
  await trigger.click();
  const menu = page.getByRole("menu", { name: "Start something new" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitem")).toHaveCount(3);
  await expect(
    menu.getByRole("menuitem", { name: "Plant health check" }),
  ).toHaveCount(0);
  const sheet = await menu.boundingBox();
  expect(sheet!.y + sheet!.height).toBeGreaterThan(810);
  await expectAccessible(page, "The New menu's sheet on a phone");
  await page.getByRole("button", { name: "Close this menu" }).click();
  await expect(menu).toBeHidden();
  await trigger.click();
  await menu.getByRole("menuitem", { name: /^Batch Sow seed/ }).click();
  await expect(
    page.getByRole("heading", { name: "Where is this batch from?" }),
  ).toBeVisible();
});
