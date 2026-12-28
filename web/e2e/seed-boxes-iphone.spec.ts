import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { nurseryId, pretendNursery } from "./pretendNursery";

const site = nurseryId(1),
  store = nurseryId(2),
  box = nurseryId(3),
  inner = nurseryId(4);
const places = [
  { id: site, kind: "Site", name: "Test site" },
  { id: store, kind: "SeedStore", name: "Test cupboard", parentId: site },
  { id: box, kind: "SeedBox", name: "Box 2", parentId: store },
  { id: inner, kind: "SeedBox", name: "Envelope 1", parentId: box },
];
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);
const file = { name: "example.png", mimeType: "image/png", buffer: png };
const packet = {
  id: nurseryId(10),
  plantName: "Trial rose",
  description: "ROSA ALBA",
  botanicalName: "Rosa alba",
  plantId: nurseryId(11),
  supplierName: "Example Seeds",
  supplierId: nurseryId(12),
  locationId: inner,
  locationPath: "Test cupboard, Box 2, Envelope 1",
  unit: "Packets",
  initialAmount: 2,
  remainingAmount: 1,
  usedAmount: 1,
  status: "PartlySown",
  batchCount: 1,
  remainingUncertain: false,
  packetSays: "Do not replace",
  seedsPerPacket: null,
  sourceReference: null,
  sowBy: null,
  originCountry: "GB",
  ownSavedSeed: false,
  passportRequirement: "None",
  hasValidPassport: false,
  createdAt: "2026-01-01T00:00:00Z",
  picture: { source: "Species", photoId: null },
};
const loose = {
  ...packet,
  id: nurseryId(20),
  plantId: null,
  plantName: null,
  botanicalName: null,
  description: "Test blue flower",
  locationId: null,
  locationPath: null,
  remainingAmount: 2,
  usedAmount: 0,
  status: "Held",
  batchCount: 0,
  picture: null,
};

async function enter(page: Page) {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More", exact: true })
    .click();
  await page.getByRole("button", { name: "Seed store", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Seed store", exact: true }),
  ).toBeVisible();
}
async function fits(page: Page) {
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
}

test("the 320px list groups by box, filters descendants, remembers cards and puts selected packets away together", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await pretendNursery(page, { places });
  const moves: {
    requestId: string;
    locationId: string;
    seedStockIds: string[];
  }[] = [];
  await page.route("**/api/plants/*/photo?*", (route) =>
    route.fulfill({ contentType: "image/png", body: png }),
  );
  await page.route(/\/api\/seed-stock/, (route) => {
    if (route.request().url().endsWith("/put-away")) {
      moves.push(route.request().postDataJSON());
      if (moves.length === 1) return route.abort();
      return route.fulfill({ json: { count: 2 } });
    }
    return route.fulfill({
      json: route.request().url().includes("parent-batches")
        ? []
        : [loose, packet],
    });
  });
  await enter(page);
  const rows = page.locator(".stock-card");
  const group = page.getByRole("combobox", { name: "Group by" });
  await expect(rows).toHaveCount(2);
  const filtersToggle = page.getByRole("button", { name: /^Filters/ });
  if (await filtersToggle.isVisible()) {
    await filtersToggle.click();
  }
  await expect(group).toHaveValue("Box");
  await expect(rows.first().locator(".packet-envelope")).toBeVisible();
  await expect(rows.first()).not.toContainText("Species picture");
  await expect(rows.first()).toContainText("1 of 2 packets sown");
  await expect(rows.first().getByText(/^Rosa alba$/i)).toHaveCount(1);
  await expect(rows.last().locator(".bar")).toHaveCount(0);
  await expect(page.locator(".group-title").last()).toContainText(
    "Not in a box yet",
  );
  await fits(page);
  const filter = page.getByRole("combobox", {
    name: "Filter by storage place",
  });
  await filter.selectOption(store);
  await expect(rows).toHaveCount(1);
  await filter.selectOption(box);
  await expect(rows.first()).toContainText("Trial rose");
  await filter.selectOption("");
  await group.selectOption("Supplier");
  await page.getByRole("button", { name: "Cards", exact: true }).click();
  await fits(page);
  await enter(page);
  await page.getByRole("button", { name: /^Filters/ }).click();
  await expect(group).toHaveValue("Supplier");
  await expect(
    page.getByRole("button", { name: "Cards", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await group.selectOption("Box");
  await rows.first().getByRole("checkbox").check();
  await rows.last().getByRole("checkbox").check();
  await page.getByRole("button", { name: "Put away (2)" }).click();
  await page.getByRole("combobox", { name: "Put in" }).selectOption(box);
  const save = page.getByRole("button", { name: "Put away here" });
  await save.click();
  await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
  await save.click();
  await expect(page.getByText(/2 entries are now in/)).toBeVisible();
  expect(moves).toHaveLength(2);
  expect(moves[0]).toEqual(moves[1]);
  expect(moves[0].locationId).toBe(box);
  expect(moves[0].seedStockIds.sort()).toEqual([packet.id, loose.id].sort());
});

test("a bench label opens a box with its inner packets and filters Seed store", async ({
  page,
}) => {
  await pretendNursery(page, { owner: false, places });
  await page.route("**/api/plants", (route) =>
    route.fulfill({
      json: [
        {
          id: packet.plantId,
          commonName: packet.plantName,
          botanicalName: packet.botanicalName,
          archived: false,
          prices: [],
          hasPhoto: false,
        },
      ],
    }),
  );
  await page.route("**/api/bench/people", (route) =>
    route.fulfill({ json: [{ id: "person", name: "Alex" }] }),
  );
  await page.route(/\/api\/seed-stock/, (route) => {
    const url = new URL(route.request().url());
    return route.fulfill({
      json:
        url.searchParams.get("locationId") === box
          ? [packet]
          : url.pathname.endsWith("parent-batches")
            ? []
            : [packet, loose],
    });
  });
  await page.goto("/");
  await expect(page.locator(".bench-layout")).toBeVisible();
  await page.getByLabel("Scan a label").fill("P0003");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Box 2", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Trial rose/ })).toContainText(
    "Envelope 1",
  );
  await expect(
    page.getByRole("button", { name: /Move trays here|Change type/ }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Open in Seed store" }).click();
  const benchFilters = page.getByRole("button", { name: /^Filters/ });
  await expect(
    benchFilters.or(
      page.getByRole("combobox", { name: "Filter by storage place" }),
    ),
  ).toBeVisible();
  if (await benchFilters.isVisible()) await benchFilters.click();
  await expect(
    page.getByRole("combobox", { name: "Filter by storage place" }),
  ).toHaveValue(box);
  await expect(page.locator(".stock-card")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Sow from this", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "How many?" })).toBeVisible();
});

async function photos(page: Page, fail = false) {
  await pretendNursery(page, { features: ["BatchPhotos"] });
  const state = {
    reads: 0,
    creates: [] as Record<string, unknown>[],
    uploads: [] as string[],
    fills: [] as Record<string, unknown>[],
    async checkUploads() {
      const photos = await bodies.jsonValue();
      expect(photos.map((photo) => photo.id)).toEqual(state.uploads);
      for (const photo of photos) {
        expect(photo.id).toBeTruthy();
        expect(photo.type).toBe("image/jpeg");
        expect(photo.size).toBeGreaterThan(0);
      }
    },
  };
  let item: Record<string, unknown> = {
    ...packet,
    locationId: null,
    locationPath: null,
  };
  let ids: string[] = [];
  await page.route("**/api/assistant/status", (route) =>
    route.fulfill({ json: { canAsk: true, setUp: true, readsImages: true } }),
  );
  await page.route("**/api/assistant/read-label", (route) => {
    state.reads++;
    return route.fulfill({
      json: {
        readable: true,
        commonName: "Example flower",
        plantMatches: [],
        seedCount: 17,
        contentsAsPrinted: "17 seeds",
        lotOrReference: "EX-17",
        sowBy: "2029-12-31",
        unsure: [],
      },
    });
  });
  await page.route(/\/api\/seed-stock/, (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      path = url.pathname;
    if (path.startsWith("/api/seed-stock-photos/")) {
      const id = path.split("/")[3];
      if (req.method() === "GET")
        return route.fulfill({ contentType: "image/png", body: png });
      ids = ids.filter((value) => value !== id);
      if (req.method() === "PUT") ids.unshift(id);
      return route.fulfill({ status: 204 });
    }
    if (path.endsWith("/photos")) {
      if (req.method() === "POST") {
        const id = url.searchParams.get("photoId")!;
        state.uploads.push(id);
        if (!ids.includes(id)) ids.push(id);
        if (fail && state.uploads.length === 1) return route.abort();
        return route.fulfill({ status: 201, json: { id } });
      }
      return route.fulfill({
        json: ids.map((id, i) => ({ id, isMain: i === 0, canRemove: true })),
      });
    }
    if (path.endsWith("/fill-blanks")) {
      const fields = req.postDataJSON();
      state.fills.push(fields);
      Object.assign(item, fields);
      return route.fulfill({ json: { filled: Object.keys(fields) } });
    }
    if (path.endsWith("parent-batches")) return route.fulfill({ json: [] });
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      state.creates.push(body);
      item = { ...loose, ...body };
      if (fail && state.creates.length === 1) return route.abort();
      return route.fulfill({ status: 201, json: { id: body.id } });
    }
    const current = {
      ...item,
      picture: ids.length
        ? { source: "Packet", photoId: ids[0] }
        : item.picture,
    };
    return route.fulfill({
      json:
        path === "/api/seed-stock"
          ? [current]
          : { item: current, adjustments: [], batches: [], passports: [] },
    });
  });
  await enter(page);
  // WebKit sends the Blob but omits it from Playwright's postDataBuffer().
  // Observe each body before fetch, including retries, without changing the request.
  const bodies = await page.evaluateHandle(() => {
    const photos: { id: string | null; type: string; size: number }[] = [];
    const send = window.fetch;
    window.fetch = (input, init) => {
      if (init?.body instanceof Blob) {
        const url = new URL(
          input instanceof Request ? input.url : input,
          location.href,
        );
        if (url.pathname.endsWith("/photos"))
          photos.push({
            id: url.searchParams.get("photoId"),
            type: init.body.type,
            size: init.body.size,
          });
      }
      return send(input, init);
    };
    return photos;
  });
  return state;
}

test("Add seed stock keeps the chosen photo through lost replies and never creates a second entry", async ({
  page,
}) => {
  const state = await photos(page, true);
  const filtersToggle = page.getByRole("button", { name: /^Filters/ });
  if (await filtersToggle.isVisible()) {
    await filtersToggle.click();
  }
  await expect(page.getByRole("combobox", { name: "Group by" })).toHaveValue(
    "Type of plant",
  );
  await page
    .getByRole("button", { name: "Add seed packet", exact: true })
    .click();
  await page.locator(".read-label input[type=file]").setInputFiles(file);
  await expect(
    page.getByRole("checkbox", {
      name: /Keep this photo with this seed packet/,
    }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Use these details" }).click();
  await page.getByRole("button", { name: "Skip details and save" }).click();
  await page.getByRole("button", { name: "Retry save" }).click();
  await page.getByRole("button", { name: "Retry photo" }).click();
  await expect(
    page.getByRole("button", { name: /Photo 1 .*Main picture/ }),
  ).toBeVisible();
  expect(state.creates).toHaveLength(2);
  expect(state.creates[0]).toEqual(state.creates[1]);
  expect(state.creates[0].sourceReference).toBe("EX-17");
  expect(state.uploads).toHaveLength(2);
  expect(state.uploads[0]).toBe(state.uploads[1]);
  await state.checkUploads();
  await page.getByRole("button", { name: "Back to Seed store" }).click();
  await expect(page.locator(".stock-card img")).toHaveAttribute(
    "src",
    "/api/seed-stock-photos/" + state.uploads[0] + "?size=Small",
  );
});

test("declining storage keeps the details without uploading the image", async ({
  page,
}) => {
  const state = await photos(page);
  await page
    .getByRole("button", { name: "Add seed packet", exact: true })
    .click();
  await page.locator(".read-label input[type=file]").setInputFiles(file);
  await page.getByRole("checkbox", { name: /Keep this photo/ }).uncheck();
  await page.getByRole("button", { name: "Use these details" }).click();
  await page.getByRole("button", { name: "Skip details and save" }).click();
  await expect(
    page.getByRole("heading", { name: "Example flower", exact: true }),
  ).toBeVisible();
  expect(state.uploads).toEqual([]);
  await state.checkUploads();
});

test("packet photos can be viewed, read by agreement, made main and removed", async ({
  page,
}) => {
  const state = await photos(page);
  const stock = page.locator(".stock-card");
  await stock.getByRole("button", { name: "More" }).click();
  const picking = page.waitForEvent("filechooser");
  await stock.getByRole("button", { name: "Add a photo" }).click();
  await (await picking).setFiles(file);
  const viewer = page.getByRole("dialog", { name: "Packet photo" });
  await expect(viewer.getByRole("img")).toBeVisible();
  expect(state.reads).toBe(0);
  await viewer.getByRole("button", { name: "Read this photo" }).click();
  await expect(viewer.getByText("EX-17")).toBeVisible();
  expect(state.fills).toEqual([]);
  await viewer.getByRole("button", { name: "Fill in missing details" }).click();
  await expect(viewer).toBeHidden();
  expect(state.fills).toEqual([
    { sourceReference: "EX-17", sowBy: "2029-12-31", seedsPerPacket: 17 },
  ]);
  await expect(page.getByText("Do not replace")).toBeVisible();
  const gallery = page.getByRole("region", { name: "Packet photos" });
  await gallery.locator("input[type=file]").setInputFiles(file);
  await viewer.getByRole("button", { name: "Make main picture" }).click();
  await expect(viewer.getByText("This is the main picture.")).toBeVisible();
  await viewer.getByRole("button", { name: "Close photo" }).click();
  expect(state.uploads).toHaveLength(2);
  await state.checkUploads();
  await expect(gallery.locator("img").first()).toHaveAttribute(
    "src",
    "/api/seed-stock-photos/" + state.uploads[1] + "?size=Small",
  );
  await gallery.getByRole("button", { name: /Photo 1/ }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await viewer.getByRole("button", { name: "Remove this photo" }).click();
  await expect(gallery.locator("img")).toHaveCount(1);
  await expect(gallery.locator("img")).toHaveAttribute(
    "src",
    "/api/seed-stock-photos/" + state.uploads[0] + "?size=Small",
  );
});

test("the owner can create a nested box before putting away a single packet", async ({
  page,
}) => {
  const available = places.slice();
  await pretendNursery(page, { places: available });
  const created = nurseryId(5);
  await page.route("**/api/locations", (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    const body = route.request().postDataJSON();
    expect(body).toEqual({
      kind: "SeedBox",
      parentId: box,
      name: "Test insert",
    });
    available.push({ ...body, id: created });
    return route.fulfill({ status: 201, json: { id: created } });
  });
  const moves: unknown[] = [];
  await page.route(/\/api\/seed-stock/, (route) => {
    if (route.request().url().endsWith("/put-away")) {
      moves.push(route.request().postDataJSON());
      return route.fulfill({ json: { count: 1 } });
    }
    return route.fulfill({
      json: route.request().url().includes("parent-batches") ? [] : [loose],
    });
  });
  await enter(page);
  await page
    .locator(".stock-card")
    .getByRole("button", { name: "More" })
    .click();
  await page.getByRole("button", { name: "Put in a box" }).click();
  const dialog = page.getByRole("dialog", { name: "Put away" });
  await dialog.getByRole("button", { name: "Add a box" }).click();
  await dialog.getByLabel("Box name").fill("Test insert");
  await dialog.getByLabel("Inside").selectOption(box);
  await dialog.getByRole("button", { name: "Add this box" }).click();
  await expect(dialog.getByLabel("Put in")).toHaveValue(created);
  expect(moves).toHaveLength(0);
  await dialog.getByRole("button", { name: "Put away here" }).click();
  await expect(dialog).toBeHidden();
  expect(moves).toEqual([
    {
      requestId: expect.any(String),
      locationId: created,
      seedStockIds: [loose.id],
    },
  ]);
});
