import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

// Production on a desk in its three layouts: the rich list with places and photos, cards two or three across, and a
// table sorted by any column. The choice is remembered on the device, and a phone always gets the list.

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const bench = "0193a6f0-0000-7000-8000-0000000000d1";
const benchPhoto = "0193a6f0-0000-7000-8000-0000000000f1";

function crop(overrides: Record<string, unknown>) {
  return {
    kind: "batch",
    id: "0193a6f0-0000-7000-8000-000000000001",
    title: "Basil",
    variety: "Genovese",
    botanicalName: "Ocimum basilicum",
    plantId: null,
    hasPhoto: false,
    stage: "Growing",
    source: "SeedLot",
    supplierId: null,
    supplierName: "Moles Seeds",
    purchaseId: null,
    purchaseReference: "48213",
    purchasedOn: null,
    sourceReference: null,
    originCountry: "GB",
    sowBy: null,
    hasPurchaseLink: true,
    hasProvenanceGap: false,
    provenanceGapReason: null,
    passportReady: true,
    provenanceComplete: true,
    isFinished: false,
    seedInitialAmount: null,
    seedRemainingAmount: null,
    seedUnit: null,
    seedsPerPacket: null,
    batchCount: 1,
    containerCount: 2,
    growingNow: 164,
    germinatedTotal: 182,
    lostTotal: 18,
    soldTotal: 0,
    notCounted: false,
    totalCost: 12.5,
    unitCost: 0.07,
    traceabilityCodes: ["B000044"],
    containerLabels: ["C000101", "C000102"],
    startedAt: "2026-10-20T09:00:00Z",
    latestActivityAt: "2026-12-08T09:00:00Z",
    seedRemainingUncertain: false,
    needsSeedPassport: false,
    ownSavedSeed: false,
    onPlantHealthHold: false,
    places: [],
    ...overrides,
  };
}

const crops = [
  crop({
    places: [
      {
        locationId: bench,
        name: "Bench 3",
        path: "Example Nursery, Polytunnel 1, Bench 3",
        trays: 2,
        media: {
          locationId: bench,
          locationName: "Bench 3",
          locationPath: "Example Nursery, Polytunnel 1, Bench 3",
          kind: "Bench",
          photoId: benchPhoto,
          photoFromParent: false,
          onPicture: false,
          mapShapes: [
            {
              locationId: bench,
              kind: "Bench",
              highlighted: true,
              points: [
                [10, 10],
                [70, 10],
                [70, 50],
                [10, 50],
              ],
            },
          ],
        },
      },
    ],
  }),
  crop({
    id: "0193a6f0-0000-7000-8000-000000000002",
    title: "Lettuce",
    variety: "Little Gem",
    botanicalName: "Lactuca sativa",
    stage: "Sown",
    supplierName: "SimplySeed",
    purchaseReference: "SS299422",
    passportReady: false,
    growingNow: 24,
    germinatedTotal: 0,
    lostTotal: 0,
    onPlantHealthHold: true,
    containerLabels: ["C000103"],
    places: [
      {
        locationId: "0193a6f0-0000-7000-8000-0000000000d2",
        name: "Bay A",
        path: "Example Nursery, Polytunnel 1, Bench 3, Bay A",
        trays: 1,
        media: null,
      },
    ],
  }),
  crop({
    id: "0193a6f0-0000-7000-8000-000000000003",
    title: "Lavender",
    variety: "Hidcote",
    botanicalName: "Lavandula angustifolia",
    stage: "Ready",
    supplierName: null,
    purchaseReference: null,
    ownSavedSeed: true,
    growingNow: 71,
    germinatedTotal: 96,
    soldTotal: 18,
    lostTotal: 7,
    containerLabels: ["C000088", "C000089", "C000090"],
  }),
];

async function pretend(page: Page, list = crops) {
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.startsWith("/api/catalogue-photos/")) {
      await route.fulfill({ contentType: "image/png", body: png });
      return;
    }
    // Only the list is pretended: a crop's own timeline is someone else's test, so it is not found here.
    if (path.startsWith("/api/lifecycles/")) {
      await route.fulfill({ status: 404 });
      return;
    }
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/money/summary": { owed: 0 },
      "/api/settings/features": ["Passports", "Costs"].map((feature) => ({
        feature,
        on: true,
      })),
      "/api/lifecycles": list,
    };
    await route.fulfill({
      json: Object.hasOwn(data, path) ? data[path] : [],
    });
  });
}

async function openProduction(page: Page) {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Production", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Production", level: 1 }),
  ).toBeVisible();
}

const layout = (page: Page, name: string) =>
  page
    .getByRole("group", { name: "Layout" })
    .getByRole("button", { name, exact: true });

test("Production offers a rich list, cards and a sortable table on a desk", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await pretend(page);
  await openProduction(page);

  // Wide desks open on Table with the core columns and More columns for the rest.
  await expect(layout(page, "Table")).toHaveAttribute("aria-pressed", "true");
  const initialTable = page.getByRole("table", {
    name: "Every crop, one row each",
  });
  await expect(initialTable).toBeVisible();
  await expect(
    initialTable.getByRole("columnheader", { name: /Unit cost/ }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "More columns", exact: true }).click();
  await expect(
    initialTable.getByRole("columnheader", { name: /Unit cost/ }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Fewer columns", exact: true })
    .click();
  await expect(
    initialTable.getByRole("columnheader", { name: /Unit cost/ }),
  ).toHaveCount(0);

  // Switch to List: the rich view showing where each crop is growing, with place photo, map and pathway.
  await layout(page, "List").click();
  await expect(layout(page, "List")).toHaveAttribute("aria-pressed", "true");
  const basil = page.getByRole("group", {
    name: "Where Basil 'Genovese' is growing",
  });
  await expect(basil).toContainText("Example Nursery › Polytunnel 1 › Bench 3");
  await expect(basil).toContainText("2 trays");
  await expect(
    basil.getByRole("img", {
      name: "Place photo for Example Nursery, Polytunnel 1, Bench 3",
    }),
  ).toBeVisible();
  // Photos a few centimetres across come as small copies, and the faint one behind the card as a medium one, so the
  // screen stays quick with hundreds of crops. Opening the photo still shows it whole.
  await expect(
    basil.getByRole("img", {
      name: "Place photo for Example Nursery, Polytunnel 1, Bench 3",
    }),
  ).toHaveAttribute("src", `/api/catalogue-photos/${benchPhoto}?size=Small`);
  await expect(page.locator(".timeline-place-wash").first()).toHaveAttribute(
    "src",
    `/api/catalogue-photos/${benchPhoto}?size=Medium`,
  );
  await basil
    .getByRole("button", {
      name: "Enlarge photo of Example Nursery, Polytunnel 1, Bench 3",
    })
    .click();
  await expect(
    page.getByRole("img", {
      name: "Full photo of Example Nursery, Polytunnel 1, Bench 3",
    }),
  ).toHaveAttribute("src", `/api/catalogue-photos/${benchPhoto}`);
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(
    page.getByRole("list", { name: "How far it has come" }).first(),
  ).toBeVisible();
  await expect(page.getByText("On plant health hold")).toBeVisible();
  await expectAccessible(page, "Production as a rich list");

  // Cards: three across, as rich as the list, with where each crop grows and how far it has come, but no faint photo
  // behind them.
  await layout(page, "Cards").click();
  await expect(page.locator(".lifecycles-list.card-layout")).toBeVisible();
  await expect(
    basil.getByRole("img", {
      name: "Place photo for Example Nursery, Polytunnel 1, Bench 3",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: "How far it has come" }).first(),
  ).toBeVisible();
  await expect(page.locator(".timeline-place-wash")).toHaveCount(0);
  const tops = await page
    .locator(".lifecycle-row-card")
    .evaluateAll((cards) =>
      cards.map((card) => Math.round(card.getBoundingClientRect().top)),
    );
  expect(new Set(tops).size).toBe(1);
  await expectAccessible(page, "Production as cards");

  // Table: every column sorts. Growing now sorts the biggest first, and again the other way round.
  await layout(page, "Table").click();
  const table = page.getByRole("table", { name: "Every crop, one row each" });
  await expect(table).toBeVisible();
  const firstPlant = () =>
    table.locator("tbody tr").first().locator("td").first();
  await table.getByRole("button", { name: /Growing now/ }).click();
  await expect(firstPlant()).toContainText("Basil");
  await table.getByRole("button", { name: /Growing now/ }).click();
  await expect(firstPlant()).toContainText("Lettuce");
  // Details puts what needs sorting first.
  await table.getByRole("button", { name: /Details/ }).click();
  await expect(firstPlant()).toContainText("Lettuce");
  await table.getByRole("button", { name: /^Stage/ }).click();
  await expect(firstPlant()).toContainText("Lettuce");
  await page.getByRole("button", { name: "More columns" }).click();
  await expect(
    table.getByRole("columnheader", { name: /Unit cost/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Fewer columns" }).click();
  await expectAccessible(page, "Production as a table");

  await page.setViewportSize({ width: 1000, height: 900 });
  await expect(page.getByRole("group", { name: "Layout" })).toHaveCount(0);
  await expect(table).toHaveCount(0);
  await expect(basil).toBeVisible();

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(layout(page, "Table")).toHaveAttribute("aria-pressed", "true");
  await expect(table).toBeVisible();

  // The table stays chosen on this device.
  await openProduction(page);
  await expect(layout(page, "Table")).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("table", { name: "Every crop, one row each" }),
  ).toBeVisible();

  // Opening a crop from the table goes to its timeline.
  const opened = page.waitForRequest(
    (request) =>
      new URL(request.url()).pathname ===
      "/api/lifecycles/batch/0193a6f0-0000-7000-8000-000000000003",
  );
  await page
    .getByRole("table", { name: "Every crop, one row each" })
    .getByRole("button", { name: "Lavender 'Hidcote'" })
    .click();
  await opened;
  await expect(
    page.getByText("That plant lifecycle could not be found."),
  ).toBeVisible();

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("a phone always shows the list, whatever a desk chose", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.addInitScript(() =>
    localStorage.setItem("hortiplanner.productionLayout", "table"),
  );
  await pretend(page);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "Production", exact: true })
    .click();
  await expect(page.getByRole("group", { name: "Layout" })).toHaveCount(0);
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(
    page.getByRole("group", { name: "Where Basil 'Genovese' is growing" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

// Someone checking crops from the path wants the stage, how many and where, without reading past the paperwork.
test("a phone's crop card leads with the stage, the plants and the place", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await pretend(page);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "Production", exact: true })
    .click();

  const card = (name: string) =>
    page.locator(".lifecycle-row-card").filter({ hasText: name });
  const lettuce = card("Lettuce 'Little Gem'");
  await expect(lettuce).toContainText("24 plants");
  await expect(
    lettuce.getByRole("group", {
      name: "Where Lettuce 'Little Gem' is growing",
    }),
  ).toHaveText("Example Nursery › Polytunnel 1 › Bench 3 › Bay A");
  await expect(lettuce.locator("[aria-current='step']")).toHaveText(/Sown/);
  // The steps keep to three on a line, rather than running into one another.
  const steps = lettuce.locator(".lifecycle-path-stop");
  const [third, fourth] = await Promise.all([
    steps.nth(2).boundingBox(),
    steps.nth(3).boundingBox(),
  ]);
  expect(fourth!.y).toBeGreaterThan(third!.y + third!.height / 2);
  // A hold is never folded away.
  await expect(lettuce.getByText("On plant health hold")).toBeVisible();
  await expect(lettuce).not.toContainText("SS299422");
  await expect(card("Lavender 'Hidcote'")).toContainText("71 plants");
  await expect(card("Lavender 'Hidcote'")).toContainText("18 sold");
  // The words stay whole on the narrowest phones too, with nothing pushed off the side.
  await page.setViewportSize({ width: 320, height: 844 });
  for (const step of await steps.all())
    expect((await step.boundingBox())!.height).toBeLessThan(24);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "build/peek/production-phone.png",
    fullPage: true,
  });

  const open = (await lettuce
    .getByRole("button", { name: "Open batch" })
    .boundingBox())!;
  expect(open.height).toBeGreaterThanOrEqual(44);
  expect((await lettuce.boundingBox())!.height).toBeLessThan(400);

  const more = lettuce.getByRole("button", { name: "More details" });
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await more.click();
  await expect(lettuce).toContainText("Invoice SS299422");
  await expect(lettuce).toContainText("C000103");
  await expectAccessible(page, "Production on a phone with details open");
  await lettuce.getByRole("button", { name: "Hide the details" }).click();
  await expect(lettuce).not.toContainText("SS299422");
});

// Looking down the list is how someone sees which crops are further on, so each step has to be in the same place on
// every card, and no step may be left on a line by itself.
test("the steps line up from one phone card to the next", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await pretend(page, [
    ...crops,
    crop({
      id: "0193a6f0-0000-7000-8000-000000000004",
      title: "Heuchera",
      variety: "Palace Purple",
      source: "BoughtIn",
      growingNow: 18,
      germinatedTotal: 0,
    }),
  ]);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "Production", exact: true })
    .click();
  await expect(page.locator(".lifecycle-row-card")).toHaveCount(4);

  const dots = () =>
    page.locator(".lifecycle-path").evaluateAll((paths) =>
      paths.map((path) =>
        [...path.querySelectorAll(".lifecycle-path-dot")].map((dot) => {
          const box = dot.getBoundingClientRect();
          return {
            across: Math.round(box.left + box.width / 2),
            down: Math.round(box.top + box.height / 2),
          };
        }),
      ),
    );

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const cards = await dots();
    const sown = cards.filter((card) => card.length === 6);
    expect(sown).toHaveLength(3);
    for (const card of sown) {
      expect(card.map((dot) => dot.across)).toEqual(
        sown[0].map((dot) => dot.across),
      );
      // The second line starts under the first.
      expect(card[3].across).toBe(card[0].across);
      expect(card[5].across).toBe(card[2].across);
    }
    const four = cards.find((card) => card.length === 4)!;
    const counts = [...new Set(four.map((dot) => dot.down))].map(
      (line) => four.filter((dot) => dot.down === line).length,
    );
    expect(counts).toEqual(width === 390 ? [4] : [2, 2]);
  }
});
