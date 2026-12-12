import type { Locator, Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import {
  cellsOf,
  moduleTrays,
  openTransfer,
  sidewaysScroll,
  standInTray,
  type Transfer,
} from "./trayActions";

// Pricking out and potting on into trays on a phone, where every question is in one long column above the bottom bar.

/** On the screen, with none of it behind the bar along the bottom. */
async function expectClearOfBar(page: Page, target: Locator) {
  await expect(async () => {
    const [box, bar] = await Promise.all([
      target.boundingBox(),
      page.locator(".bottom-nav").boundingBox(),
    ]);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(bar!.y);
  }).toPass({ timeout: 3_000 });
}

const add = (page: Page) =>
  page.getByRole("button", { name: "Add another tray size" });
const save = (page: Page) =>
  page.getByRole("button", { name: "Save this tray size" });
const done = (page: Page) => page.getByRole("button", { name: "Done" });
const sizes = (page: Page) => page.getByRole("group", { name: "Tray sizes" });
const anyLeft = (page: Page) =>
  page.getByRole("group", { name: "Any left in the tray?" });

for (const action of ["Prick out", "Pot on"] as Transfer[]) {
  test(`${action}: a tray size is saved, changed and followed by another on a phone`, async ({
    page,
  }) => {
    const sent = await standInTray(page, 128);
    await openTransfer(page, action);
    await moduleTrays(page).click();

    // Both buttons bring the missing cells question into view.
    for (const button of [add(page), save(page)]) {
      await button.click();
      const question = page.getByRole("group", { name: "Cells in each tray" });
      await expect(question).toBeFocused();
      await expect(
        page.getByText("Choose how many cells each tray has."),
      ).toBeVisible();
      await expectClearOfBar(page, question);
    }
    await expect(sizes(page).getByRole("region")).toHaveCount(1);

    // Saving closes it to what it holds, and the next step is in reach without scrolling.
    await cellsOf(page, 104).click();
    await save(page).click();
    await expect(save(page)).toHaveCount(0);
    const first = sizes(page).getByRole("region", { name: "Tray size 1" });
    await expect(first.getByRole("heading")).toBeFocused();
    await expect(first).toContainText("128 plants");
    await expect(first).toContainText(
      "128 cells used in 1½ module trays of 104",
    );
    await expectClearOfBar(page, first);
    await expectClearOfBar(page, add(page));
    await expect(
      page.getByText("Nothing is recorded until you press Done."),
    ).toBeVisible();
    expect(sent).toHaveLength(0);

    // The full tray keeps its plants and the rest start the next size, which opens where it can be seen.
    await add(page).click();
    const second = sizes(page).getByRole("region", { name: "Tray size 2" });
    await expect(second.getByRole("heading")).toBeFocused();
    await expectClearOfBar(page, second.getByRole("heading"));
    await expect(second.getByTestId("quantity")).toHaveText("24");
    await cellsOf(page, 30).click();
    await save(page).click();
    await expect(first).toContainText("104 plants");
    await expect(second).toContainText("24 cells used in 1 module tray of 30");
    await expect(page.getByTestId("all-sizes")).toHaveText(
      "128 in 2 tray sizes, with none left here",
    );

    // Changing the first and coming back keeps every answer.
    await page.getByRole("button", { name: "Change tray size 1" }).click();
    await expect(cellsOf(page, 104)).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "−1", exact: true }).click();
    await save(page).click();
    await expect(first).toContainText("103 plants");
    await expect(page.getByTestId("all-sizes")).toHaveText(
      "127 in 2 tray sizes, leaving 1 here",
    );

    await done(page).scrollIntoViewIfNeeded();
    await expectClearOfBar(page, done(page));
    await done(page).click();
    await expect.poll(() => sent.length).toBe(1);
    expect(sent[0]).toMatchObject({
      quantity: 103,
      trays: 1,
      cellsPerTray: 104,
      otherSizes: [{ quantity: 24, trays: 1, cellsPerTray: 30 }],
    });
  });

  test(`${action}: Done on an uncounted tray asks what's left instead of going grey`, async ({
    page,
  }) => {
    const sent = await standInTray(page, "uncounted", { delay: 300 });
    await openTransfer(page, action);
    await page.getByRole("button", { name: "24", exact: true }).first().click();

    // The question comes after the tray sizes and before Done.
    const [tray, question, last] = await Promise.all([
      sizes(page).boundingBox(),
      anyLeft(page).boundingBox(),
      done(page).boundingBox(),
    ]);
    expect(question!.y).toBeGreaterThanOrEqual(tray!.y + tray!.height);
    expect(last!.y).toBeGreaterThanOrEqual(question!.y + question!.height);

    await expect(done(page)).toBeEnabled();
    await done(page).click();
    await expect(anyLeft(page)).toBeFocused();
    await expect(anyLeft(page)).toHaveAccessibleDescription(
      "Choose one of these to say what is left in the tray, then press Done again.",
    );
    await expectClearOfBar(page, anyLeft(page));
    expect(sent).toHaveLength(0);
    await expectAccessible(page, `${action}: what's left is missing`);

    await page.getByRole("button", { name: "Leave uncounted" }).click();
    await expect(page.getByText("then press Done again")).toHaveCount(0);

    // However many times it's pressed, it's recorded once.
    await done(page).evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
    await expect(page.getByRole("status")).toContainText("24 Cosmos");
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      quantity: 24,
      leftInTray: null,
      keepUncounted: true,
    });
  });
}

test("the tray sizes never scroll sideways on a phone", async ({ page }) => {
  await standInTray(page, "uncounted");
  await openTransfer(page, "Prick out");
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 780 });
    await moduleTrays(page).click();
    await cellsOf(page, 104).click();
    expect(await sidewaysScroll(page), `one open at ${width}`).toBe(0);
    await page.getByRole("button", { name: "+10", exact: true }).click();
    await add(page).click();
    await page.getByRole("button", { name: "+10", exact: true }).click();
    expect(await sidewaysScroll(page), `two, one open at ${width}`).toBe(0);
    await done(page).click();
    expect(await sidewaysScroll(page), `a missing answer at ${width}`).toBe(0);
    await page.getByRole("button", { name: "Remove tray size 2" }).click();
    await page.getByRole("button", { name: "Change tray size 1" }).click();
  }
});

test("a typed count and a custom module size survive changing cards and destinations", async ({
  page,
}) => {
  const sent = await standInTray(page, 128);
  await openTransfer(page, "Pot on");
  await moduleTrays(page).click();
  await page.getByRole("button", { name: "Another size", exact: true }).click();
  const custom = page.getByRole("textbox", { name: "Cells in each tray" });
  await custom.fill("103");
  const typeCount = page.getByRole("button", { name: "Type a number instead" });
  // Scroll from the custom cell input before tapping, as a person would.
  await typeCount.evaluate((button) =>
    button.scrollIntoView({ block: "center" }),
  );
  await typeCount.click();
  const count = page.getByRole("spinbutton", { name: "How many" });
  for (const invalid of ["", "129", "3.5"]) {
    await count.fill(invalid);
    await done(page).click();
    await expect(count).toBeFocused();
    await expect(count).toHaveValue(invalid);
    expect(sent).toHaveLength(0);
  }
  await count.fill("100");
  await page.getByRole("button", { name: "Half a tray more" }).click();
  await save(page).click();
  await add(page).click();
  await expect(page.getByTestId("quantity")).toHaveText("28");
  await cellsOf(page, 30).click();
  await save(page).click();
  const destination = page.getByLabel("Going into");
  await destination.selectOption("BenchLot");
  await expect(page.getByTestId("quantity")).toHaveText("128");
  await destination.selectOption("Tray");
  await page.getByRole("button", { name: "Change tray size 1" }).click();
  await expect(custom).toHaveValue("103");
  await expect(page.getByTestId("trays")).toHaveText("1½");
  await expect(page.getByTestId("quantity")).toHaveText("100");
  await done(page).click();
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({
    quantity: 100,
    cellsPerTray: 103,
    trays: 1.5,
    otherSizes: [{ quantity: 28, cellsPerTray: 30, trays: 1 }],
  });
});

test("a missing pot size list can be retried without losing a tray", async ({
  page,
}) => {
  let online = false;
  const sent = await standInTray(page, 128, { potSizes: () => online });
  await openTransfer(page, "Prick out");
  await expect(page.getByText(/couldn't get the pot sizes/)).toBeVisible();
  await save(page).click();
  await done(page).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "pot sizes" }),
  ).toBeFocused();
  expect(sent).toHaveLength(0);
  online = true;
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(page.getByLabel("New pot size")).toContainText("9cm");
  await expect(sizes(page)).toContainText("128 plants");
  await done(page).click();
  await expect.poll(() => sent.length).toBe(1);
});
