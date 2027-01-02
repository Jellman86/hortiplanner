import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import { nurseryId, pretendNursery } from "./pretendNursery";

// Settings' printing pages against a pretend printer, for what a real one can't be made to do in a test: be paused,
// answer with its model, and print a darkness sweep. Set PRINTING_SHOTS to a folder to save a picture of each page.
const shots = process.env.PRINTING_SHOTS;

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

const sidebar = (page: Page, name: string) =>
  page.locator(".sidebar").getByRole("button", { name, exact: true });

const roll = (id: number, name: string, changes: object = {}) => ({
  id: nurseryId(id),
  name,
  form: "SelfAdhesive",
  widthMm: 51,
  heightMm: 34,
  mediaType: "Gap",
  gapMm: 3,
  printMethod: "ThermalTransfer",
  coreMm: 76,
  ribbonNote: "Resin ribbon, 60 mm wide" as string | null,
  unprintableLeftMm: 0,
  unprintableRightMm: 0,
  unprintableTopMm: 0,
  unprintableBottomMm: 0,
  darkness: 22 as number | null,
  speedIps: 4 as number | null,
  notes: null,
  ...changes,
});

const printer = (id: number, name: string, changes: object = {}) => ({
  id: nurseryId(id),
  name,
  address: `192.168.1.${id}`,
  port: 9100,
  language: "Zpl",
  dotsPerInch: 300,
  labels: [] as string[],
  loadedStockId: null as string | null,
  printMethod: "ThermalTransfer",
  mediaType: "Gap",
  gapMm: 3,
  darkness: 22 as number | null,
  speedIps: 4 as number | null,
  offsetXMm: 0,
  offsetYMm: 0,
  rotation: 0,
  maxWidthMm: 104,
  afterPrinting: null as string | null,
  ...changes,
});

const style = (widthMm: number, heightMm: number) => ({
  layout: "Standard",
  widthMm,
  heightMm,
  showLogo: true,
  showNurseryName: true,
  showBotanical: true,
  showPrice: false,
  showCare: true,
  stockId: null,
  unprintableLeftMm: 0,
  unprintableRightMm: 0,
  unprintableTopMm: 0,
  unprintableBottomMm: 0,
  fieldOrder: null,
});

// One pixel, standing in for a drawn label.
const picture = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

/** A nursery with two printers and two rolls, which remembers what is changed. */
async function pretendPrinters(page: Page, canAsk = false) {
  const tags = roll(41, "Bluepoint 98 × 25 mm stick-in tags", {
    form: "StickIn",
    widthMm: 98,
    heightMm: 25,
    unprintableRightMm: 25,
  });
  const pots = roll(42, "Bluepoint 51 × 34 mm pot stickers");
  const rolls = [tags, pots];
  const printers = [
    printer(20, "Potting shed Zebra", {
      loadedStockId: tags.id,
      labels: ["PlantLabel", "ContainerLabel"],
    }),
    printer(21, "Office TSC", {
      language: "Tspl",
      dotsPerInch: 203,
      darkness: 10,
      labels: ["PackagePassport"],
    }),
  ];
  const state = { printers, rolls, paused: true, headOpen: false };
  const sent: { method: string; path: string; body: unknown }[] = [];

  await pretendNursery(page);
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();
    const [, , what, id, part] = path.split("/");
    const body =
      method === "GET" || method === "DELETE" || !request.postData()
        ? null
        : request.postDataJSON();

    if (path.startsWith("/api/labels/preview/")) {
      await route.fulfill({ contentType: "image/png", body: picture });
      return;
    }
    if (path === "/api/assistant/status" && canAsk) {
      await route.fulfill({
        json: {
          canAsk: true,
          setUp: true,
          readsImages: true,
          savesConversations: true,
          spent: { thisMonth: 0, inAll: 0 },
        },
      });
      return;
    }
    if (path === "/api/settings/labels") {
      await route.fulfill({
        json: {
          PlantLabel: {
            ...style(98, 25),
            stockId: tags.id,
            unprintableRightMm: 25,
          },
          ContainerLabel: style(51, 34),
          BenchCard: style(100, 150),
          PlaceLabel: style(100, 150),
          PlantPassport: style(50, 25),
          PackagePassport: style(100, 150),
        },
      });
      return;
    }
    if (path === "/api/settings/nursery") {
      await route.fulfill({
        json: {
          name: "Meadowbrook Plants",
          hasLogo: false,
          paymentTermsDays: 30,
        },
      });
      return;
    }
    if (what !== "printers" && what !== "label-stocks") {
      await route.fallback();
      return;
    }
    if (method !== "GET") sent.push({ method, path, body });

    if (what === "label-stocks") {
      const row = state.rolls.find((item) => item.id === id);
      if (method === "POST") {
        const added = { ...roll(43 + state.rolls.length, ""), ...body };
        state.rolls.push(added);
        await route.fulfill({ status: 201, json: { id: added.id } });
      } else if (method === "PUT") {
        Object.assign(row!, body);
        await route.fulfill({ status: 204 });
      } else if (method === "DELETE") {
        state.rolls = state.rolls.filter((item) => item !== row);
        await route.fulfill({ status: 204 });
      } else {
        await route.fulfill({ json: state.rolls });
      }
      return;
    }

    const row = state.printers.find((item) => item.id === id);
    if (!row) {
      await route.fulfill({
        json: state.printers.map((item) => ({
          ...item,
          loadedStock:
            state.rolls.find((stock) => stock.id === item.loadedStockId) ??
            null,
        })),
      });
    } else if (part === "status") {
      await route.fulfill({
        json: {
          online: true,
          latencyMs: 12,
          resolvedAddress: row.address,
          twoWaySupported: true,
          identity: {
            model: "ZT230-300dpi",
            firmware: "V72.19.15Z",
            dotsPerInch: 300,
          },
          liveStatus: {
            paperOut: false,
            paused: state.paused,
            headOpen: state.headOpen,
            ribbonOut: false,
            bufferFull: false,
            headTooHot: false,
            headTooCold: false,
            thermalTransferMode: true,
            formatsInBuffer: 0,
            labelLengthDots: 295,
            jammed: false,
            printing: false,
            otherFault: false,
          },
        },
      });
    } else if (part === "action") {
      if (body.action === "Resume") state.paused = false;
      if (body.action === "Pause") state.paused = true;
      await route.fulfill({
        json: {
          action: body.action,
          levels: body.action === "DarknessSweep" ? [14, 18, 22, 26, 30] : null,
        },
      });
    } else if (part === "darkness") {
      row.darkness = body.darkness;
      row.speedIps = body.speedIps;
      const loaded = state.rolls.find((item) => item.id === row.loadedStockId);
      if (body.saveToRoll && loaded) loaded.darkness = body.darkness;
      await route.fulfill({ status: 204 });
    } else if (part === "loaded-stock") {
      row.loadedStockId = body.stockId;
      row.darkness =
        state.rolls.find((item) => item.id === body.stockId)?.darkness ?? null;
      await route.fulfill({ status: 204 });
    } else if (part === "labels") {
      row.labels = body.labels;
      await route.fulfill({ status: 204 });
    } else if (method === "PUT") {
      Object.assign(row, body);
      await route.fulfill({ status: 204 });
    } else {
      await route.fulfill({ status: 202 });
    }
  });
  return { state, sent };
}

async function openPrinting(
  page: Page,
  name: "Printers" | "Label rolls" | "Labels",
) {
  await page.goto("/");
  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Settings", exact: true })
    .click();
  await page
    .getByRole("navigation", { name: "Settings" })
    .getByRole("button", { name, exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

/** Nothing sticks out sideways at any of these widths. Each is pictured too, when asked. */
async function expectFits(page: Page, name: string) {
  for (const [width, theme] of [
    [320, "light"],
    [390, "light"],
    [768, "light"],
    [1280, "light"],
    [1440, "light"],
    [1440, "dark"],
  ] as const) {
    if (theme === "dark" && !shots) continue;
    await page.setViewportSize({ width, height: width < 900 ? 844 : 900 });
    await page.evaluate(
      (t) => (document.documentElement.dataset.theme = t),
      theme,
    );
    await page.waitForTimeout(200);
    if (shots) {
      mkdirSync(shots, { recursive: true });
      await page.screenshot({
        path: `${shots}/${name}-${width}${theme === "dark" ? "-dark" : ""}.png`,
        fullPage: true,
      });
    }
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
      `${name} at ${width}px`,
    ).toBeLessThanOrEqual(0);
  }
  await page.evaluate(() => delete document.documentElement.dataset.theme);
  await page.setViewportSize({ width: 1440, height: 900 });
}

test.use({ actionTimeout: 10_000 });

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
});

test("Settings folds the sidebar for the visit and keeps the usual choice", async ({
  page,
}) => {
  await pretendPrinters(page);
  await page.goto("/");
  await expect(button(page, "Collapse sidebar")).toBeVisible();

  await sidebar(page, "Settings").click();
  await expect(button(page, "Expand sidebar")).toBeVisible();
  await button(page, "Expand sidebar").click();
  await page
    .getByRole("navigation", { name: "Settings" })
    .getByRole("button", { name: "Features", exact: true })
    .click();
  // Opened for this visit, whichever of its pages is showing.
  await expect(button(page, "Collapse sidebar")).toBeVisible();

  await sidebar(page, "Record work").click();
  await expect(button(page, "Collapse sidebar")).toBeVisible();
  await sidebar(page, "Settings").click();
  await expect(button(page, "Expand sidebar")).toBeVisible();
  await page.reload();
  await sidebar(page, "Record work").click();
  await expect(button(page, "Collapse sidebar")).toBeVisible();
});

test("the owner ticks which printer prints each label", async ({ page }) => {
  const { sent } = await pretendPrinters(page);
  await openPrinting(page, "Printers");

  await expect(
    page.getByRole("heading", { name: "Which printer prints each label" }),
  ).toBeVisible();
  const table = page.getByRole("table");
  await expect(table.locator("tbody tr")).toHaveCount(6);
  await expect(
    table.getByRole("row").filter({ hasText: "Bench cards" }),
  ).toContainText("Opens as a PDF");

  await page.getByLabel("Print bench cards on Office TSC").check();
  await expect(
    table.getByRole("row").filter({ hasText: "Bench cards" }),
  ).not.toContainText("Opens as a PDF");
  await expect
    .poll(() => sent.at(-1)?.body)
    .toEqual({ labels: ["PackagePassport", "BenchCard"] });
  await expect(
    table.getByRole("row").filter({ hasText: "Bench cards" }),
  ).toContainText("Saved. These now print on Office TSC.");

  await expectFits(page, "printers");
  await expectAccessible(page, "Printers");

  // Editing takes the owner to the form, filled in for the printer they chose.
  await button(page, "Edit Potting shed Zebra").click();
  await expect(page.getByLabel("Printer name")).toHaveValue(
    "Potting shed Zebra",
  );
  await expect(
    page.getByRole("heading", { name: /Potting shed Zebra/ }).last(),
  ).toBeInViewport();
  // The presets are only offered for a new printer, and so is the advice about them.
  await expect(page.getByText("Choosing a preset above")).toHaveCount(0);
  await expectFits(page, "printers-edit");
  await button(page, "Edit Office TSC").click();
  await expect(page.getByLabel("Printer name")).toHaveValue("Office TSC");
});

test("a printer is checked, lined up, tuned and tested on its own page", async ({
  page,
}) => {
  const { state, sent } = await pretendPrinters(page);
  await openPrinting(page, "Printers");
  await button(page, "Adjust and test Potting shed Zebra").click();
  await expect(
    page.getByRole("heading", { name: "Adjust and test Potting shed Zebra" }),
  ).toBeVisible();
  const trail = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(trail).toContainText("Settings");
  await expect(trail).toContainText("Printers");
  await expect(trail).toContainText("Potting shed Zebra");
  // The printer is asked how it is as soon as the page opens, and again after each press.
  const now = page.getByRole("region", { name: "The printer now" });
  await expect(now).toContainText("It's paused.");
  await expect(now).toContainText("ZT230-300dpi");
  await expectFits(page, "adjust");
  await button(page, "Resume printing").click();
  await expect(now).toContainText("It's ready to print");
  await expect(button(page, "Resume printing")).toHaveCount(0);
  await button(page, "Pause printing").click();
  await expect(now).toContainText("It's paused.");
  await button(page, "Resume printing").click();
  await expect(button(page, "Pause printing")).toBeVisible();

  // It keeps itself up to date while someone is at the printer.
  state.headOpen = true;
  await expect(now).toContainText("Its print head is open.", {
    timeout: 12_000,
  });
  state.headOpen = false;
  await expect(now).toContainText("It's ready to print", { timeout: 12_000 });

  await button(page, "Calibrate sensors").click();
  await expect(page.locator(".adjust-grid")).toContainText(
    "The printer is feeding a few labels",
  );

  // These tags are 25 mm long, so the page offers to stop the printer pulling them back.
  await expect(
    page.getByText("These labels are only 25 mm long."),
  ).toBeVisible();
  await button(page, "Don't pull labels back").click();
  await expect(button(page, "Don't pull labels back")).toHaveCount(0);
  expect(sent.at(-1)!.body).toMatchObject({ afterPrinting: "DontPullBack" });

  await button(page, "Right 0.5 mm").click();
  await expect(
    page.getByText("Printing is moved 0.5 mm right.", { exact: true }),
  ).toBeVisible();
  expect(sent.at(-1)!.body).toMatchObject({ offsetXMm: 0.5, darkness: 22 });

  await button(page, "Print darkness sweep").click();
  // Choosing the same darkness it already has must still report the darkness, not the speed.
  await button(page, "Save 22").click();
  await expect(
    page.getByText(
      "The darkness is now 22, and it's kept for Bluepoint 98 × 25 mm stick-in tags.",
    ),
  ).toBeVisible();
  await button(page, "Save 26").click();
  await expect(
    page.getByText("The darkness is 26, on a scale of 0 to 30."),
  ).toBeVisible();
  expect(sent.at(-1)!.body).toEqual({
    darkness: 26,
    speedIps: 4,
    saveToRoll: true,
  });
  expect(state.rolls[0].darkness).toBe(26);

  await page.getByLabel("Save darkness and speed for this roll").uncheck();
  await button(page, "Lighter").click();
  await expect(
    page.getByText("The darkness is 24, on a scale of 0 to 30."),
  ).toBeVisible();
  expect(state.rolls[0].darkness).toBe(26);

  await expect(
    page.getByRole("combobox", { name: "Kind of label" }),
  ).toHaveValue("PlantLabel");
  await button(page, "Print sample").click();
  await expect(
    page.getByText("The sample is on its way to the printer."),
  ).toBeVisible();
  expect(sent.at(-1)!.body).toEqual({
    kind: "PlantLabel",
    alignmentGrid: false,
    useLoadedStock: true,
    copies: 1,
  });
  // The last label stays inside, so the way to bring it out is beside the result.
  const samples = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Print a sample" }) });
  await samples.getByRole("button", { name: "Feed one label" }).click();
  await expect(samples).toContainText("The printer is feeding one label.");
  expect(sent.at(-1)!.body).toEqual({ action: "FeedLabel" });

  await page
    .getByRole("combobox", { name: "Kind of label" })
    .selectOption("Alignment ruler");
  await page.getByLabel("How many").fill("10");
  await button(page, "Print sample").click();
  await expect(samples).toContainText("10 samples are on their way");
  expect(sent.at(-1)!.body).toMatchObject({
    kind: null,
    alignmentGrid: true,
    copies: 10,
  });

  await page.getByText("More printer controls").click();
  await expect(page.getByLabel("After printing")).toHaveValue("DontPullBack");
  await expect(button(page, "Restart the printer")).toBeVisible();
  // The printer's own command codes stay out of sight.
  expect(await page.locator("main").innerText()).not.toMatch(
    /~[A-Z]{2}|\^[A-Z]{2}|GAPDETECT|ZPL|TSPL/,
  );
  await expectFits(page, "adjust-used");
  await expectAccessible(page, "Adjust and test");

  await page.goBack();
  await expect(
    page.getByRole("heading", { level: 1, name: "Printers" }),
  ).toBeVisible();
  await page.goForward();
  await expect(
    page.getByRole("heading", { name: "Adjust and test Potting shed Zebra" }),
  ).toBeVisible();
  await trail.getByRole("link", { name: "Printers" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Printers" }),
  ).toBeVisible();
});

test("rolls are added from common sizes and say where they are loaded", async ({
  page,
}) => {
  const { sent } = await pretendPrinters(page);
  await openPrinting(page, "Label rolls");
  await expect(page.getByText("Loaded in Potting shed Zebra")).toBeVisible();
  await expectFits(page, "rolls");
  await expectAccessible(page, "Label rolls");

  await button(page, "Add a roll").click();
  // The two sizes already added aren't offered again.
  await expect(
    page.locator("main").getByRole("button", { name: /Bluepoint .* tags/ }),
  ).toHaveCount(2);
  await page
    .getByRole("button", { name: /50 × 25 mm polypropylene labels/ })
    .click();
  await expect(page.getByLabel("Roll name")).toHaveValue(
    "50 × 25 mm polypropylene labels",
  );
  await expectFits(page, "rolls-add");
  await expectAccessible(page, "Add a roll");
  await button(page, "Add the roll").click();
  const added = page
    .getByRole("listitem")
    .filter({ hasText: "50 × 25 mm polypropylene labels" });
  await expect(added.getByRole("status")).toBeVisible();
  expect(sent.at(-1)).toMatchObject({
    method: "POST",
    path: "/api/label-stocks",
  });
});

test("Labels shows one preview and keeps the margins folded", async ({
  page,
}) => {
  await pretendPrinters(page);
  await openPrinting(page, "Labels");
  const kinds = page.getByRole("group", { name: "Which label" });
  await expect(kinds.getByRole("button")).toHaveCount(6);
  await kinds.getByRole("button", { name: "Plant label", exact: true }).click();

  // The size belongs to the roll, so there is nothing to type.
  await expect(page.getByText("The size comes from the roll")).toBeVisible();
  await expect(page.getByLabel("Label size")).toHaveCount(0);
  await expect(page.getByText("Left blank: 25 mm on the right.")).toBeVisible();
  await expect(page.getByLabel("Right", { exact: true })).toBeHidden();
  await expect(page.locator(".canvas-panel img")).toHaveCount(0);
  await expectFits(page, "labels");
  await expectAccessible(page, "Labels");

  await kinds.getByRole("button", { name: "Tray label", exact: true }).click();
  await expect(page.getByLabel("Label size")).toBeVisible();
});

test("Settings fits beside a docked Ask Hortiplanner", async ({ page }) => {
  await pretendPrinters(page, true);
  await openPrinting(page, "Printers");
  await page.keyboard.press("Control+j");
  await expect(page.locator(".with-sidebar.ask-docked")).toBeVisible();
  for (const width of [1440, 1512]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of [
      "Printers",
      "Label rolls",
      "Labels",
      "adjust",
      "Features",
    ]) {
      if (name === "adjust") {
        await page
          .getByRole("navigation", { name: "Settings" })
          .getByRole("button", { name: "Printers", exact: true })
          .click();
        await button(page, "Adjust and test Potting shed Zebra").click();
        await expect(button(page, "Print sample")).toBeVisible();
      } else {
        await page
          .getByRole("navigation", { name: "Settings" })
          .getByRole("button", { name, exact: true })
          .click();
      }
      await page.waitForTimeout(200);
      if (shots) {
        await page.screenshot({
          path: `${shots}/docked-${name}-${width}.png`,
        });
      }
      const sticking = await page.evaluate(() => {
        const main = document.querySelector("main")!;
        return main.scrollWidth - main.clientWidth;
      });
      expect(sticking, `${name} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});
