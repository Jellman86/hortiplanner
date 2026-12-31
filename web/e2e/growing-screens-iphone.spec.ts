import type { Locator, Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import { nurseryId, pretendNursery } from "./pretendNursery";

// What matters first on the growing screens, on a phone: which jobs are due, which seed needs checking, a count in one
// press, a place's name rather than its handle, and a plant found by its name.

const site = nurseryId(1);
const house = nurseryId(2);
const bench = nurseryId(3);
const places = [
  { id: site, kind: "Site", name: "Test site" },
  { id: house, kind: "Greenhouse", name: "Greenhouse 1", parentId: site },
  { id: bench, kind: "Bench", name: "Bench A", parentId: house },
];

const today = new Date();
const inDays = (days: number) => {
  const day = new Date(today);
  day.setDate(day.getDate() + days);
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join("-");
};

async function answer(page: Page, path: string, json: unknown) {
  await page.route(
    (url) => url.pathname === path,
    (route) => route.fulfill({ json }),
  );
}

async function openMore(page: Page, name: string) {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More" })
    .click();
  await page.getByRole("button", { name, exact: true }).click();
}

const boxOf = async (what: Locator) => (await what.boundingBox())!;

const noSidewaysScroll = async (page: Page) =>
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(0);

test("a job that's due or late says so beside its name", async ({ page }) => {
  await pretendNursery(page, { places });
  const job = (id: number, title: string, daysLate: number) => ({
    id: nurseryId(id),
    title,
    notes: null,
    everyDays: 7,
    nextDue: inDays(-daysLate),
    locationId: null,
    locationName: null,
    lastDoneOn: null,
    lastDoneBy: null,
    due: daysLate >= 0,
    daysLate: Math.max(0, daysLate),
    ownerOnly: false,
  });
  await answer(page, "/api/jobs", [
    job(41, "Water the plugs", 3),
    job(42, "Check the sticky traps", 0),
    job(43, "Clean the benches", -5),
  ]);
  await openMore(page, "Jobs");

  const card = (name: string) =>
    page.locator("main .card").filter({ hasText: name });
  await expect(card("Water the plugs").locator(".status-pill")).toHaveText(
    "3 days late",
  );
  await expect(
    card("Check the sticky traps").locator(".status-pill"),
  ).toHaveText("Due today");
  await expect(card("Clean the benches").locator(".status-pill")).toHaveCount(
    0,
  );
  await noSidewaysScroll(page);
  await expectAccessible(page, "Jobs on a phone");
});

test("a phone shows how much seed needs checking without opening Filters", async ({
  page,
}) => {
  const seed = (id: number, more: object) => ({
    id: nurseryId(id),
    plantId: nurseryId(60),
    plantName: "Foxglove",
    botanicalName: "Digitalis purpurea",
    description: "Foxglove",
    supplierId: null,
    supplierName: "Example Seeds",
    locationId: null,
    locationPath: null,
    unit: "Packets",
    initialAmount: 2,
    remainingAmount: 2,
    usedAmount: 0,
    status: "Held",
    batchCount: 0,
    remainingUncertain: false,
    packetSays: null,
    seedsPerPacket: null,
    sourceReference: null,
    sowBy: null,
    originCountry: "GB",
    ownSavedSeed: false,
    passportRequirement: "None",
    hasValidPassport: false,
    createdAt: "2026-01-01T00:00:00Z",
    picture: null,
    ...more,
  });
  await pretendNursery(page, { places });
  const sweetPea = seed(52, {
    plantName: "Sweet pea",
    remainingUncertain: true,
  });
  await answer(page, "/api/seed-stock", [seed(51, {}), sweetPea]);
  await answer(page, `/api/seed-stock/${sweetPea.id}`, {
    item: sweetPea,
    batches: [],
    adjustments: [],
    passports: [],
  });
  await openMore(page, "Seed store");

  const checking = page.getByRole("button", { name: "Needs checking (1)" });
  await expect(checking).toBeInViewport({ ratio: 1 });
  expect((await boxOf(checking)).height).toBeGreaterThanOrEqual(44);
  await checking.click();
  await expect(page.locator(".stock-card")).toHaveCount(1);
  await expect(page.locator(".stock-card")).toContainText("Sweet pea");
  await noSidewaysScroll(page);

  // The packet's name opens its details, and what's rarely needed waits under More.
  await page.getByRole("button", { name: "Sweet pea", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sweet pea" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sow from this" }),
  ).toBeInViewport({ ratio: 1 });
  const adjust = page.getByRole("button", { name: "Adjust stock" });
  await expect(adjust).toHaveCount(0);
  await page
    .getByRole("button", { name: "More options for Sweet pea" })
    .click();
  await expect(adjust).toBeVisible();
  await expectAccessible(page, "Seed packet details with More open");
});

test("a shop with no seed isn't asked to filter it", async ({ page }) => {
  await pretendNursery(page, { places });
  await openMore(page, "Seed store");
  await expect(
    page.getByRole("button", { name: "Add seed packet", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /^In stock/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Filters/ })).toHaveCount(0);
});

test("counting pots takes one press, and the rest waits under More", async ({
  page,
}) => {
  await pretendNursery(page, { places });
  await answer(page, "/api/pot-sizes", [
    {
      id: nurseryId(70),
      name: "9cm",
      quantityInStock: 1240,
      archived: false,
      photoIds: [],
    },
  ]);
  await openMore(page, "Pot sizes");
  await expect(page.getByText("1240 in stock")).toBeVisible();
  const rename = page.getByRole("button", { name: "Rename 9cm" });
  await expect(rename).toHaveCount(0);
  const more = page.getByRole("button", { name: "More options for 9cm" });
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await expect(rename).toBeVisible();
  await expectAccessible(page, "Pot sizes with More open");
  await page.getByRole("button", { name: "Count 9cm" }).click();
  await expect(
    page.getByLabel("How many we've got", { exact: true }),
  ).toHaveValue("1240");
});

test("the handle that moves a place sits inside its card and leaves room for the name", async ({
  page,
}) => {
  await pretendNursery(page, { places });
  await openMore(page, "Places");
  const row = page.locator(`[data-place="${bench}"]`);
  const [card, grip, words] = await Promise.all([
    boxOf(row),
    boxOf(row.locator(".grip")),
    boxOf(row.locator(".plant-names")),
  ]);
  expect(grip.x).toBeGreaterThanOrEqual(card.x);
  expect(grip.width).toBeGreaterThanOrEqual(44);
  // A bench two places down used to start 95px in. This measures where its words begin, not where "Bench A" falls after
  // "Greenhouse 1", because that depends on how wide the letters are.
  expect(words.x - card.x).toBeLessThan(56);
  expect(card.x).toBeLessThan(36);
  await noSidewaysScroll(page);
});

test("plants are listed by name, 25 at a time", async ({ page }) => {
  await pretendNursery(page, { places });
  // The server sends the most recently used first.
  const plants = Array.from({ length: 30 }, (_, index) => ({
    id: nurseryId(100 + index),
    commonName: `Plant ${String(30 - index).padStart(2, "0")}`,
    variety: null,
    botanicalName: null,
    category: null,
    archived: false,
    hasPhoto: false,
    xylellaHost: null,
    prices: [],
  }));
  await answer(page, "/api/plants", plants);
  await openMore(page, "Plants");
  const cards = page.locator("main .card-grid .plant-card");
  await expect(cards).toHaveCount(25);
  await expect(cards.first()).toContainText("Plant 01");
  await page.getByRole("button", { name: "Show 5 more" }).click();
  await expect(cards).toHaveCount(30);
  await expect(cards.last()).toContainText("Plant 30");
});
