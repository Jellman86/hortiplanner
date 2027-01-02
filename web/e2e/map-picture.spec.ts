import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

// Without a satellite key, places are drawn on the nursery's own picture: no address search, and the outline is kept
// as fractions of the picture.
async function pretendMap(page: Page, onPicture = true) {
  // A 400 by 200 picture, drawn in the browser so the test needs no file.
  const picture = await page.evaluate(async () => {
    const canvas = new OffscreenCanvas(400, 200);
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#6b8f4e";
    context.fillRect(0, 0, 400, 200);
    const blob = await canvas.convertToBlob({ type: "image/png" });
    return [...new Uint8Array(await blob.arrayBuffer())];
  });
  const outline: {
    saved: { points: number[][]; onPicture: boolean } | null;
  } = { saved: null };

  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === "/api/settings/map/picture") {
      await route.fulfill({
        contentType: "image/png",
        body: Buffer.from(picture),
      });
      return;
    }

    if (url.pathname.endsWith("/outline")) {
      outline.saved = route.request().postDataJSON();
      await route.fulfill({ status: 204 });
      return;
    }

    const site = {
      id: "site",
      name: "Meadowbrook",
      kind: "Site",
      parentId: null,
      path: "Meadowbrook",
      labelCode: "P0001",
      archived: false,
      photoIds: [],
      lastUsedAt: null,
    };
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/locations": [site],
      "/api/locations/map": {
        imageryKey: null,
        outlines: outline.saved
          ? [{ id: "site", points: outline.saved.points }]
          : [],
        onPicture,
        pictureChangedAt: onPicture ? "2026-11-13T10:00:00Z" : null,
      },
    };
    await route.fulfill({
      json: Object.hasOwn(data, url.pathname) ? data[url.pathname] : [],
    });
  });

  await page.goto("/");
  return outline;
}

test("a place is drawn on the nursery's own picture", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const outline = await pretendMap(page);
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Places" })
    .click();
  await page.locator(".place-row", { hasText: "Meadowbrook" }).click();
  await expect(
    page.getByText("Meadowbrook isn't on the map yet."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Draw it on the map" }).click();
  await expect(
    page.getByRole("heading", { name: "Where is Meadowbrook?" }),
  ).toBeVisible();
  await expect(
    page.getByText("This is the nursery's own picture."),
  ).toBeVisible();
  await expect(page.getByLabel(/Find a postcode/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Finish" })).toBeEnabled();
  await expectAccessible(page, "Drawing on the nursery's picture");

  const canvas = page.locator(".place-map-canvas");
  const area = (await canvas.boundingBox())!;
  for (const [x, y] of [
    [0.4, 0.4],
    [0.6, 0.4],
    [0.6, 0.6],
    [0.4, 0.6],
  ]) {
    await page.mouse.click(area.x + area.width * x, area.y + area.height * y);
  }
  await expectAccessible(page, "Corners tapped");
  await page.screenshot({ path: "build/peek/map-corners.png" });
  await page.getByRole("button", { name: "Finish" }).click();
  await page.screenshot({ path: "build/peek/map-picture.png" });
  await page.getByRole("button", { name: "Save the outline" }).click();

  await expect.poll(() => outline.saved).not.toBeNull();
  await expect(
    page.getByRole("heading", { name: "Meadowbrook" }),
  ).toBeVisible();
  // Back on the place's page, its outline shows on the picture.
  await expect(page.locator(".place-mini-map-canvas")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Change it on the map" }),
  ).toBeVisible();
  await page.screenshot({ path: "build/peek/place-page.png" });
  await expectAccessible(page, "Place page with its outline");
  expect(outline.saved!.onPicture).toBe(true);
  for (const [down, across] of outline.saved!.points) {
    expect(down).toBeGreaterThan(0);
    expect(down).toBeLessThan(1);
    expect(across).toBeGreaterThan(0);
    expect(across).toBeLessThan(1);
  }
});

async function drawOnAPhone(page: Page) {
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More" })
    .click();
  await page.getByRole("button", { name: "Places", exact: true }).click();
  await page.locator(".place-row", { hasText: "Meadowbrook" }).click();
  await page.getByRole("button", { name: "Draw it on the map" }).click();
  await expect(page.getByRole("button", { name: "Finish" })).toBeEnabled();
}

// Finish and Undo used to be under the map, off the bottom of a phone, so every corner meant scrolling down and back.
test("a phone keeps the map, the instructions and the buttons on screen together", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await pretendMap(page);
  await drawOnAPhone(page);
  const finish = page.getByRole("button", { name: "Finish" });
  const undo = page.getByRole("button", { name: "Undo last corner" });

  const box = async (selector: string) =>
    (await page.locator(selector).boundingBox())!;
  const canvas = await box(".place-map-canvas");
  const bar = await box(".place-map-bar");
  const header = await box(".topbar");
  const nav = await box(".bottom-nav");
  expect(canvas.y).toBeGreaterThanOrEqual(header.y + header.height);
  expect(bar.y).toBeGreaterThanOrEqual(canvas.y + canvas.height);
  expect(bar.y + bar.height).toBeLessThanOrEqual(nav.y);

  await expect(undo).toBeDisabled();
  await page.mouse.click(canvas.x + canvas.width / 2, canvas.y + 200);
  await expect(undo).toBeEnabled();
  await expect(undo).toBeInViewport({ ratio: 1 });
  await expect(finish).toBeInViewport({ ratio: 1 });
  await expectAccessible(page, "Drawing on a phone");
});

// The search box is above the map, and the bar at the foot covers most of what's left of the map on a phone.
test("a phone goes to the map once it has found the postcode", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // No outside map or postcode service is asked for anything.
  await page.route(/^https:/, (route) => route.abort());
  await page.route("https://api.postcodes.io/**", (route) =>
    route.fulfill({
      headers: { "access-control-allow-origin": "*" },
      json: { result: { latitude: 54, longitude: -2 } },
    }),
  );
  await pretendMap(page, false);
  await drawOnAPhone(page);
  // How much of the map is behind the bar.
  const covered = async () => {
    const canvas = (await page.locator(".place-map-canvas").boundingBox())!;
    const bar = (await page.locator(".place-map-bar").boundingBox())!;
    return Math.max(0, canvas.y + canvas.height - bar.y);
  };
  expect(await covered()).toBeGreaterThan(0);

  await page.getByLabel("Find a postcode").fill("AB1 2CD");
  await page.getByRole("button", { name: "Find it" }).click();
  await expect.poll(covered).toBe(0);
});
