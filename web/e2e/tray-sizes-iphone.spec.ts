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

/** The target is wholly on the screen, above the bottom bar and, unless it's in it, the finishing bar. */
async function expectClearOfBar(
  page: Page,
  target: Locator,
  inFinishingBar = false,
) {
  await expect(async () => {
    const [box, bar, finish] = await Promise.all([
      target.boundingBox(),
      page.locator(".bottom-nav").boundingBox(),
      page.locator("main .form-footer").boundingBox(),
    ]);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(
      inFinishingBar ? bar!.y : Math.min(bar!.y, finish!.y),
    );
  }).toPass({ timeout: 3_000 });
}

const add = (page: Page) =>
  page.getByRole("button", { name: "Add another tray size" });
const save = (page: Page) =>
  page.getByRole("button", { name: "Finish with this tray size" });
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
        page
          .getByRole("alert")
          .filter({ hasText: "Choose how many cells each tray has." }),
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
    await expectClearOfBar(page, done(page), true);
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
    if (action === "Prick out") {
      await expect(moduleTrays(page)).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByLabel("New pot size")).toHaveCount(0);
    }
    await page.getByRole("button", { name: "24", exact: true }).first().click();
    await expect(page.getByTestId("quantity")).toHaveText("24");
    if (action === "Prick out") {
      await cellsOf(page, 40).click();
    }

    // The question comes after the tray sizes, and before Done once the page is scrolled down to where Done rests.
    await expect(async () => {
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      const [tray, question, last] = await Promise.all([
        sizes(page).boundingBox(),
        anyLeft(page).boundingBox(),
        done(page).boundingBox(),
      ]);
      expect(question!.y).toBeGreaterThanOrEqual(tray!.y + tray!.height);
      expect(last!.y).toBeGreaterThanOrEqual(question!.y + question!.height);
    }).toPass({ timeout: 3_000 });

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
    await expect(
      page.getByRole("status").filter({ hasText: "24 Cosmos" }),
    ).toBeVisible();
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

test("pricking out into trays works without pot sizes and sends no pot size", async ({
  page,
}) => {
  const sent = await standInTray(page, 128, { potSizes: () => false });
  await openTransfer(page, "Prick out");
  await expect(moduleTrays(page)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("New pot size")).toHaveCount(0);
  await expect(page.getByText(/couldn't get the pot sizes/)).toHaveCount(0);
  await cellsOf(page, 104).click();
  await done(page).click();
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({
    type: "PrickedOut",
    containerKind: "Tray",
    potSizeId: null,
    quantity: 128,
    cellsPerTray: 104,
  });
});

test("the next tray starts with the size the last one went into", async ({
  page,
}) => {
  const sent = await standInTray(page, 128);
  const sameSize = page.getByTestId("same-size");
  await openTransfer(page, "Prick out");
  await expect(sameSize).toHaveCount(0);
  await cellsOf(page, 104).click();
  await done(page).click();
  await expect.poll(() => sent.length).toBe(1);

  // Nothing to choose this time: the count, the trays, the place and Done.
  await openTransfer(page, "Prick out");
  await expect(sameSize).toContainText("104");
  await expect(
    page.getByText("This is the same size as the last tray."),
  ).toBeVisible();
  await expect(
    page.getByText("These plants stay in the same place."),
  ).toBeVisible();
  await expect(moduleTrays(page)).toHaveCount(0);
  await expect(page.getByLabel("Going into")).toHaveCount(0);
  expect(await sidewaysScroll(page)).toBe(0);
  await expectAccessible(page, "Pricking out into the same size of tray");

  // The number of trays follows the count.
  await expect(sameSize).toContainText("1½ module trays");
  await page.getByRole("button", { name: "Half (64)" }).click();
  await expect(sameSize).toContainText("1 module tray");
  await done(page).click();
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1]).toMatchObject({
    quantity: 64,
    trays: 1,
    cellsPerTray: 104,
    leftInTray: null,
  });

  // Both lines open to the usual questions.
  await openTransfer(page, "Prick out");
  await page
    .getByRole("button", { name: "Change where these plants go" })
    .click();
  await expect(page.locator("main").getByLabel("Place")).toBeVisible();
  await page
    .getByRole("button", { name: "Change the tray size or number of trays" })
    .click();
  await expect(cellsOf(page, 104)).toHaveAttribute("aria-pressed", "true");
  await cellsOf(page, 40).click();
  await done(page).click();
  await expect.poll(() => sent.length).toBe(3);
  expect(sent[2]).toMatchObject({ quantity: 128, cellsPerTray: 40 });
});

test("a missing pot size list can be retried without losing a pot-on count", async ({
  page,
}) => {
  let online = false;
  const sent = await standInTray(page, 128, { potSizes: () => online });
  await page.goto("/");
  await page.getByLabel("Scan a label").fill("C000001");
  await page.getByLabel("Scan a label").press("Enter");
  await page.getByRole("heading", { name: "C000001" }).waitFor();
  const start = page.getByRole("button", { name: "Pot on", exact: true });
  if (!(await start.isVisible()))
    await page.getByRole("button", { name: /^More actions/ }).click();
  await start.click();
  await expect(page.getByText(/couldn't get the pot sizes/)).toBeVisible();
  await done(page).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "pot sizes" }),
  ).toBeFocused();
  expect(sent).toHaveLength(0);
  online = true;
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(page.getByLabel("New pot size")).toContainText("9cm");
  await done(page).click();
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({
    type: "PottedOn",
    containerKind: "PotGroup",
    quantity: 128,
  });
});
