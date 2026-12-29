import fs from "node:fs";
import path from "node:path";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

// On a phone, a plant builds up photos of its own: added by kind, captioned, one chosen as its main picture, a wrong
// one removed, and any of them handed to Ask Hortiplanner. Its batches' photos sit beside them.
test("a plant's photos are added, captioned, chosen and asked about on a phone", async ({
  page,
}) => {
  const plantId = "0193a6f0-0000-7000-8000-0000000000a1";
  type Photo = {
    id: string;
    kind: string;
    caption: string | null;
    isMain: boolean;
    takenAt: string;
    canRemove: boolean;
    canBeAsked: boolean;
  };
  const photos: Photo[] = [];
  const asked: { about?: { plantPhotoId?: string } }[] = [];
  let next = 1;
  let refuseNext = true;
  const listed = () =>
    [...photos].sort((a, b) => Number(b.isMain) - Number(a.isMain));

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;

    if (path === `/api/plants/${plantId}/photos`) {
      if (request.method() === "POST" && refuseNext) {
        refuseNext = false;
        await route.fulfill({ status: 413 });
      } else if (request.method() === "POST") {
        const photo: Photo = {
          id: `0193a6f0-0000-7000-8000-00000000f00${next++}`,
          kind: url.searchParams.get("kind") ?? "Other",
          caption: null,
          isMain: photos.length === 0,
          takenAt: "2026-11-19T10:00:00Z",
          canRemove: true,
          canBeAsked: true,
        };
        photos.push(photo);
        await route.fulfill({ status: 201, json: photo });
      } else {
        await route.fulfill({ json: listed() });
      }
      return;
    }

    const one = /^\/api\/plant-photos\/([^/]+)(\/main)?$/.exec(path);
    if (one) {
      const photo = photos.find((item) => item.id === one[1])!;
      if (request.method() === "GET") {
        await route.fulfill({ contentType: "image/png", body: png });
      } else if (one[2]) {
        photos.forEach((item) => (item.isMain = item === photo));
        await route.fulfill({ status: 204 });
      } else if (request.method() === "PUT") {
        Object.assign(photo, request.postDataJSON());
        await route.fulfill({ json: photo });
      } else {
        photos.splice(photos.indexOf(photo), 1);
        if (photo.isMain && photos.length > 0) photos.at(-1)!.isMain = true;
        await route.fulfill({ status: 204 });
      }
      return;
    }

    if (
      path.startsWith("/api/batch-photos/") ||
      path === `/api/plants/${plantId}/photo`
    ) {
      await route.fulfill({ contentType: "image/png", body: png });
      return;
    }

    if (path === "/api/assistant/ask") {
      asked.push(request.postDataJSON());
      await route.fulfill({
        json: {
          answer: "That looks like a foxglove flower.",
          sources: [],
          cost: 0.001,
          spentThisMonth: 0.1,
          spentInAll: 0.1,
        },
      });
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
      "/api/assistant/status": {
        canAsk: true,
        setUp: true,
        readsImages: true,
        spent: { thisMonth: 0.1, inAll: 0.1 },
      },
      "/api/containers/by-label/C000001": {
        id: "0193a6f0-0000-7000-8000-0000000000c1",
        labelCode: "C000001",
        kind: "Tray",
        contents: [
          {
            batchId: "0193a6f0-0000-7000-8000-0000000000b1",
            traceabilityCode: "B000001",
            plantId,
            commonName: "Foxglove",
            variety: null,
            quantity: 30,
            source: "SeedLot",
            notCounted: false,
            rough: false,
          },
        ],
        locationId: null,
        locationName: "Greenhouse 2, Bench 2",
        potSizeId: null,
        potSizeName: null,
        stage: "Germinated",
        stageSince: "2026-11-10T09:00:00Z",
        startedAt: "2026-11-01T09:00:00Z",
      },
      [`/api/plants/${plantId}/card`]: {
        id: plantId,
        commonName: "Foxglove",
        variety: null,
        botanicalName: "Digitalis purpurea",
        category: null,
        position: null,
        watering: null,
        hardiness: null,
        xylellaHost: false,
        protectedVariety: false,
        archived: false,
        hasPhoto: photos.length > 0,
        usingSpeciesPhoto: false,
        speciesPhotoHidden: false,
        photoCredit: null,
        linkedToSpecies: false,
        family: null,
        nativeToUk: null,
        description: null,
        growing: null,
        notes: [],
        lookupUnavailable: false,
      },
      "/api/batches/0193a6f0-0000-7000-8000-0000000000b1/photos": [
        {
          id: "0193a6f0-0000-7000-8000-0000000000e1",
          batchId: "0193a6f0-0000-7000-8000-0000000000b1",
          traceabilityCode: "B000001",
          takenAt: "2026-11-12T10:00:00Z",
          stage: "Germinated",
          kind: "Growing",
          canRemove: false,
          canBeAsked: true,
        },
      ],
      [`/api/plants/${plantId}/batch-photos`]: [
        {
          id: "0193a6f0-0000-7000-8000-0000000000e1",
          batchId: "0193a6f0-0000-7000-8000-0000000000b1",
          traceabilityCode: "B000001",
          takenAt: "2026-11-12T10:00:00Z",
          stage: "Germinated",
          canBeAsked: true,
        },
      ],
    };
    await route.fulfill({
      json: Object.hasOwn(data, path) ? data[path] : [],
    });
  });

  await page.goto("/");
  await page.getByLabel("Scan a label").fill("C000001");
  await page.getByLabel("Scan a label").press("Enter");

  // A batch's photo on the tray is asked about, with the tray it's on.
  await page
    .getByRole("list", { name: "Photos of this batch" })
    .getByRole("button")
    .click();
  await page
    .getByRole("dialog", { name: "Photo" })
    .getByRole("button", { name: "Ask about this photo" })
    .click();
  await expect(page.getByText("About a photo of Foxglove")).toBeVisible();
  await page.getByLabel("Your question").fill("Are these healthy?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect.poll(() => asked.length).toBe(1);
  expect(asked[0].about).toMatchObject({
    photoId: "0193a6f0-0000-7000-8000-0000000000e1",
    trayLabel: "C000001",
  });
  asked.length = 0;
  await page.getByRole("button", { name: "Close Ask Hortiplanner" }).click();
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "Record", exact: true })
    .click();
  await page.getByLabel("Scan a label").fill("C000001");
  await page.getByLabel("Scan a label").press("Enter");

  await page.getByRole("button", { name: "About this plant" }).click();
  await expect(
    page.getByRole("heading", { name: "Foxglove", exact: true }),
  ).toBeVisible();

  // Nothing yet: it says what to add, and the batches' photos are already there.
  await expect(
    page.getByText("There are no photos of this plant yet."),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Photos from the batches of Foxglove" }),
  ).toContainText("Batch B000001");
  await expectAccessible(page, "Plant photos, empty");

  const add = page.getByRole("group", { name: "Add a photo" });
  for (const kind of ["Flower", "Foliage", "Whole plant", "Label"]) {
    const choice = add.locator(".photo-choice", { hasText: kind });
    expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }

  // A photo too big to save says so by "Add a photo", and nowhere else.
  await add
    .locator(".photo-choice", { hasText: "Flower" })
    .locator("input[type=file]")
    .setInputFiles({ name: "huge.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("alert")).toHaveText(
    "That photo is too big to save. Please try a smaller one.",
  );

  // A flower photo opens straight away for its caption, and the old problem has gone.
  await add
    .locator(".photo-choice", { hasText: "Flower" })
    .locator("input[type=file]")
    .setInputFiles({ name: "flower.png", mimeType: "image/png", buffer: png });
  const viewer = page.getByRole("dialog", { name: "Photo of Foxglove" });
  await expect(viewer).toBeVisible();
  await expect(
    viewer.getByText("This is the plant's main picture."),
  ).toBeVisible();
  await viewer
    .getByLabel("What does this photo show? (You can leave this empty.)")
    .fill("First flowers in June");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await viewer
    .getByRole("button", { name: "Save the caption and kind" })
    .click();
  await expect(viewer.getByRole("status")).toHaveText(
    "The caption and kind are saved.",
  );
  expect(photos[0].caption).toBe("First flowers in June");
  await expectAccessible(page, "Plant photo viewer");
  await viewer.getByRole("button", { name: "Close" }).click();

  // A second photo, made the main picture.
  await add
    .locator(".photo-choice", { hasText: "Foliage" })
    .locator("input[type=file]")
    .setInputFiles({ name: "leaves.png", mimeType: "image/png", buffer: png });
  await expect(viewer).toBeVisible();
  await viewer.getByRole("button", { name: "Use as the main picture" }).click();
  await expect(
    viewer.getByText("This is the plant's main picture."),
  ).toBeVisible();
  expect(photos.find((photo) => photo.kind === "Foliage")!.isMain).toBe(true);
  await viewer.getByRole("button", { name: "Close" }).click();

  const strip = page.getByRole("list", { name: "Photos of Foxglove" });
  await expect(strip.locator("li")).toHaveCount(2);
  await expect(strip.locator("li").first()).toContainText(
    "Foliage · Main picture",
  );
  await expect(strip).toContainText("First flowers in June");
  await expectAccessible(page, "Plant photos, with photos");

  // The main picture is removed, after saying what will happen; the flower takes its place.
  page.once("dialog", (dialog) => {
    expect(dialog.message()).toContain("the newest of the other photos");
    void dialog.accept();
  });
  await strip.locator("li").first().getByRole("button").click();
  await viewer.getByRole("button", { name: "Remove this photo" }).click();
  await expect(strip.locator("li")).toHaveCount(1);
  await expect(strip).toContainText("Flower · Main picture");

  // Asking about the photo opens the panel over the plant.
  await strip.locator("li").first().getByRole("button").click();
  await viewer.getByRole("button", { name: "Ask about this photo" }).click();
  await expect(page.getByText("About a photo of Foxglove")).toBeVisible();
  await page.getByLabel("Your question").fill("What is this?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  // It joins the conversation already open, under the earlier answer.
  await expect(
    page.getByText("That looks like a foxglove flower."),
  ).toHaveCount(2);
  expect(asked[0].about?.plantPhotoId).toBe(photos[0].id);

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

const wrongSpeciesSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
  <rect width="640" height="480" fill="#dbe5cf"/>
  <path d="M120 380 C210 250, 320 190, 480 120" stroke="#507241" stroke-width="14" fill="none" stroke-linecap="round"/>
  <ellipse cx="260" cy="240" rx="58" ry="26" transform="rotate(-24 260 240)" fill="#6b8f53"/>
  <ellipse cx="385" cy="185" rx="54" ry="24" transform="rotate(20 385 185)" fill="#5f834a"/>
  <circle cx="320" cy="285" r="46" fill="#7cb342" stroke="#558b2f" stroke-width="6"/>
  <text x="320" y="438" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" fill="#2f3f29">Generic online species photo</text>
</svg>`;

const ownChilliSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
  <rect width="640" height="480" fill="#f2ece0"/>
  <path d="M315 110 C320 140, 330 155, 335 170" stroke="#4a6b35" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M260 190 C235 260, 265 365, 325 385 C390 365, 415 260, 385 190 C360 160, 285 160, 260 190 Z" fill="#5b2c1a" stroke="#3e1d10" stroke-width="6"/>
  <path d="M295 210 C285 260, 295 320, 320 345" stroke="#85442b" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.6"/>
  <text x="320" y="438" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" fill="#3b2a1e">Nursery photo: 7 Pot Congo Chocolate</text>
</svg>`;

test("a wrong online species photo can be hidden, replaced directly below the hero, or re-matched", async ({
  page,
}, testInfo) => {
  const plantId = "0193a6f0-0000-7000-8000-0000000000c7";
  const shotsDir = process.env.PLANT_PHOTO_SHOTS;
  const captureShot = async (name: string) => {
    if (!shotsDir || testInfo.project.name !== "chromium") return;
    fs.mkdirSync(shotsDir, { recursive: true });
    await page.screenshot({
      path: path.join(shotsDir, `${name}.png`),
      animations: "disabled",
    });
  };

  type Photo = {
    id: string;
    kind: string;
    caption: string | null;
    isMain: boolean;
    takenAt: string;
    canRemove: boolean;
    canBeAsked: boolean;
  };
  const photos: Photo[] = [];
  let speciesPhotoHidden = false;
  const botanicalName = "Capsicum chinense";
  let photoCredit = "no rights reserved";
  const visibilityCalls: boolean[] = [];
  const makeMainCalls: string[] = [];
  const linkCalls: string[] = [];
  let next = 1;

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const pathname = url.pathname;

    if (pathname === `/api/plants/${plantId}/species-photo`) {
      const body = request.postDataJSON() as { hidden: boolean };
      speciesPhotoHidden = body.hidden;
      visibilityCalls.push(body.hidden);
      await route.fulfill({ status: 204 });
      return;
    }

    if (pathname === `/api/plants/${plantId}/species`) {
      const body = request.postDataJSON() as { speciesId: string };
      linkCalls.push(body.speciesId);
      speciesPhotoHidden = false;
      photoCredit = "GBIF Botanical Photo";
      await route.fulfill({ status: 204 });
      return;
    }

    if (pathname === `/api/plants/${plantId}/photos`) {
      if (request.method() === "POST") {
        const makeMain = url.searchParams.get("makeMain") === "true";
        makeMainCalls.push(
          `${url.searchParams.get("kind") ?? "Other"}:${makeMain}`,
        );
        if (makeMain) {
          photos.forEach((item) => (item.isMain = false));
        }
        const photo: Photo = {
          id: `0193a6f0-0000-7000-8000-00000000e00${next++}`,
          kind: url.searchParams.get("kind") ?? "Other",
          caption: null,
          isMain: makeMain || photos.length === 0,
          takenAt: "2026-12-24T09:30:00Z",
          canRemove: true,
          canBeAsked: true,
        };
        photos.unshift(photo);
        await route.fulfill({ status: 201, json: photo });
      } else {
        await route.fulfill({ json: photos });
      }
      return;
    }

    if (pathname === `/api/plants/${plantId}/photo`) {
      if (photos.length > 0) {
        await route.fulfill({
          contentType: "image/svg+xml",
          body: ownChilliSvg,
        });
      } else if (!speciesPhotoHidden) {
        await route.fulfill({
          contentType: "image/svg+xml",
          body: wrongSpeciesSvg,
        });
      } else {
        await route.fulfill({ status: 404 });
      }
      return;
    }

    if (pathname.startsWith("/api/plant-photos/")) {
      await route.fulfill({
        contentType: "image/svg+xml",
        body: ownChilliSvg,
      });
      return;
    }

    if (pathname === "/api/species/search") {
      await route.fulfill({
        json: {
          plants: [],
          species: [
            {
              id: "0193a6f0-0000-7000-8000-000000005555",
              commonName: "Habanero chilli",
              scientificName: "Capsicum chinense Jacq.",
              rank: "species",
              hasPhoto: true,
            },
          ],
          onlineUnavailable: false,
        },
      });
      return;
    }

    const hasOwn = photos.length > 0;
    const usingSpeciesPhoto = !hasOwn && !speciesPhotoHidden;
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/plants": [
        {
          id: plantId,
          commonName: "Chilli Pepper",
          variety: "7 Pot Congo Chocolate",
          botanicalName,
          category: "Vegetable",
          position: "Full sun",
          watering: "Moderate",
          hardiness: "Tender",
          xylellaHost: false,
          protectedVariety: false,
          regulatedSeed: true,
          archived: false,
          hasPhoto: hasOwn || usingSpeciesPhoto,
        },
      ],
      [`/api/plants/${plantId}/card`]: {
        id: plantId,
        commonName: "Chilli Pepper",
        variety: "7 Pot Congo Chocolate",
        botanicalName,
        category: "Vegetable",
        position: "Full sun",
        watering: "Moderate",
        hardiness: "Tender",
        xylellaHost: false,
        protectedVariety: false,
        regulatedSeed: true,
        archived: false,
        hasPhoto: hasOwn || usingSpeciesPhoto,
        usingSpeciesPhoto,
        speciesPhotoHidden: !hasOwn && speciesPhotoHidden,
        photoCredit: usingSpeciesPhoto ? photoCredit : null,
        linkedToSpecies: true,
        speciesRank: "species",
        family: "Solanaceae",
        nativeToUk: false,
        description: null,
        growing: null,
        notes: [],
        lookupUnavailable: false,
      },
      [`/api/plants/${plantId}/family-tree`]: {
        linked: true,
        unavailable: false,
        lineage: [],
        relatives: [],
      },
    };
    await route.fulfill({
      json: Object.hasOwn(data, pathname) ? data[pathname] : [],
    });
  });

  if (testInfo.project.name === "chromium") {
    await page.setViewportSize({ width: 390, height: 844 });
  }
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More" })
    .click();
  await page
    .getByRole("button", { name: /^Plants/ })
    .first()
    .click();
  await page
    .getByRole("button", { name: /Chilli Pepper '7 Pot Congo Chocolate'/ })
    .click();

  await expect(
    page.getByRole("heading", {
      name: "Chilli Pepper '7 Pot Congo Chocolate'",
    }),
  ).toBeVisible();

  // Online species photo caption and immediate hero controls are visible above the fold.
  await expect(
    page.getByText("Online species photo · no rights reserved"),
  ).toBeVisible();
  const heroActions = page.locator(".plant-hero-actions");
  await expect(heroActions.getByText("Change photo")).toBeVisible();
  await expect(
    heroActions.getByRole("button", { name: "Hide wrong photo" }),
  ).toBeVisible();
  await expectAccessible(page, "Plant card with wrong online species photo");
  await captureShot("phone-before-species-photo");

  if (testInfo.project.name === "chromium") {
    await page.setViewportSize({ width: 1440, height: 900 });
    await captureShot("desktop-before-species-photo");
    await page.setViewportSize({ width: 390, height: 844 });
  }

  // Hide the wrong online photo in one tap.
  await heroActions.getByRole("button", { name: "Hide wrong photo" }).click();
  await expect.poll(() => visibilityCalls).toEqual([true]);
  await expect(
    heroActions.getByRole("button", { name: "Show online photo" }),
  ).toBeVisible();
  await expect(heroActions.getByText("Add a photo")).toBeVisible();
  await expect(
    page.getByText("The online species photo is hidden for this plant."),
  ).toBeVisible();
  await captureShot("phone-hidden-species-photo");

  // Restore it again.
  await heroActions.getByRole("button", { name: "Show online photo" }).click();
  await expect.poll(() => visibilityCalls).toEqual([true, false]);
  await expect(
    heroActions.getByRole("button", { name: "Hide wrong photo" }),
  ).toBeVisible();

  // Upload a real photo directly from the hero bar; it becomes main immediately and updates the strip below.
  await heroActions
    .locator("input[type=file]")
    .setInputFiles({ name: "chilli.png", mimeType: "image/png", buffer: png });
  await expect.poll(() => makeMainCalls).toEqual(["Habit:true"]);
  await expect(
    page.getByText("Your photo is now this plant's main picture."),
  ).toBeVisible();
  await expect(
    heroActions.getByRole("button", { name: "Hide wrong photo" }),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole("list", {
        name: "Photos of Chilli Pepper '7 Pot Congo Chocolate'",
      })
      .locator("li"),
  ).toHaveCount(1);
  await captureShot("phone-after-own-photo");

  // Upload a second replacement photo from the hero bar; it becomes main straight away too.
  await heroActions.locator("input[type=file]").setInputFiles({
    name: "chilli-2.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect.poll(() => makeMainCalls).toEqual(["Habit:true", "Habit:true"]);
  await expect(
    page
      .getByRole("list", {
        name: "Photos of Chilli Pepper '7 Pot Congo Chocolate'",
      })
      .locator("li"),
  ).toHaveCount(2);

  // Owners can also re-match an already-linked plant from the collapsed disclosure.
  const rematch = page.locator("details.plant-rematch");
  await rematch
    .locator("summary", { hasText: "Wrong online details or species match?" })
    .click();
  await rematch.getByRole("button", { name: /Habanero chilli/ }).click();
  await expect
    .poll(() => linkCalls)
    .toEqual(["0193a6f0-0000-7000-8000-000000005555"]);
  await expect(
    page.getByText(
      "Online species details updated. Your saved botanical name and care fields were kept.",
    ),
  ).toBeVisible();

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);

  if (testInfo.project.name === "chromium") {
    await page.setViewportSize({ width: 1440, height: 900 });
    await expectAccessible(page, "Plant card desktop with hero photo actions");
    await captureShot("desktop-after-own-photo");
  }

  // Going back to Plants shows the cache-busted thumbnail URL so lists refresh straight away.
  if (testInfo.project.name === "chromium") {
    await page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Plants" })
      .click();
  } else {
    await page.getByRole("button", { name: "Back to Plants" }).click();
  }
  await expect(
    page
      .getByRole("button", { name: /Chilli Pepper '7 Pot Congo Chocolate'/ })
      .locator("img"),
  ).toHaveAttribute(
    "src",
    new RegExp(`/api/plants/${plantId}/photo\\?size=Small&v=\\d+`),
  );
});
