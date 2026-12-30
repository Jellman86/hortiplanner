import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import { nurseryId, pretendNursery, type Examination } from "./pretendNursery";

// The plant health check wizard on a desk: started from the bell's reminder, two places ticked, one tray with a minor
// problem, a one-sentence summary, and one examination saved for each tray.
test.use({ viewport: { width: 1440, height: 900 } });

const greenhouse = nurseryId(1);
const bench = nurseryId(2);
const tunnel = nurseryId(3);
const empty = nurseryId(4);

const nursery = {
  places: [
    { id: greenhouse, name: "Greenhouse", kind: "Greenhouse" },
    { id: bench, name: "Bench 3", parentId: greenhouse },
    { id: tunnel, name: "Tunnel 1", kind: "Polytunnel" },
    { id: empty, name: "Cold frame", kind: "ColdFrame" },
  ],
  trays: [
    {
      id: nurseryId(101),
      labelCode: "C000101",
      commonName: "Basil",
      placeId: bench,
    },
    {
      id: nurseryId(102),
      labelCode: "C000102",
      commonName: "Lettuce",
      placeId: bench,
    },
    {
      id: nurseryId(103),
      labelCode: "C000103",
      commonName: "Chilli",
      placeId: tunnel,
    },
  ],
  alerts: [
    {
      kind: "CropHealthCheckDue",
      title: "Your crop health check is overdue",
      why: "The latest routine plant health examination was over 14 days ago.",
      where: "register",
    },
  ],
};

test("the bell's reminder starts a check of two places, and Save records each tray once", async ({
  page,
}) => {
  const sent: Examination[] = [];
  await pretendNursery(page, { ...nursery, sent });

  await page.goto("/");
  await page.getByRole("button", { name: /Needs a look/ }).click();
  await page.getByRole("button", { name: "Check plant health" }).click();

  await expect(
    page.getByRole("heading", { name: "Where are you checking?" }),
  ).toBeVisible();
  // A place with nothing growing in it isn't offered.
  await expect(page.getByText("Cold frame")).toHaveCount(0);
  await expect(
    page.getByRole("checkbox", { name: "Greenhouse 2 trays", exact: true }),
  ).toBeVisible();
  const next = page.getByRole("button", { name: "Next" });
  await expect(next).toBeDisabled();

  await page.getByLabel(/Bench 3/).check();
  await page.getByLabel(/Tunnel 1/).check();
  await expect(page.getByText("You're checking 3 trays.")).toBeVisible();
  await expectAccessible(page, "Plant health check: where");
  await next.click();

  await expect(
    page.getByRole("heading", { name: "What did you find?" }),
  ).toBeVisible();
  await expect(
    page.getByText(/^You're checking \d+ trays in Bench 3 and Tunnel 1\.$/),
  ).toBeVisible();
  // Every tray starts at No concerns, so each tray shows on one compact line until Change is pressed.
  await page.getByRole("button", { name: "Change C000102" }).click();
  await page
    .getByRole("group", { name: "What you found on C000102" })
    .getByRole("button", { name: "Minor problem" })
    .click();
  await page.getByLabel("What did you see on C000102?").fill("Aphids.");
  await page.getByRole("button", { name: "Next" }).click();

  await expect(
    page.getByRole("heading", { name: "Check and save" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "3 trays checked: 2 with no concerns and 1 minor problem (aphids on C000102).",
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Tick the box above to confirm you've looked at the plants before saving.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save the check for 3 trays" }),
  ).toBeDisabled();
  await page.getByLabel("I've looked at the plants in these places.").check();
  await expectAccessible(page, "Plant health check: check and save");
  await page
    .getByRole("button", { name: "Save the check for 3 trays" })
    .click();

  await expect(
    page.getByText(
      "The plant health check is saved for 3 trays. A minor problem was noted.",
    ),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /Hello/ })).toBeVisible();
  expect(
    sent.map(({ tray, body }) => [tray, body.outcome, body.findings]),
  ).toEqual([
    [nurseryId(101), "Clear", null],
    [nurseryId(102), "MinorProblem", "Aphids."],
    [nurseryId(103), "Clear", null],
  ]);
});

test("ticking a greenhouse takes in its bench, and the search finds a place", async ({
  page,
}) => {
  await pretendNursery(page, nursery);
  await page.goto("/");
  await page.getByRole("button", { name: /Needs a look/ }).click();
  await page.getByRole("button", { name: "Check plant health" }).click();

  await page
    .getByRole("checkbox", { name: "Greenhouse 2 trays", exact: true })
    .check();
  await expect(page.getByLabel(/Bench 3/)).toBeChecked();
  await expect(page.getByLabel(/Bench 3/)).toBeDisabled();
  await expect(page.getByText("Included with Greenhouse.")).toBeVisible();
  await expect(page.getByText("You're checking 2 trays.")).toBeVisible();

  await page.getByLabel("Find a place").fill("tunnel");
  await expect(
    page.getByRole("checkbox", { name: "Greenhouse 2 trays", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByLabel(/Tunnel 1/)).toBeVisible();
  await page.getByLabel("Find a place").fill("nowhere");
  await expect(
    page.getByText("No place with trays matches “nowhere”."),
  ).toBeVisible();
});

test("reload, Back and Forward return to Record work when Plant passports is off", async ({
  page,
}) => {
  const features: string[] = [];
  await pretendNursery(page, { ...nursery, features });
  await page.goto("/");
  await page.getByRole("button", { name: "+ New", exact: true }).click();
  await page.getByRole("menuitem", { name: "Plant health check" }).click();
  await page.getByLabel(/Bench 3/).check();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByRole("heading", { name: "What did you find?" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByRole("heading", { name: "Check and save" }),
  ).toBeVisible();

  features.push("Passports");
  const switches = page.waitForResponse("**/api/settings/features");
  await page.reload();
  await switches;
  await expect(page).toHaveTitle("Record work · Hortiplanner");

  await page.goBack();
  await expect(page).toHaveTitle("Record work · Hortiplanner");
  await expect(page.getByRole("heading", { name: "Hello, Sam" })).toBeVisible();

  // Skip step 1 on the way back, then reach its saved wizard entry via Forward.
  await page.evaluate(() => history.go(-2));
  await expect
    .poll(() => page.evaluate(() => history.state.view.name))
    .toBe("home");
  await page.goForward();
  await expect(page).toHaveTitle("Record work · Hortiplanner");
  await expect(page.getByRole("heading", { name: "Hello, Sam" })).toBeVisible();
});
