import { expect, test } from "./fixtures";
import {
  cellsOf,
  moduleTrays,
  openTransfer,
  sidewaysScroll,
  standInTray,
} from "./trayActions";

for (const action of ["Prick out", "Pot on"] as const) {
  for (const plants of [128, "uncounted"] as const) {
    test(`${action} at a desk with ${plants} plants`, async ({ page }) => {
      await page.setViewportSize({ width: 1600, height: 900 });
      const sent = await standInTray(page, plants);
      await openTransfer(page, action);
      await moduleTrays(page).click();
      await cellsOf(page, 104).click();
      const save = page.getByRole("button", {
        name: "Finish with this tray size",
      });
      await expect(save).toBeVisible();
      await save.press("Enter");
      await page
        .getByRole("button", { name: "Add another tray size" })
        .press("Enter");
      if (plants === "uncounted")
        await page.getByRole("button", { name: "+10", exact: true }).click();
      await cellsOf(page, 30).click();
      const cards = page
        .getByRole("group", { name: "Tray sizes" })
        .getByRole("region");
      for (const width of [1600, 1280, 768]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await sidewaysScroll(page)).toBe(0);
        if (width >= 1280) {
          const main = await page.locator("main.action-frame").boundingBox();
          expect(main!.width).toBeGreaterThan(width - 350);
          const [one, two] = await Promise.all([
            cards.first().boundingBox(),
            cards.last().boundingBox(),
          ]);
          expect(one!.y).toBe(two!.y);
          expect(one!.x + one!.width).toBeLessThan(two!.x);
        }
      }
      const done = page.getByRole("button", { name: "Done" });
      if (plants === "uncounted") {
        await done.press("Enter");
        await expect(
          page.getByRole("group", { name: "Any left in the tray?" }),
        ).toBeFocused();
        expect(sent).toHaveLength(0);
        await page.getByRole("button", { name: "None left" }).press("Space");
      }
      await done.press("Enter");
      await expect.poll(() => sent.length).toBe(1);
      expect(sent[0]).toMatchObject({
        type: action === "Pot on" ? "PottedOn" : "PrickedOut",
        quantity: plants === "uncounted" ? 1 : 104,
        cellsPerTray: 104,
        otherSizes: [
          { quantity: plants === "uncounted" ? 10 : 24, cellsPerTray: 30 },
        ],
      });
    });
  }
}

test("a shared bench tablet keeps tray sizes inside the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await standInTray(page, 128);
  await page.route("**/api/bench/people", (route) =>
    route.fulfill({ json: [] }),
  );
  await openTransfer(page, "Prick out");
  await expect(page.locator(".bench-layout")).toBeVisible();
  await moduleTrays(page).click();
  await cellsOf(page, 104).click();
  await page.getByRole("button", { name: "Add another tray size" }).click();
  await cellsOf(page, 30).click();
  expect(await sidewaysScroll(page)).toBe(0);
  await expect(page.getByTestId("all-sizes")).toContainText(
    "128 in 2 tray sizes",
  );
});
