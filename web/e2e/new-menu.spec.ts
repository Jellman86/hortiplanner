import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import { nurseryId, pretendNursery, type Examination } from "./pretendNursery";

test.use({ viewport: { width: 1440, height: 900 } });

test("the New menu opens by click and by N, and closes by keyboard and outside click", async ({
  page,
}) => {
  await pretendNursery(page);
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "+ New", exact: true });
  const menu = page.getByRole("menu", { name: "Start something new" });
  const batch = menu.getByRole("menuitem", { name: /^Batch Sow seed/ });
  await trigger.click();
  await expect(batch).toBeFocused();
  await expectAccessible(page, "The New menu on a desk");
  await expect(menu).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await expect(menu.getByRole("menuitem", { name: "Job" })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(batch).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press("n");
  await expect(batch).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(menu).toBeHidden();
  await expect(
    page.getByRole("button", { name: /Needs a look/ }),
  ).toBeFocused();
  await page.keyboard.press("n");
  await expect(batch).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(menu).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Search", exact: true }),
  ).toBeFocused();
  // With the mouse resting on another button, one Escape closes its tip and the menu.
  await page.getByRole("button", { name: /Needs a look/ }).hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("n");
  await expect(batch).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("tooltip")).not.toContainText("needs a look");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.mouse.click(8, 400);
  await expect(menu).toBeHidden();
  const scan = page.locator("main input").first();
  await scan.press("n");
  await expect(scan).toHaveValue("n");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const search = page.getByRole("combobox", { name: /Search for a tray/ });
  await search.press("n");
  await expect(search).toHaveValue("n");
  await expect(menu).toBeHidden();
});

test("Batch and Supplier invoice open their first new step", async ({
  page,
}) => {
  await pretendNursery(page);
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "+ New", exact: true });
  await trigger.click();
  await page.getByRole("menuitem", { name: /^Batch Sow seed/ }).click();
  await expect(
    page.getByRole("heading", { name: "Where is this batch from?" }),
  ).toBeVisible();
  await trigger.click();
  await page.getByRole("menuitem", { name: "Supplier invoice" }).click();
  await expect(
    page.getByRole("heading", { name: "Add a supplier invoice" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Fill in from an invoice" }),
  ).toBeVisible();
});

test("the health check wizard, from + New to saved", async ({ page }) => {
  const sent: Examination[] = [];
  const places = [
    { id: nurseryId(1), name: "Bench 3" },
    { id: nurseryId(2), name: "Bay A" },
  ];
  await pretendNursery(page, {
    sent,
    places,
    trays: places.map((place, i) => ({
      id: nurseryId(101 + i),
      labelCode: `C00010${i + 1}`,
      commonName: "Basil",
      placeId: place.id,
    })),
  });
  await page.goto("/");
  await page.getByRole("button", { name: "+ New", exact: true }).click();
  await page.getByRole("menuitem", { name: "Plant health check" }).click();
  await page.getByLabel(/Bench 3/).check();
  await page.getByLabel(/Bay A/).check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Change C000102" }).click();
  await page
    .getByRole("group", { name: "What you found on C000102" })
    .getByRole("button", { name: "Minor problem" })
    .click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Please write down what you found on C000102.",
  );
  await expect(page.getByLabel("What did you see on C000102?")).toBeFocused();
  await page.getByLabel("What did you see on C000102?").fill("Aphids.");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByText(
      "2 trays checked: 1 with no concerns and 1 minor problem (aphids on C000102).",
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Tick the box above to confirm you've looked at the plants before saving.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save the check for 2 trays" }),
  ).toBeDisabled();
  await page.getByLabel("I've looked at the plants in these places.").check();
  await page
    .getByRole("button", { name: "Save the check for 2 trays" })
    .click();
  await expect(
    page.getByText(
      "The plant health check is saved for 2 trays. A minor problem was noted.",
    ),
  ).toBeVisible();
  expect(sent.map(({ body }) => body.outcome).sort()).toEqual([
    "Clear",
    "MinorProblem",
  ]);
});

test("staff see the growing work in one column, and N leaves an open dialog alone", async ({
  page,
}) => {
  await pretendNursery(page, { owner: false });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "+ New", exact: true });
  const menu = page.getByRole("menu", { name: "Start something new" });
  await trigger.click();
  await expect(menu.getByRole("menuitem")).toHaveCount(4);
  await expect(menu.getByRole("group")).toHaveCount(1);
  expect((await menu.boundingBox())!.width).toBeLessThan(400);
  await page.keyboard.press("Escape");

  await page.evaluate(() => {
    const dialog = document.createElement("dialog");
    dialog.innerHTML = "<button>Close</button>";
    document.body.append(dialog);
    dialog.showModal();
  });
  await page.keyboard.press("n");
  await expect(menu).toBeHidden();
});

test("benches that share a name are told apart", async ({ page }) => {
  const places = [
    { id: nurseryId(1), name: "Greenhouse 1" },
    { id: nurseryId(2), name: "Bench 1", parentId: nurseryId(1) },
    { id: nurseryId(3), name: "Greenhouse 2" },
    { id: nurseryId(4), name: "Bench 1", parentId: nurseryId(3) },
  ];
  await pretendNursery(page, {
    places,
    trays: [places[1], places[3]].map((place, index) => ({
      id: nurseryId(101 + index),
      labelCode: `C00010${index + 1}`,
      commonName: "Basil",
      placeId: place.id,
    })),
  });
  await page.goto("/");
  await page.getByRole("button", { name: "+ New", exact: true }).click();
  await page.getByRole("menuitem", { name: "Plant health check" }).click();
  await page.getByRole("checkbox", { name: /^Greenhouse 1/ }).check();
  await page
    .getByRole("checkbox", { name: /^Bench 1 In Greenhouse 2/ })
    .check();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByRole("heading", { name: "Greenhouse 1, Bench 1" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Greenhouse 2, Bench 1" }),
  ).toBeVisible();
});

test("the menu stays open when Record work finishes loading behind it", async ({
  page,
}) => {
  await pretendNursery(page);
  let answer = () => {};
  const held = new Promise<void>((resolve) => (answer = resolve));
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    // Who is signed in and what's turned on show the screen; everything it lists waits.
    if (!/account|features|bench|assistant/.test(path)) await held;
    await route.fallback();
  });
  await page.goto("/");
  await page.getByRole("button", { name: "+ New", exact: true }).click();
  const menu = page.getByRole("menu", { name: "Start something new" });
  await expect(menu).toBeVisible();
  const loaded = page.waitForResponse("**/api/production");
  answer();
  await loaded;
  await page.waitForTimeout(500);
  await expect(menu).toBeVisible();
});
