import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import {
  nurseryId,
  pretendNursery,
  type PretendPlace,
  type PretendTray,
} from "./pretendNursery";

// A place's page, the list of places and Trays & bulk work filtered to a place, on a made-up nursery with a Bench 1 in
// each of two greenhouses.

const farm = nurseryId(1);
const greenhouse1 = nurseryId(2);
const greenhouse2 = nurseryId(3);
const bench1in1 = nurseryId(4);
const bench1in2 = nurseryId(5);
const bench2 = nurseryId(6);
const bay = nurseryId(7);
const coldFrame = nurseryId(8);

const places: PretendPlace[] = [
  { id: farm, name: "Example Farm", kind: "Site" },
  { id: greenhouse1, name: "Greenhouse 1", kind: "Greenhouse", parentId: farm },
  {
    id: greenhouse2,
    name: "Greenhouse 2",
    kind: "Greenhouse",
    parentId: farm,
    photoIds: [nurseryId(501), nurseryId(502)],
  },
  { id: bench1in1, name: "Bench 1", parentId: greenhouse1 },
  { id: bench1in2, name: "Bench 1", parentId: greenhouse2 },
  { id: bench2, name: "Bench 2", parentId: greenhouse2 },
  { id: bay, name: "Bay A", kind: "Bay", parentId: bench1in2 },
  { id: coldFrame, name: "Cold frame", kind: "ColdFrame", parentId: farm },
];

const lavender = {
  plantId: nurseryId(201),
  commonName: "Lavender",
  variety: "Hidcote",
  hasPhoto: true,
};
const thyme = { plantId: nurseryId(202), commonName: "Creeping thyme" };

let nextTray = 0;
const tray = (
  placeId: string,
  crop: Partial<PretendTray> & { commonName: string },
  over: Partial<PretendTray> = {},
): PretendTray => {
  nextTray += 1;
  return {
    id: nurseryId(300 + nextTray),
    labelCode: `C${String(nextTray).padStart(6, "0")}`,
    placeId,
    ...crop,
    ...over,
  };
};

const trays: PretendTray[] = [
  // C000001 to C000007: lavender in and around Greenhouse 2.
  tray(greenhouse2, lavender, { quantity: 30, stage: "Ready" }),
  tray(bench1in2, lavender, {
    quantity: 150,
    stage: "PrickedOut",
    trays: 1.5,
    cellsPerTray: 104,
  }),
  ...[1, 2, 3].map(() =>
    tray(bench1in2, lavender, { quantity: 40, stage: "Germinated" }),
  ),
  tray(bay, lavender, {
    quantity: 20,
    stage: "Germinated",
    potSizeName: "9 cm pot",
    supplierName: "Example Seeds",
  }),
  tray(bench2, lavender, { quantity: 10, stage: "Sown" }),
  // C000008: thyme nobody has counted yet.
  tray(bench2, thyme, {
    quantity: 0,
    notCounted: true,
    stage: "Sown",
    sown: { sownAs: "About", sownAmount: 200 },
    purpose: "DisplayOrSeedSaving",
  }),
  // C000009: the other Bench 1.
  tray(bench1in1, { commonName: "Basil" }, { quantity: 500 }),
];

async function openPlaces(page: Page, atPhone = false) {
  await page.goto("/");

  if (atPhone) {
    await page
      .getByRole("navigation", { name: "Phone" })
      .getByRole("button", { name: "More" })
      .click();
    await page.getByRole("button", { name: "Places", exact: true }).click();
  } else {
    await page
      .locator(".sidebar")
      .getByRole("button", { name: "Places", exact: true })
      .click();
  }

  await expect(
    page.getByRole("heading", { name: "Places", exact: true }),
  ).toBeVisible();
}

const placeRow = (page: Page, name: string) =>
  page.locator(".place-row", {
    has: page.getByText(name, { exact: true }),
  });

/** Production for the open place, then Trays & bulk work for the same place. */
async function traysHere(page: Page) {
  await page
    .getByRole("button", { name: "Open in Production" })
    .first()
    .click();
  await page.getByRole("button", { name: /Trays & bulk work/ }).click();
}

const noSidewaysScroll = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  );

test.beforeEach(async ({ page }) => {
  await pretendNursery(page, { places, trays });
  await page.route("**/photo?size=Small", (route) =>
    route.fulfill({ path: "public/icon-192.png" }),
  );
  await page.route("**/api/catalogue-photos/**", (route) =>
    route.fulfill({ path: "public/icon-192.png" }),
  );
});

for (const width of [390, 1280]) {
  test(`a place's page shows each crop, its trays and where they are, at ${width} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openPlaces(page, width < 900);
    await placeRow(page, "Greenhouse 2").click();

    const summary = page.getByRole("region", {
      name: "What's growing here, including in the places inside",
    });
    await expect(summary.locator("dl")).toContainText("330");
    await expect(
      summary.getByRole("list", { name: "Plants at each stage" }),
    ).toHaveText(
      /Sown 10 \+ 1 tray\s*Germinated 140\s*Pricked out 150\s*Ready 30/,
    );
    await expect(summary).toContainText(
      "1 tray hasn't been counted yet, so its plants aren't in these figures.",
    );

    const crop = page.getByRole("article", { name: "Lavender 'Hidcote'" });
    await expect(crop).toContainText("330 plants in 7 trays");
    await expect(crop.getByRole("img")).toHaveCount(0);
    await expect(crop.locator("img")).toHaveAttribute(
      "src",
      `/api/plants/${lavender.plantId}/photo?size=Small`,
    );
    const inModules = crop.getByRole("button", { name: /C000002/ });
    await expect(inModules).toContainText("150 plants");
    await expect(inModules).toContainText("1½ module trays of 104 · Bench 1");
    await expect(inModules).toContainText("Pricked out");

    // The rest of a long list waits behind a button.
    await expect(crop.locator(".crop-tray")).toHaveCount(5);
    await crop.getByRole("button", { name: "Show 2 more" }).click();
    await expect(crop.locator(".crop-tray")).toHaveCount(7);
    await expect(crop.getByRole("button", { name: /C000006/ })).toContainText(
      "Bench 1, Bay A",
    );

    const seedSaving = page.getByRole("article", { name: "Creeping thyme" });
    await expect(seedSaving).toContainText("1 tray, not counted yet");
    await expect(seedSaving).toContainText("About 200 seeds");
    await expect(seedSaving).toContainText("Display or seed saving");

    await expect(page.locator(".inside-place")).toHaveText([
      /Bench 1\s*Bench\s*290 plants in 5 trays/,
      /Bench 2\s*Bench\s*10 plants in 2 trays, 1 not counted yet/,
    ]);
    await expect(
      page.getByRole("heading", { name: "Change this place" }),
    ).toBeVisible();

    // However far down the page is, the buttons never slide over the photos beneath them.
    for (const y of [0, 300, 600]) {
      await page.evaluate((top) => scrollTo(0, top), y);
      const actions = (await page
        .locator(".place-page-actions")
        .boundingBox())!;
      const photos = (await page.locator(".entry-photos").boundingBox())!;
      expect(
        actions.y + actions.height <= photos.y ||
          photos.y + photos.height <= actions.y,
        `${y} pixels down`,
      ).toBe(true);
    }

    expect(await noSidewaysScroll(page)).toBe(true);
    await expectAccessible(page, `A place's page, at ${width} pixels`);
  });
}

/** A tray's own screen, for opening one from a list. */
const stubTray = (page: Page) =>
  page.route("**/api/containers/by-label/C000002", (route) =>
    route.fulfill({
      json: {
        id: trays[1].id,
        labelCode: "C000002",
        kind: "Tray",
        contents: [
          {
            batchId: nurseryId(601),
            traceabilityCode: "B000001",
            ...lavender,
            quantity: 150,
            source: "SeedLot",
            notCounted: false,
            rough: false,
          },
        ],
        locationId: bench1in2,
        locationName: "Greenhouse 2, Bench 1",
        potSizeId: null,
        potSizeName: null,
        stage: "PrickedOut",
        stageSince: "2026-11-20T09:00:00Z",
        startedAt: "2026-11-10T09:00:00Z",
        trays: 1.5,
        cellsPerTray: 104,
      },
    }),
  );

test("Trays & bulk work shows the place from Production, and Back returns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await stubTray(page);
  await openPlaces(page);
  // Two greenhouses each have a Bench 1: this is the second one's.
  await placeRow(page, "Bench 1").nth(1).click();
  await traysHere(page);

  const picker = page.getByRole("combobox", { name: "Place", exact: true });
  await expect(picker).toHaveValue(bench1in2);
  await expect(picker.locator("option")).toHaveText([
    "All places",
    "Example Farm",
    "Greenhouse 1",
    "Greenhouse 1, Bench 1",
    "Greenhouse 2",
    "Greenhouse 2, Bench 1",
    "Greenhouse 2, Bench 1, Bay A",
    "Greenhouse 2, Bench 2",
  ]);
  const table = page.locator(".data-table");
  await expect(table.locator("tbody tr")).toHaveCount(5);
  await expect(table).not.toContainText("Basil");
  await expect(table.getByRole("row", { name: /C000006/ })).toContainText(
    "Bay A",
  );
  await expect(table.getByRole("row", { name: /C000006/ })).not.toContainText(
    "Greenhouse 2",
  );
  await expect(
    table.getByRole("cell", { name: "Here", exact: true }),
  ).toHaveCount(4);
  await expect(table.getByRole("cell", { name: "9 cm pot" })).toBeInViewport({
    ratio: 1,
  });
  await expect(
    table.getByRole("cell", { name: "Example Seeds" }),
  ).toBeVisible();
  expect(await noSidewaysScroll(page)).toBe(true);
  await expect(page.getByRole("group", { name: "Stage" })).toContainText(
    "All 290",
  );
  await expectAccessible(page, "Trays & bulk work, filtered to a place");

  // Bulk work applies to exactly what's shown.
  await page.getByRole("button", { name: "Choose several" }).click();
  await page.getByRole("button", { name: "Choose all 5 shown" }).click();
  await expect(page.getByText("5 trays chosen")).toBeVisible();
  await picker.selectOption(bench1in1);
  await expect(page.getByText("5 trays chosen")).toHaveCount(0);
  await page.getByRole("button", { name: "Choose all 1 shown" }).click();
  await expect(page.getByText("1 tray chosen")).toBeVisible();
  await picker.selectOption(bench1in2);
  await expect(page.getByText("1 tray chosen")).toHaveCount(0);
  await page.getByRole("button", { name: "Stop choosing" }).click();

  // A tray opened from here comes back to the same place, and Back then still leads to the place's page.
  await table.getByRole("row", { name: /C000002/ }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /C000002/ }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Trays & bulk work" })
    .click();
  await expect(picker).toHaveValue(bench1in2);

  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Production", exact: true })
    .click();
  await expect(
    page.getByText(
      "Showing crops growing in Greenhouse 2 › Bench 1 and the places inside it.",
    ),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Bench 1", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bench 1");
  await expect(page.getByText("in Greenhouse 2")).toBeVisible();
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Places", exact: true })
    .click();
  await expect(placeRow(page, "Cold frame")).toBeVisible();
});

// Both greenhouses have a Bench 1, and on a phone the greenhouse above may have scrolled away.
test("places that share a name say what they're inside, in the list and when moving them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPlaces(page, true);
  await expect(placeRow(page, "Bench 1").nth(0)).toContainText(
    /Greenhouse 1 ›\s+Bench 1/,
  );
  await expect(placeRow(page, "Bench 1").nth(1)).toContainText(
    /Greenhouse 2 ›\s+Bench 1/,
  );
  await expect(noSidewaysScroll(page)).resolves.toBe(true);
  await page.screenshot({ path: "build/peek/places-phone.png" });

  await placeRow(page, "Bench 1").nth(1).click();
  await expect(page.getByText("in Greenhouse 2")).toBeVisible();
});

test("the browser's own Back returns from Production to the place", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPlaces(page, true);
  await placeRow(page, "Greenhouse 2").click();
  await page
    .getByRole("button", { name: "Open in Production" })
    .first()
    .click();
  await expect(page.locator(".lifecycle-row-card")).toHaveCount(2);
  expect(await noSidewaysScroll(page)).toBe(true);
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Greenhouse 2",
  );
});

test("a place with nothing growing says so, and offers to move trays there", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPlaces(page, true);
  await placeRow(page, "Cold frame").click();
  await expect(
    page.getByText("Nothing is growing here at the moment."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Open in Production" }),
  ).toHaveCount(0);
  await expectAccessible(page, "A place with nothing growing");
  await page.getByRole("button", { name: "Move trays here" }).click();
  await expect(page.getByRole("heading", { name: "Move trays" })).toBeVisible();
});

test("the list of places says how much is growing in each", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPlaces(page, true);
  await expect(placeRow(page, "Example Farm")).toContainText(
    "830 plants in 9 trays, 1 not counted yet",
  );
  await expect(placeRow(page, "Greenhouse 2")).toContainText(
    "330 plants in 8 trays, 1 not counted yet",
  );
  await expect(placeRow(page, "Cold frame")).toContainText("Nothing growing");
  expect(await noSidewaysScroll(page)).toBe(true);
  await expectAccessible(page, "The list of places, with totals");
});

test("staff open a crop's plant from a place, without the controls for changing the place", async ({
  page,
}) => {
  await pretendNursery(page, { owner: false, places, trays });
  const opened: string[] = [];
  page.on("request", (request) => opened.push(request.url()));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel("Scan a label").fill("P0003");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Greenhouse 2",
  );
  await expect(
    page.getByRole("heading", { name: "Change this place" }),
  ).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Remove photo" })).toHaveCount(
    0,
  );
  await page
    .getByRole("article", { name: "Creeping thyme" })
    .getByRole("button", { name: /^Creeping thyme/ })
    .click();
  await expect
    .poll(() => opened.some((url) => url.includes(thyme.plantId)))
    .toBe(true);
});

test("choosing everything shown counts a tray with two batches once", async ({
  page,
}) => {
  await pretendNursery(page, {
    places,
    trays: [trays[0], { ...trays[0], quantity: 2 }],
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await openPlaces(page);
  await placeRow(page, "Greenhouse 2").click();
  await traysHere(page);
  await expect(page.locator(".data-table tbody tr")).toHaveCount(2);
  await page.getByRole("button", { name: "Choose several" }).click();
  await page.getByRole("button", { name: "Choose all 1 shown" }).click();
  await expect(page.getByText("1 tray chosen")).toBeVisible();
});

test("a saved place filter keeps an empty place and clears an unavailable one", async ({
  page,
}) => {
  await page.addInitScript((placeId) => {
    if (!history.state)
      history.replaceState({ view: { name: "production", placeId } }, "");
  }, coldFrame);
  await page.goto("/");
  await page.getByRole("button", { name: /^Filters/ }).click();
  const picker = page.getByRole("combobox", { name: "Place", exact: true });
  await expect(picker).toHaveValue(coldFrame);
  await expect(page.getByText("Nothing matches that.")).toBeVisible();

  await pretendNursery(page, {
    places: places.filter(({ id }) => id !== coldFrame),
    trays,
  });
  await page.reload();
  await expect(
    page.getByText("That place is no longer in use, so all places are shown."),
  ).toBeVisible();
  await page.getByRole("button", { name: /^Filters/ }).click();
  await expect(picker).toHaveValue("");
  await expect(page.locator(".production-row")).toHaveCount(trays.length);
});

test("Production qualifies identical place paths in the picker and in Ask Hortiplanner", async ({
  page,
}) => {
  const secondSite = nurseryId(20);
  const otherGreenhouse = nurseryId(21);
  await pretendNursery(page, {
    places: [
      ...places,
      { id: secondSite, name: "Another Farm", kind: "Site" },
      {
        id: otherGreenhouse,
        name: "Greenhouse 2",
        kind: "Greenhouse",
        parentId: secondSite,
      },
    ],
    trays: [
      ...trays,
      { ...trays[0], id: nurseryId(390), placeId: otherGreenhouse },
    ],
  });
  await page.route("**/api/assistant/status", (route) =>
    route.fulfill({ json: { canAsk: true, setUp: true, readsImages: true } }),
  );
  await page.route("**/api/assistant/ask", (route) =>
    route.fulfill({
      json: { answer: "Check the vents.", sources: [], cost: 0 },
    }),
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  await openPlaces(page);
  await placeRow(page, "Greenhouse 2").first().click();
  await traysHere(page);
  const picker = page.getByRole("combobox", { name: "Place", exact: true });
  await expect(
    picker.getByRole("option", { name: "Greenhouse 2 (P0003)", exact: true }),
  ).toHaveCount(1);
  await expect(
    picker.getByRole("option", { name: "Greenhouse 2 (P0010)", exact: true }),
  ).toHaveCount(1);
  await picker.selectOption(otherGreenhouse);
  await page
    .getByRole("button", { name: "Ask Hortiplanner", exact: true })
    .click();
  await page.getByLabel("Your question").fill("What is growing here?");
  const sent = page.waitForRequest("**/api/assistant/ask");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  expect((await sent).postDataJSON().showing).toContain("Greenhouse 2 (P0010)");
});

for (const width of [390, 1280]) {
  test(`Open in Production shows only the crops growing in the place, at ${width} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openPlaces(page, width < 900);
    await placeRow(page, "Greenhouse 2").click();
    await page
      .getByRole("button", { name: "Open in Production" })
      .first()
      .click();

    await expect(
      page.getByText(
        "Showing crops growing in Greenhouse 2 and the places inside it.",
      ),
    ).toBeVisible();
    const crops = page.locator(".lifecycle-row-card, .data-table tbody tr");
    await expect(crops).toHaveCount(2);
    await expect(crops.filter({ hasText: "Basil" })).toHaveCount(0);
    const filtersToggle = page.getByRole("button", { name: /^Filters/ });
    if (await filtersToggle.isVisible()) {
      await filtersToggle.click();
    }
    const picker = page.getByRole("combobox", { name: "Place", exact: true });
    await expect(picker).toHaveValue(greenhouse2);
    await expect(picker.locator("option")).toHaveText([
      "All places",
      "Example Farm",
      "Greenhouse 1",
      "Greenhouse 1, Bench 1",
      "Greenhouse 2",
      "Greenhouse 2, Bench 1",
      "Greenhouse 2, Bench 1, Bay A",
      "Greenhouse 2, Bench 2",
    ]);
    await expect(
      page.getByRole("group", { name: "Filter by lifecycle stage" }),
    ).toContainText("All 2");
    expect(await noSidewaysScroll(page)).toBe(true);
    await expectAccessible(page, `Production for a place, at ${width} pixels`);

    await page.getByRole("button", { name: "Show every place" }).click();
    await expect(crops).toHaveCount(3);
    await expect(picker).toHaveValue("");
    if (width < 900) {
      await page.getByRole("button", { name: "Back to Greenhouse 2" }).click();
    } else {
      await page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByRole("link", { name: "Greenhouse 2", exact: true })
        .click();
    }
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Greenhouse 2",
    );
  });
}

test("a busy place shows its biggest crops first, and the rest behind a button", async ({
  page,
}) => {
  const names = ["Sage", "Mint", "Chives", "Dill", "Fennel", "Parsley"];
  await pretendNursery(page, {
    places,
    trays: names.map((commonName, index) => ({
      id: nurseryId(800 + index),
      labelCode: `C${String(800 + index).padStart(6, "0")}`,
      placeId: bench2,
      plantId: nurseryId(850 + index),
      commonName,
      quantity: 10 * (index + 1),
    })),
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await openPlaces(page, true);
  await placeRow(page, "Bench 2").click();
  const crops = page.locator(".crop-card");
  await expect(crops).toHaveCount(4);
  await expect(crops.first()).toContainText("Parsley");
  await expect(page.getByText("Showing 4 of 6 crops.")).toBeVisible();
  await page.getByRole("button", { name: "Show all here" }).click();
  await expect(crops).toHaveCount(6);
  await expect(page.getByText("Showing all 6 crops.")).toBeVisible();
  expect(await noSidewaysScroll(page)).toBe(true);
});

test("Production says when the place it was showing is no longer in use", async ({
  page,
}) => {
  await page.addInitScript((placeId) => {
    if (!history.state)
      history.replaceState(
        {
          view: {
            name: "manage",
            section: "lifecycles",
            lifecyclePlaceId: placeId,
          },
        },
        "",
      );
  }, nurseryId(99));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(
    page.getByText("That place is no longer in use, so all places are shown."),
  ).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Place", exact: true }),
  ).toHaveValue("");
  await expect(
    page.locator(".lifecycle-row-card, .data-table tbody tr"),
  ).toHaveCount(3);
});

test("Back from Production names the place that opened it, whichever place is shown", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openPlaces(page);
  await placeRow(page, "Greenhouse 2").click();
  await page
    .getByRole("button", { name: "Open in Production" })
    .first()
    .click();
  const picker = page.getByRole("combobox", { name: "Place", exact: true });
  await picker.selectOption(bench2);
  await page.getByRole("button", { name: /Trays & bulk work/ }).click();
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Production", exact: true })
    .click();
  await expect(picker).toHaveValue(bench2);
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Greenhouse 2", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Greenhouse 2",
  );
});

for (const width of [390, 1280]) {
  test(`the owner can rename a place from the top of its page at ${width} pixels`, async ({
    page,
  }) => {
    const mutablePlaces = places.map((place) => ({ ...place }));
    let nextStatus = 204;
    const renameBodies: { name: string }[] = [];

    await pretendNursery(page, { places: mutablePlaces, trays });
    await page.route(`**/api/locations/${bench2}`, async (route) => {
      if (route.request().method() !== "PUT") {
        await route.fallback();
        return;
      }
      const body = route.request().postDataJSON() as { name: string };
      renameBodies.push(body);
      if (nextStatus === 204) {
        const target = mutablePlaces.find((p) => p.id === bench2);
        if (target) target.name = body.name;
      }
      await route.fulfill({ status: nextStatus, body: "" });
    });

    await page.setViewportSize({ width, height: 844 });
    await openPlaces(page, width < 900);
    await placeRow(page, "Bench 2").click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bench 2");

    // Rename is visible right at the top of the page, without scrolling down.
    const renameButton = page.getByRole("button", { name: "Rename" });
    await expect(renameButton).toBeVisible();
    const buttonBox = await renameButton.boundingBox();
    expect(buttonBox).not.toBeNull();
    expect(buttonBox!.y + buttonBox!.height).toBeLessThan(360);

    await renameButton.click();
    const input = page.getByRole("textbox", { name: "Name" });
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("Bench 2");

    // A duplicate name reports the conflict right next to the form.
    nextStatus = 409;
    await input.fill("Bench 1");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("alert")).toHaveText(
      "There's already a place with that name there.",
    );

    // Other server errors don't falsely blame a duplicate name.
    nextStatus = 500;
    await input.fill("Bench 5");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("alert")).toHaveText(
      "The place couldn't be renamed. Please try again.",
    );

    // Saving a valid name updates the heading and confirms the rename.
    nextStatus = 204;
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bench 5");
    await expect(page.getByRole("status")).toContainText("Renamed to Bench 5.");
    await expect(input).toHaveCount(0);
    expect(renameBodies.at(-1)).toEqual({ name: "Bench 5" });
    expect(await noSidewaysScroll(page)).toBe(true);
  });
}

test("owners can move a place by drag or keyboard, with fixed sites and no cycles", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await openPlaces(page);
  const site = placeRow(page, "Example Farm");
  await expect(site.locator("..")).toHaveAttribute("draggable", "false");
  const source = placeRow(page, "Greenhouse 2");
  const dialog = page.getByRole("dialog");
  await source.dragTo(placeRow(page, "Bay A"));
  await expect(dialog).toHaveCount(0);
  await source.dragTo(placeRow(page, "Greenhouse 1"));
  await expect(dialog.getByRole("combobox")).toHaveValue(greenhouse1);
  await expect(dialog.locator(`option[value="${bay}"]`)).toHaveCount(0);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await site.click();
  const card = page.locator(".inside-place", { hasText: "Greenhouse 2" });
  await expect(card).toBeVisible();
  await page.screenshot({ path: "build/peek/site.png" });
  await card.dragTo(page.locator(".inside-place", { hasText: "Greenhouse 1" }));
  await expect(dialog.getByRole("combobox")).toHaveValue(greenhouse1);
  await page.keyboard.press("Escape");
  await card.locator("..").getByRole("button", { name: /Move/ }).press("Enter");
  await dialog.getByRole("combobox").selectOption(greenhouse1);
  let move: unknown;
  await page.route(`**/api/locations/${greenhouse2}/parent`, (r) => {
    move = r.request().postDataJSON();
    return r.fulfill({ status: 204 });
  });
  await dialog.getByRole("button", { name: "Move this place" }).click();
  await expect(dialog).toHaveCount(0);
  expect(move).toEqual({ parentId: greenhouse1 });
});

test("staff can open a place but cannot drag it or move it", async ({
  page,
}) => {
  await pretendNursery(page, { places, trays, owner: false });
  await openPlaces(page, true);
  await expect(placeRow(page, "Greenhouse 2").locator("..")).toHaveAttribute(
    "draggable",
    "false",
  );
  await expect(page.locator(".grip")).toHaveCount(0);
  await placeRow(page, "Example Farm").click();
  await expect(page.locator(".inside-place")).toHaveCount(3);
  await expect(page.locator(".grip")).toHaveCount(0);
});
