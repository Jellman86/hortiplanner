import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "./fixtures";
import { nurseryId, pretendNursery, type PretendPlace } from "./pretendNursery";

// Takes pictures of + New and the plant health check for a design review: SCREENS=<folder> npx playwright test
// new-menu-screens. The pictures are for looking at, not for the repository.
const destination = process.env.SCREENS ?? "";
const normalPlaces = [
  { id: nurseryId(1), name: "Greenhouse 2", kind: "Greenhouse" },
  { id: nurseryId(2), name: "Bench 3", parentId: nurseryId(1) },
  { id: nurseryId(3), name: "Bay A", kind: "Polytunnel" },
];

for (const [device, size] of [
  ["desk", { width: 1440, height: 900 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`${device} in ${theme}`, async ({ page }) => {
      test.skip(
        !destination,
        "Only run when SCREENS names a folder for the screenshots.",
      );
      await mkdir(destination, { recursive: true });
      await page.setViewportSize(size);
      await page.addInitScript(
        (theme) => localStorage.setItem("hortiplanner.theme", theme),
        theme,
      );

      const shot = async (screen: string) => {
        await page.evaluate(() => document.fonts.ready.then(() => null));
        await page.waitForTimeout(800);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(size.width);
        const targets = page.locator(
          ".new-menu:popover-open .new-item, .home-launchers .new-item, .health-wizard button:not(.help-tip), .place-option",
        );
        for (const target of await targets.all()) {
          const bounds = await target.boundingBox();
          if (bounds) expect(bounds.height).toBeGreaterThanOrEqual(44);
        }
        await page.screenshot({
          path: resolve(destination, `${device}-${theme}-${screen}.png`),
        });
      };

      async function open(places: PretendPlace[], long = false) {
        await page.unrouteAll();
        await pretendNursery(page, {
          places,
          trays: places
            .filter((place) => place.id !== nurseryId(1))
            .map((place, index) => ({
              id: nurseryId(101 + index),
              labelCode: `C${String(index + 101).padStart(6, "0")}`,
              commonName:
                long && index === 0
                  ? "Japanese painted fern with silver fronds and burgundy stems"
                  : index % 2
                    ? "Basil"
                    : "Lettuce",
              variety:
                long && index === 0
                  ? "Athyrium niponicum var. pictum ‘Silver Falls’ propagated from the northern teaching collection"
                  : null,
              placeId: place.id,
            })),
        });
        await page.goto("/");
        await expect(
          page.getByRole("button", { name: "+ New", exact: true }),
        ).toBeVisible();
      }

      async function startCheck() {
        await page.getByRole("button", { name: "+ New", exact: true }).click();
        await page
          .getByRole("menuitem", { name: /^Plant health check/ })
          .click();
        await expect(
          page.getByRole("heading", { name: "Where are you checking?" }),
        ).toBeVisible();
      }

      const next = page.getByRole("button", { name: "Next", exact: true });
      await open(normalPlaces);
      const launcher = page.getByRole("region", {
        name: "Start something new",
      });
      await launcher
        .getByRole("heading", { name: "Start something new" })
        .evaluate((heading) =>
          window.scrollTo(0, heading.getBoundingClientRect().top - 90),
        );
      await shot("launchers");
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.getByRole("button", { name: "+ New", exact: true }).click();
      await shot("menu");
      await page.getByRole("menuitem", { name: /^Plant health check/ }).click();
      await page.getByRole("checkbox", { name: /^Greenhouse 2/ }).check();
      await page.getByRole("checkbox", { name: /^Bay A/ }).check();
      await shot("choose-places");
      await next.click();
      await expect(
        page.getByRole("heading", { name: "What did you find?" }),
      ).toBeVisible();
      await shot("findings");
      await page.getByRole("button", { name: "Change C000101" }).click();
      await page
        .getByRole("group", { name: "What you found on C000101" })
        .getByRole("button", {
          name: "I suspect a serious pest or disease that must be reported",
        })
        .click();
      await page
        .getByLabel("What did you see on C000101?")
        .fill("Leaf scorch.");
      await next.click();
      await expect(
        page.getByRole("heading", { name: "Check and save" }),
      ).toBeVisible();
      await shot("check-and-save");

      await page.getByRole("button", { name: "Cancel", exact: true }).click();
      if (device === "phone") {
        await page
          .getByRole("navigation", { name: "Phone" })
          .getByRole("button", { name: "More" })
          .click();
      }
      await page.getByRole("button", { name: "Places", exact: true }).click();
      await page.locator(".place-row", { hasText: "Bench 3" }).click();
      await expect(
        page.getByRole("button", { name: "Check plant health here" }),
      ).toBeVisible();
      await shot("place-shortcut");

      const longPlaces = Array.from({ length: 40 }, (_, index) => ({
        id: nurseryId(200 + index),
        name: `Propagation bench ${index + 1}${index === 0 ? " beside the north-facing greenhouse doors" : ""}`,
      }));
      await open(longPlaces, true);
      await startCheck();
      await page
        .getByRole("checkbox", { name: /^Propagation bench 1 beside/ })
        .check();
      await shot("choose-from-40-places");
      await next.click();
      await expect(page.getByText(/Japanese painted fern/)).toBeVisible();
      await shot("long-plant-name");

      await open([]);
      await startCheck();
      await expect(
        page.getByText(/^None of your places has any trays/),
      ).toBeVisible();
      await shot("empty");
    });
  }
}
