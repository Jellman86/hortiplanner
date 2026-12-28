import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { nurseryId, pretendNursery, type PretendPlace } from "./pretendNursery";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

for (const passports of [true, false]) {
  test(`ready-made UK reminders ${passports ? "show with" : "stay away without"} plant passports`, async ({
    page,
  }) => {
    await pretendNursery(page, { features: passports ? [] : ["Passports"] });
    await page.goto("/");
    await button(page, "See all the jobs").click();
    await button(page, "Add a job").first().click();
    await expect(
      page.getByRole("heading", { name: "Add a job" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /APHA/ })).toHaveCount(
      passports ? 1 : 0,
    );
    await expect(
      page.getByText("Quick yearly reminders for the owner", { exact: false }),
    ).toHaveCount(passports ? 1 : 0);
  });
}

test("an APHA report that had already been saved says so", async ({ page }) => {
  const tray = nurseryId(1);
  await pretendNursery(page);
  await page.route("**/api/containers/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/by-label/C000001")) {
      return route.fulfill({
        json: {
          id: tray,
          labelCode: "C000001",
          kind: "Tray",
          locationId: null,
          locationName: null,
          potSizeId: null,
          potSizeName: null,
          stage: "Growing",
          stageSince: "2026-12-01T10:00:00Z",
          startedAt: "2026-11-01T10:00:00Z",
          contents: [
            {
              batchId: nurseryId(2),
              traceabilityCode: "B000001",
              plantId: nurseryId(3),
              commonName: "Tomato",
              variety: "Sungold",
              quantity: 20,
              source: "SeedLot",
              notCounted: false,
              rough: false,
              sown: null,
              costMissing: false,
            },
          ],
        },
      });
    }
    if (path.endsWith("/plant-health")) {
      return route.fulfill({
        json: {
          onHold: true,
          releaseHoldId: nurseryId(4),
          originContainerId: tray,
        },
      });
    }
    // The first try was stored but its reply never came back, and the form has been changed since.
    if (path.endsWith("/apha-report")) {
      return route.fulfill({ status: 409, json: { problem: "IdInUse" } });
    }
    return route.fulfill({ json: [] });
  });
  await page.goto("/");
  await page.getByLabel("Scan a label").fill("C000001");
  await button(page, "Open this label").click();
  await page.getByRole("button", { name: /^More actions/ }).click();
  await button(page, "Plant health check").click();
  await button(page, "Record that APHA was contacted").click();
  await page.getByLabel("Who contacted APHA").fill("Sam Fielding");
  await button(page, "Save APHA report").click();
  await expect(
    page.getByText("This report was already saved, without your last changes."),
  ).toBeVisible();
  await expect(
    page.getByText("The hold on this tray has changed."),
  ).toHaveCount(0);
});

const site: PretendPlace = {
  id: nurseryId(10),
  name: "Main nursery",
  kind: "Site",
};
const bench: PretendPlace = {
  id: nurseryId(11),
  name: "Bench 1",
  parentId: site.id,
};

test("someone who leaves a health check while it saves is told how it went where they are", async ({
  page,
}) => {
  await pretendNursery(page, {
    places: [site, bench],
    trays: [
      {
        id: nurseryId(20),
        labelCode: "C000101",
        commonName: "Lavender",
        placeId: bench.id,
      },
    ],
  });
  let letItSave = () => {};
  const saved = new Promise<void>((resolve) => (letItSave = resolve));
  await page.route("**/api/containers/*/plant-health", async (route) => {
    if (route.request().method() === "POST") await saved;
    await route.fallback();
  });
  await page.goto("/");
  await button(page, "+ New").click();
  await page.getByRole("menuitem", { name: "Plant health check" }).click();
  await page.getByLabel(/Bench 1/).check();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await page.getByLabel("I've looked at the plants in these places.").check();
  await page.getByRole("button", { name: /^Save the check for/ }).click();
  await button(page, "Production").click();
  const heading = page.getByRole("heading", { name: "Production", level: 1 });
  await expect(heading).toBeVisible();

  letItSave();
  await expect(
    page.getByText(/^The plant health check is saved/),
  ).toBeVisible();
  await expect(heading).toBeVisible();
});

test("seed packets show their whole name and amount, and nothing shows under the form's buttons", async ({
  page,
}) => {
  await pretendNursery(page, { places: [site, bench] });
  await page.route("**/api/plants", (route) =>
    route.fulfill({
      json: [
        {
          id: nurseryId(200),
          commonName: "Coneflower",
          variety: "Magnus Superior",
          botanicalName: "Echinacea purpurea",
          kind: "Perennial",
          photoIds: [],
        },
      ],
    }),
  );
  await page.route("**/api/seed-stock*", (route) =>
    route.fulfill({
      json: [1, 2, 3, 4, 5].map((n) => ({
        id: nurseryId(100 + n),
        plantId: nurseryId(200),
        plantName: `Coneflower 'Magnus Superior Double Rose Number ${n}'`,
        botanicalName: "Echinacea purpurea",
        description: `Coneflower 'Magnus Superior Double Rose Number ${n}'`,
        supplierId: null,
        supplierName: "Example Seeds and Young Plants Ltd",
        locationId: bench.id,
        locationName: "Bench 1",
        locationPath: "Greenhouse 2, Bench 1",
        sourceReference: `EX-${n}`,
        sowBy: "2027-09-30",
        originCountry: "GB",
        unit: "Packets",
        initialAmount: 2,
        remainingAmount: 2,
        remainingUncertain: false,
        seedsPerPacket: 60,
        photoIds: [],
        status: "Held",
        isClosed: false,
        passportRequirement: "None",
      })),
    }),
  );
  await page.goto("/");
  await button(page, "+ New").click();
  await page.getByRole("menuitem", { name: /^Batch/ }).click();
  await page.getByRole("button", { name: /Sow from Seed store/ }).click();
  const rows = page.locator(".origin-row");
  await expect(rows).toHaveCount(5);
  expect(
    await rows.evaluateAll((all) =>
      all.map((row) => {
        const edge = row.getBoundingClientRect();
        return [...row.querySelectorAll("strong, .origin-row-meta")].every(
          (part) => {
            const box = part.getBoundingClientRect();
            return (
              box.top >= edge.top &&
              box.bottom <= edge.bottom &&
              box.right <= edge.right &&
              part.scrollWidth <= part.clientWidth + 1
            );
          },
        );
      }),
    ),
  ).toEqual([true, true, true, true, true]);

  // The next step slides in, and the bar reaches the bottom bar as soon as it has.
  await rows.first().click();
  await expect(page.getByRole("heading", { name: "How many?" })).toBeVisible();
  await expect(page.locator(".form-footer")).toHaveClass(/\bfloating\b/);
});
