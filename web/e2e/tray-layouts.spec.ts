import { expect, test } from "./fixtures";

const trayId = "0193a6f0-0000-7000-8000-0000000000c1";
const batchId = "0193a6f0-0000-7000-8000-0000000000b1";

const tray = (extra: Record<string, unknown> = {}) => ({
  id: trayId,
  labelCode: "C000001",
  kind: "Tray",
  contents: [
    {
      batchId,
      traceabilityCode: "B000001",
      plantId: "0193a6f0-0000-7000-8000-0000000000a1",
      commonName: "Cosmos",
      variety: "Purity",
      quantity: 200,
      source: "SeedLot",
      notCounted: false,
      rough: false,
    },
  ],
  locationId: null,
  locationName: "Greenhouse 1",
  potSizeId: null,
  potSizeName: null,
  stage: "Germinated",
  stageSince: "2026-11-20T09:00:00Z",
  startedAt: "2026-11-10T09:00:00Z",
  ...extra,
});

// Seedlings pricked out into module trays keep how many trays and how many cells, and the tray says so.
test("pricking out into module trays records the trays and their cells", async ({
  page,
}) => {
  let sent: Record<string, unknown> | null = null;
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === `/api/containers/${trayId}/transfer`) {
      sent = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 201,
        json: {
          eventId: sent.eventId,
          containerId: "0193a6f0-0000-7000-8000-0000000000c2",
          labelCode: "C000002",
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
      "/api/containers/by-label/C000001": tray(),
      "/api/containers/by-label/C000002": tray({
        id: "0193a6f0-0000-7000-8000-0000000000c2",
        labelCode: "C000002",
        trays: 1.5,
        cellsPerTray: 104,
        cellsUsed: 150,
      }),
      "/api/pot-sizes": [],
    };
    await route.fulfill({
      json: Object.hasOwn(data, url.pathname) ? data[url.pathname] : [],
    });
  });

  await page.goto("/");
  await page.getByLabel("Scan a label").fill("C000001");
  await page.getByLabel("Scan a label").press("Enter");
  await expect(page.getByRole("heading", { name: "C000001" })).toBeVisible();
  await expect(page.getByTestId("tray-layout")).toHaveCount(0);

  await page.getByRole("button", { name: "Prick out", exact: true }).click();
  await page.getByRole("button", { name: "Type a number instead" }).click();
  await page.getByRole("spinbutton", { name: "How many" }).fill("150");
  await page.getByRole("spinbutton", { name: "How many" }).blur();

  // Until a cell size is chosen, module trays can't be recorded.
  await page.getByRole("button", { name: "Module trays", exact: true }).click();
  await expect(page.getByRole("button", { name: "Done" })).toBeDisabled();
  await page.getByRole("button", { name: "Another size" }).click();
  const cells = page.getByRole("textbox", { name: "Cells in each tray" });
  await cells.fill("2.5");
  await expect(cells).toHaveValue("2.5");
  await expect(
    page.getByText("Enter a whole number from 2 to 1,000."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Done" })).toBeDisabled();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("hortiplanner.cellsPerTray"),
    ),
  ).toBeNull();
  const destination = page.getByLabel("Going into");
  await destination.selectOption("BenchLot");
  await destination.selectOption("Tray");
  await expect(cells).toHaveValue("2.5");
  await expect(page.getByRole("button", { name: "Done" })).toBeDisabled();
  await cells.fill("103");
  await page.getByRole("button", { name: "Another size" }).click();
  await expect(cells).toHaveValue("103");
  await expect(page.getByRole("button", { name: "Done" })).toBeEnabled();

  await page
    .getByRole("group", { name: "Cells in each tray" })
    .getByRole("button", { name: "104", exact: true })
    .click();

  // 150 plants in trays of 104 cells fill one and a half, and the picker says how many cells that uses.
  await expect(page.getByTestId("trays")).toHaveText("1½");
  await expect(
    page.getByText("150 cells used out of 156 in 1½ trays."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Half a tray fewer" }).click();
  await expect(
    page.getByText(
      "150 plants need more cells than the 104 in 1 tray. Add trays, or check the count.",
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Half a tray more" }).click();
  await page.getByRole("button", { name: "Half a tray more" }).click();
  await destination.selectOption("BenchLot");
  await destination.selectOption("Tray");
  await expect(page.getByTestId("trays")).toHaveText("2");
  await page.getByRole("button", { name: "Half a tray fewer" }).click();
  await page.getByRole("button", { name: "Done" }).click();

  await expect.poll(() => sent).not.toBeNull();
  expect(sent).toMatchObject({
    type: "PrickedOut",
    quantity: 150,
    containerKind: "Tray",
    trays: 1.5,
    cellsPerTray: 104,
  });

  await page.getByLabel("Scan a label").fill("C000002");
  await page.getByLabel("Scan a label").press("Enter");
  await expect(page.getByTestId("tray-layout")).toHaveText(
    "150 cells used in 1½ module trays of 104.",
  );
});
