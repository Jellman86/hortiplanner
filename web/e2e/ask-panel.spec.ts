import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const answer = [
  "## Trays to check this week",
  "Start with the lavender that was sown three weeks ago. The other two trays can wait until you have checked the compost and the temperature on the bench.",
  "| Tray | Crop | What to check |\n" +
    "| --- | --- | --- |\n" +
    "| [C000012](tray:C000012) | Lavender | Check whether the compost has dried out. |\n" +
    "| C000013 | Salvia | Look for seedlings along the warmer edge. |\n" +
    "| C000014 | Foxglove | Count the seedlings before pricking them out. |",
  "### Before you water",
  "1. Check the moisture below the surface.\n2. Check that the vents are open.\n3. Record what you find on the tray.",
  "If the compost is still moist, check again tomorrow. Keep the tray on the propagation bench so the conditions stay consistent.",
].join("\n\n");

async function pretend(page: Page) {
  const asked: { page: string; about: unknown }[] = [];
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/assistant/ask") {
      asked.push(route.request().postDataJSON());
      await route.fulfill({
        json: {
          answer,
          sources: [
            { kind: "tray", key: "C000012", label: "C000012 Lavender" },
          ],
          cost: 0.0021,
          spentThisMonth: 0.42,
          spentInAll: 1.5,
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
        savesConversations: true,
        spent: { thisMonth: 0.42, inAll: 1.5 },
      },
      "/api/containers/by-label/C000012": {
        id: "c000012",
        labelCode: "C000012",
        kind: "Tray",
        locationName: "Propagation bench",
        status: "Active",
        contents: [],
        trays: [],
      },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
  return asked;
}

const askButton = (page: Page) =>
  page.locator(".topbar").getByRole("button", { name: "Ask Hortiplanner" });
const panelDialog = (page: Page) =>
  page.getByRole("dialog", { name: "Ask Hortiplanner" });
const suggestion = "What needs attention this week?";

test("opens from the top bar on a phone and keeps the page underneath", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const asked = await pretend(page);
  await page.goto("/");
  const scan = page.getByLabel("Scan a label");
  await scan.fill("C0000");
  await page.evaluate(() => scrollTo(0, 80));
  const scroll = await page.evaluate(() => scrollY);
  await askButton(page).click();
  const panel = panelDialog(page);
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())?.width).toBe(390);
  await panel.getByRole("button", { name: suggestion }).click();
  await expect(panel.getByRole("table")).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "C000012", exact: true }),
  ).toBeVisible();
  await expect(panel.getByText("Asked from Record work.")).toBeVisible();
  expect(asked[0].page).toBe("Record work");

  await panel.getByRole("button", { name: "Close Ask Hortiplanner" }).click();
  await expect(panel).toHaveCount(0);
  await expect(scan).toHaveValue("C0000");
  await expect(askButton(page)).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);

  await askButton(page).click();
  await expect(panel.getByRole("table")).toBeVisible();
  await expectAccessible(page, "Ask Hortiplanner panel with an answer");
});

test("docks beside the page on a desk and overlays on a tablet", async ({
  page,
}, info) => {
  test.skip(
    info.project.name === "iphone",
    "The desk layout is exercised in Chromium.",
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await pretend(page);
  await page.goto("/");
  await askButton(page).click();
  const dock = page.getByRole("complementary", { name: "Ask Hortiplanner" });
  await expect(dock).toBeVisible();
  async function fitsBesidePage() {
    const main = (await page.getByRole("main").boundingBox())!;
    expect((await dock.boundingBox())!.x).toBeGreaterThanOrEqual(
      main.x + main.width - 1,
    );
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  }
  await fitsBesidePage();
  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Production", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Production", exact: true }),
  ).toBeVisible();
  await fitsBesidePage();

  await page.setViewportSize({ width: 900, height: 800 });
  await expect(panelDialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panelDialog(page)).toHaveCount(0);
  await askButton(page).click();
  await expect(panelDialog(page)).toBeVisible();
  await page.mouse.click(20, 200);
  await expect(panelDialog(page)).toHaveCount(0);
});

test("the keyboard shortcut toggles the panel and returns focus to the scan box", async ({
  page,
}) => {
  await pretend(page);
  await page.goto("/");
  const scan = page.getByLabel("Scan a label");
  await scan.fill("C0000");
  await scan.press("ControlOrMeta+j");
  const panel = panelDialog(page);
  await expect(panel).toBeVisible();
  await expect(panel.locator(":focus")).toHaveCount(1);
  await page.keyboard.press("ControlOrMeta+j");
  await expect(panel).toHaveCount(0);
  await expect(scan).toBeFocused();
  await expect(scan).toHaveValue("C0000");
});

test("a tray code opens the tray and closes the phone panel", async ({
  page,
}) => {
  await pretend(page);
  await page.goto("/");
  await askButton(page).click();
  const panel = panelDialog(page);
  await panel.getByRole("button", { name: suggestion }).click();
  await panel.getByRole("button", { name: "C000012", exact: true }).click();
  await expect(panel).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "C000012" })).toBeVisible();
});

test("a panel left open comes back beside the page without taking the focus", async ({
  page,
}, info) => {
  test.skip(
    info.project.name === "iphone",
    "The desk layout is exercised in Chromium.",
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await pretend(page);
  await page.goto("/");
  await askButton(page).click();
  const dock = page.getByRole("complementary", { name: "Ask Hortiplanner" });
  await expect(dock.getByLabel("Your question")).toBeFocused();

  await page.reload();
  await expect(dock).toBeVisible();
  const scan = page.getByLabel("Scan a label");
  await expect(scan).toBeVisible();
  await expect(dock.locator(":focus")).toHaveCount(0);

  // Closed while typing on the page, the focus and the words stay put.
  await scan.fill("C0000");
  await page.keyboard.press("ControlOrMeta+j");
  await expect(dock).toHaveCount(0);
  await expect(scan).toBeFocused();
  await expect(scan).toHaveValue("C0000");
});

test.describe("while the panel is still loading", () => {
  // The app's service worker would hand the panel over at once.
  test.use({ serviceWorkers: "block" });

  test("a slow panel leaves a scan in the box it was meant for", async ({
    page,
  }, info) => {
    test.skip(
      info.project.name === "iphone",
      "The desk layout is exercised in Chromium.",
    );
    await page.setViewportSize({ width: 1280, height: 800 });
    await pretend(page);
    let arrive = () => {};
    const held = new Promise<void>((resolve) => (arrive = resolve));
    await page.route("**/assets/AskPanel-*.js", async (route) => {
      await held;
      await route.continue();
    });
    await page.goto("/");
    const scan = page.getByLabel("Scan a label");
    const question = page.getByLabel("Your question");
    await expect(scan).toBeFocused();

    // Asked for, but still on its way when the next tray comes along.
    await askButton(page).click();
    await scan.click();
    await page.keyboard.type("C00");
    await expect(question).toHaveCount(0);
    arrive();
    await expect(question).toBeVisible();
    await page.keyboard.type("0012");
    await expect(scan).toHaveValue("C000012");
    await expect(scan).toBeFocused();
  });
});

test("the panel says once that conversations are kept, and where to read more", async ({
  page,
}) => {
  await pretend(page);
  await page.goto("/");
  await askButton(page).click();
  const panel = panelDialog(page);
  await expect(
    panel.getByText("Hortiplanner now keeps your conversations"),
  ).toBeVisible();
  await panel.getByRole("button", { name: "I understand" }).click();
  await panel.getByRole("button", { name: "Close Ask Hortiplanner" }).click();
  await askButton(page).click();
  await expect(panel.getByLabel("Your question")).toBeVisible();
  await expect(
    panel.getByText("Hortiplanner now keeps your conversations"),
  ).toHaveCount(0);
});

test("keyboard focus returns to asking from history or a saved conversation", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await pretend(page);
  const saved = {
    id: "saved",
    title: "Checking lavender",
    updatedAt: "2026-03-03T10:00:00Z",
  };
  await page.route("**/api/assistant/conversations", (route) =>
    route.fulfill({ json: [saved] }),
  );
  await page.route("**/api/assistant/conversations/saved", (route) =>
    route.fulfill({ json: { ...saved, messages: [] } }),
  );
  await page.goto("/");
  // On fine-pointer devices Record work puts the cursor here once loaded; phones skip autofocus so the keyboard stays closed.
  if (info.project.name === "iphone") {
    await expect(askButton(page)).toBeVisible();
  } else {
    await expect(page.getByLabel("Scan a label")).toBeFocused();
  }
  await askButton(page).press("Enter");
  const panel = panelDialog(page);
  const history = panel.getByRole("button", { name: "Your conversations" });
  const target =
    info.project.name === "iphone"
      ? panel.getByRole("heading", { name: "Ask Hortiplanner" })
      : panel.getByRole("textbox", { name: "Your question" });

  await history.press("Enter");
  await panel.getByRole("button", { name: "Back to asking" }).press("Enter");
  await expect(target).toBeFocused();

  await history.press("Enter");
  await panel.getByRole("button", { name: /Checking lavender/ }).press("Enter");
  await expect(target).toBeFocused();
});

test("what the next question is about follows the page beside it", async ({
  page,
}, info) => {
  test.skip(
    info.project.name === "iphone",
    "The desk layout is exercised in Chromium.",
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  const asked = await pretend(page);
  await page.goto("/");
  await askButton(page).click();
  const dock = page.getByRole("complementary", { name: "Ask Hortiplanner" });
  const about = dock.getByText("About tray C000012", { exact: true });
  const sidebar = page.locator(".sidebar");
  await expect(about).toHaveCount(0);

  await page.getByLabel("Scan a label").fill("C000012");
  await page.getByRole("button", { name: "Open this label" }).click();
  await expect(about).toBeVisible();

  // Moving off the tray takes it off the next question, without an error.
  await sidebar
    .getByRole("button", { name: "Record work", exact: true })
    .click();
  await expect(page.getByLabel("Scan a label")).toBeVisible();
  await expect(about).toHaveCount(0);
  await dock.getByRole("button", { name: suggestion }).click();
  await expect.poll(() => asked.length).toBe(1);
  expect(asked[0]).toMatchObject({ page: "Record work", about: null });
});
