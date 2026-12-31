import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import { standInTray } from "./trayActions";

// Someone at the bench with a phone: the camera first, another way in when it fails, and the work before the
// paperwork. The nursery and its plants are invented.

const batchId = "0193a6f0-0000-7000-8000-0000000000b1";
const trayId = "0193a6f0-0000-7000-8000-0000000000c1";

const line = {
  containerId: trayId,
  batchId,
  plantId: "0193a6f0-0000-7000-8000-0000000000a1",
  commonName: "Cosmos",
  variety: "Purity",
  source: "SeedLot",
  sourceReference: null,
  supplierId: null,
  originCountry: "GB",
};

const recent = (id: string, type: string, quantityChange: number) => ({
  id,
  type,
  occurredAt: "2026-12-06T10:00:00Z",
  containerId: trayId,
  labelCode: "C000001",
  containerKind: "Tray",
  locationId: null,
  locationName: "Greenhouse 1",
  potSizeId: null,
  potSizeName: null,
  details: null,
  recordedBy: "Alex Moss",
  canUndo: false,
  lines: [{ ...line, quantityChange }],
});

/** Answers the app's requests, with whatever a test needs different. */
async function standIn(page: Page, changes: Record<string, unknown> = {}) {
  const data: Record<string, unknown> = {
    "/api/account/me": {
      id: "owner",
      name: "Alex Moss",
      isOwner: true,
      isTeam: false,
    },
    "/api/bench/people": null,
    "/api/backups/status": { known: true, healthy: true },
    ...changes,
  };
  await page.route("**/api/**", (route) => {
    const { pathname } = new URL(route.request().url());
    return route.fulfill({
      json: Object.hasOwn(data, pathname) ? data[pathname] : [],
    });
  });
}

/** A camera that is refused until the test allows it, then shows a plain picture. */
const standInCamera = (page: Page) =>
  page.addInitScript(() => {
    const state = window as unknown as {
      cameraAllowed?: boolean;
      cameraAsked: number;
    };
    state.cameraAsked = 0;
    const getUserMedia = async () => {
      state.cameraAsked += 1;
      if (!state.cameraAllowed)
        throw new DOMException("Refused", "NotAllowedError");
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 240;
      canvas.getContext("2d")!.fillRect(0, 0, 320, 240);
      return canvas.captureStream(5);
    };
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia },
    });
  });

const cameraAsked = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { cameraAsked: number }).cameraAsked,
  );

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

const box = (page: Page) => page.getByLabel("Scan a label");

const emptyHint = /The box is empty\. Scan a label, or type the code/;

test("a phone offers the camera first, and an empty box says what it needs", async ({
  page,
}) => {
  await standInCamera(page);
  await standIn(page);
  await page.goto("/");

  const camera = button(page, "Scan with the camera");
  await expect(camera).toBeVisible();
  const [cameraBox, inputBox] = await Promise.all([
    camera.boundingBox(),
    box(page).boundingBox(),
  ]);
  expect(cameraBox!.height).toBeGreaterThanOrEqual(48);
  expect(cameraBox!.width).toBeGreaterThan(250);
  expect(cameraBox!.y).toBeLessThan(inputBox!.y);
  // Where there's a mouse a scanner that types can go straight into the box. A touch screen's keyboard stays down.
  if (await page.evaluate(() => matchMedia("(pointer: coarse)").matches))
    await expect(box(page)).not.toBeFocused();
  else await expect(box(page)).toBeFocused();

  await button(page, "Open this label").click();
  await expect(page.getByText(emptyHint)).toBeVisible();
  await expect(box(page)).toBeFocused();
  await expect(box(page)).toHaveAttribute("aria-invalid", "true");
  await page.screenshot({ path: "build/peek/record-work-phone.png" });
  await expectAccessible(page, "Record work with an empty box submitted");

  await box(page).pressSequentially("C");
  await expect(page.getByText(emptyHint)).toHaveCount(0);
});

test("a camera that won't start leaves the code, the search and another try", async ({
  page,
}) => {
  await standInCamera(page);
  await standIn(page);
  await page.goto("/");
  await button(page, "Scan with the camera").click();

  await expect(
    page.getByRole("heading", { name: "Find a tray or place" }),
  ).toBeVisible();
  await expect(page.getByText("The camera isn't available")).toBeVisible();
  await expect(
    page.getByText(/Hortiplanner isn't allowed to use the camera/),
  ).toBeVisible();
  await page.screenshot({ path: "build/peek/camera-recovery-phone.png" });
  await expectAccessible(page, "The camera won't start");

  // Trying again asks the phone again, and says so when it still won't.
  await button(page, "Try the camera again").click();
  await expect(
    page.getByText("The camera still isn't available"),
  ).toBeVisible();
  expect(await cameraAsked(page)).toBe(2);

  await button(page, "Open this label").click();
  await expect(page.getByText(emptyHint)).toBeVisible();
  await expect(box(page)).toBeFocused();

  // Once it's allowed the picture comes back.
  await page.evaluate(() => {
    (window as unknown as { cameraAllowed: boolean }).cameraAllowed = true;
  });
  await button(page, "Try the camera again").click();
  await expect(
    page.getByRole("heading", { name: "Scan a label" }),
  ).toBeVisible();
  await expect(page.locator("video")).toBeVisible();
  await expect(page.getByText(/camera (still )?isn't available/)).toHaveCount(
    0,
  );

  await button(page, "Back to Record work").click();
  await expect(button(page, "Scan with the camera")).toBeVisible();
});

test("a code typed when the camera fails opens the tray", async ({ page }) => {
  await standInCamera(page);
  await standInTray(page, 60);
  await page.goto("/");
  await button(page, "Scan with the camera").click();
  await box(page).fill("C000001");
  await box(page).press("Enter");
  await expect(page.getByRole("heading", { name: "C000001" })).toBeVisible();
});

test("a place nobody knows says so, rather than doing nothing", async ({
  page,
}) => {
  await standInCamera(page);
  await standIn(page);
  await page.goto("/");
  await button(page, "Scan with the camera").click();
  await box(page).fill("P999999");
  await box(page).press("Enter");
  await expect(page.getByText("No place has the label P999999.")).toBeVisible();
});

test("held trays come first, then jobs, then the last thing done, and setting up comes last", async ({
  page,
}) => {
  await standIn(page, {
    "/api/backups/status": { known: false, healthy: false },
    "/api/jobs": [
      { id: "due", title: "Check the vents", due: true, daysLate: 0 },
    ],
    "/api/alerts": [
      {
        kind: "OperatorRegistrationMissing",
        title: "Your plant health registration isn't filled in",
        why: "Passports need the number.",
        where: "nursery",
        count: 1,
        level: "Soon",
      },
      {
        kind: "PlantHealthHold",
        title: "1 tray is on a plant health hold",
        why: "It can't be sold until it's released.",
        where: "register",
        count: 1,
        level: "Problem",
      },
    ],
    "/api/events/recent": [
      recent("moved", "Moved", 0),
      recent("lost", "Lost", -4),
      recent("sown", "Sown", 60),
    ],
  });
  await page.goto("/");

  const top = async (text: string) => {
    const found = page.getByText(text, { exact: true }).first();
    await expect(found).toBeVisible();
    return (await found.boundingBox())!.y;
  };
  const held = await top("1 tray is on a plant health hold");
  const job = await top("Check the vents");
  const registration = await top(
    "Your plant health registration isn't filled in",
  );
  const done = (await page.locator(".home-recent").boundingBox())!.y;
  await page.screenshot({
    path: "build/peek/record-work-busy-phone.png",
    fullPage: true,
  });
  expect(held).toBeLessThan(job);
  expect(job).toBeLessThan(done);
  expect(done).toBeLessThan(registration);

  // The last thing done, and the last that can be done again, with the rest one press away.
  const entries = page.locator(".home-recent .recent");
  await expect(entries).toHaveCount(2);
  await expect(
    entries.nth(1).getByRole("button", { name: /again/ }),
  ).toBeVisible();
  await button(page, "Show more recent work").click();
  await expect(entries).toHaveCount(3);
  await expectAccessible(page, "Record work on a busy day");
});

for (const width of [390, 768, 1024]) {
  test(`the sections of Record work keep apart at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await standIn(page, {
      "/api/jobs": [
        { id: "due", title: "Check the vents", due: true, daysLate: 0 },
      ],
      "/api/alerts": [
        {
          kind: "PlantHealthHold",
          title: "1 tray is on a plant health hold",
          why: "It can't be sold until it's released.",
          where: "register",
          count: 1,
          level: "Problem",
        },
      ],
      "/api/events/recent": [recent("moved", "Moved", 0)],
    });
    await page.goto("/");
    await expect(page.getByText("Check the vents").first()).toBeVisible();
    await expect(page.locator(".home-recent .recent").first()).toBeVisible();

    const sections = await page
      .locator(
        [
          "home-header",
          "home-compliance-wrap",
          "home-getting-started",
          "priority-alerts",
          "daily-tasks",
          "lifecycle-bench-bar",
          "home-scanner",
          "home-launchers",
          "home-actions",
          "home-recent",
          "home-glance",
        ]
          .map((name) => `main.record-work .${name}`)
          .join(", "),
      )
      .evaluateAll((elements) =>
        elements
          .map((element) => {
            const { left, right, top, bottom } =
              element.getBoundingClientRect();
            return { name: element.className, left, right, top, bottom };
          })
          .filter((box) => box.bottom > box.top)
          .sort((a, b) => a.top - b.top),
      );
    expect(sections.length).toBeGreaterThanOrEqual(5);

    // Each section and whichever comes next below it in the same column.
    const tooClose = sections.flatMap((upper, index) => {
      const lower = sections
        .slice(index + 1)
        .find((box) => box.left < upper.right && box.right > upper.left);
      const gap = lower ? lower.top - upper.bottom : Infinity;
      return gap < 10
        ? [`${upper.name} to ${lower!.name}: ${Math.round(gap)}px`]
        : [];
    });
    expect(tooClose).toEqual([]);
  });
}

test("a tray's work comes before its photos, and a hold still stops what it should", async ({
  page,
}) => {
  await standInTray(page, 60);
  await page.route("**/api/settings/features", (route) =>
    route.fulfill({
      json: ["Passports", "BatchPhotos", "TraySales"].map((feature) => ({
        feature,
        on: true,
      })),
    }),
  );
  await page.route(`**/api/containers/${trayId}/plant-health`, (route) =>
    route.fulfill({
      json: {
        onHold: true,
        releaseHoldId: "0193a6f0-0000-7000-8000-0000000000e1",
      },
    }),
  );
  await page.goto("/");
  await box(page).fill("C000001");
  await box(page).press("Enter");
  await expect(page.getByRole("heading", { name: "C000001" })).toBeVisible();

  const actions = page.locator(".tray-actions");
  const extras = page.locator(".tray-extras");
  await expect(extras).toBeVisible();
  await page.screenshot({
    path: "build/peek/tray-phone.png",
    fullPage: true,
    animations: "disabled",
  });
  const top = async (selector: string) =>
    (await page.locator(selector).boundingBox())!.y;
  expect(await top(".tray-details")).toBeLessThan(await top(".tray-actions"));
  expect(await top(".tray-actions")).toBeLessThan(await top(".tray-extras"));

  await expect(page.locator(".tray-details")).toContainText(
    "on a plant health hold",
  );
  await expect(
    actions.getByRole("button", { name: "Prick out", exact: true }),
  ).toBeDisabled();
  await expectAccessible(page, "A held tray on a phone");
});
