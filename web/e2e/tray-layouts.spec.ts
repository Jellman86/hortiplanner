import { expectAccessible } from "./accessibility";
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
  await expect(page.getByLabel("New pot size")).toHaveCount(0);
  await page.getByRole("button", { name: "Type a number instead" }).click();
  await page.getByRole("spinbutton", { name: "How many" }).fill("150");
  await page.getByRole("spinbutton", { name: "How many" }).blur();

  // Until a cell size is chosen, module trays can't be recorded.
  await page.getByRole("button", { name: "Module trays", exact: true }).click();
  const done = page.getByRole("button", { name: "Done" });
  await done.click();
  await expect(
    page.getByRole("group", { name: "Cells in each tray" }),
  ).toBeFocused();
  expect(sent).toBeNull();
  await page.getByRole("button", { name: "Another size" }).click();
  const cells = page.getByRole("textbox", { name: "Cells in each tray" });
  await cells.fill("2.5");
  await expect(cells).toHaveValue("2.5");
  await expect(
    page.getByText("Enter a whole number from 2 to 1,000."),
  ).toBeVisible();
  await done.click();
  await expect(cells).toBeFocused();
  expect(sent).toBeNull();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("hortiplanner.cellsPerTray"),
    ),
  ).toBeNull();
  const destination = page.getByLabel("Going into");
  await destination.selectOption("BenchLot");
  await destination.selectOption("Tray");
  await expect(cells).toHaveValue("2.5");
  await done.click();
  await expect(cells).toBeFocused();
  expect(sent).toBeNull();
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
      "150 plants won't fit in 1 tray of 104 cells. Add trays, or check the count.",
    ),
  ).toBeVisible();
  await done.click();
  await expect(
    page.getByRole("group", { name: "Adjust the number of trays" }),
  ).toBeFocused();
  expect(sent).toBeNull();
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

// The same seedlings often fill a big module tray and part of a small one: one go, with a label for each size.
test("pricking out into two sizes of module tray makes a label for each", async ({
  page,
}) => {
  const sent: Record<string, unknown>[] = [];
  const undone: string[] = [];
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === `/api/containers/${trayId}/transfer`) {
      const body = route.request().postDataJSON() as {
        eventId: string;
        otherSizes: { eventId: string }[];
      };
      sent.push(body);
      await route.fulfill({
        status: 201,
        json: {
          eventId: body.eventId,
          containerId: "0193a6f0-0000-7000-8000-0000000000c2",
          labelCode: "C000002",
          otherSizes: body.otherSizes.map((size) => ({
            eventId: size.eventId,
            containerId: "0193a6f0-0000-7000-8000-0000000000c3",
            labelCode: "C000003",
          })),
        },
      });
      return;
    }
    if (url.pathname.endsWith("/correct")) {
      undone.push(url.pathname.split("/")[3] ?? "");
      await new Promise((resolve) => setTimeout(resolve, 400));
      await route.fulfill({ status: 201, json: { eventId: "undo" } });
      return;
    }
    const counted = tray();
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/containers/by-label/C000001": {
        ...counted,
        contents: [{ ...counted.contents[0], quantity: 128 }],
      },
      "/api/pot-sizes": [],
    };
    await route.fulfill({
      json: Object.hasOwn(data, url.pathname) ? data[url.pathname] : [],
    });
  });

  await page.goto("/");
  await page.getByLabel("Scan a label").fill("C000001");
  await page.getByLabel("Scan a label").press("Enter");
  await page.getByRole("button", { name: "Prick out", exact: true }).click();
  const cells = page.getByRole("group", { name: "Cells in each tray" });
  const done = page.getByRole("button", { name: "Done" });
  const another = page.getByRole("button", { name: "Add another tray size" });
  await page.getByRole("button", { name: "Module trays", exact: true }).click();
  await another.click();
  await expect(cells).toBeFocused();
  await cells.getByRole("button", { name: "104", exact: true }).click();

  // All 128 were going into trays of 104: the full tray keeps its 104 and the other 24 start the next size.
  await another.click();
  const sizes = page.getByRole("group", { name: "Tray sizes" });
  await expect(sizes.getByText("104 plants")).toBeVisible();
  await expect(sizes.getByText("1 module tray of 104")).toBeVisible();
  const second = sizes.getByRole("region", { name: "Tray size 2" });
  await expect(second.getByRole("heading")).toBeFocused();
  await expect(second.getByTestId("quantity")).toHaveText("24");
  await done.click();
  await expect(cells).toBeFocused();
  expect(sent).toHaveLength(0);
  await expect(
    page.getByText("Choose how many cells each tray has."),
  ).toBeVisible();

  // Taking the new size out again gives its plants back, so none are left behind unnoticed.
  await page.getByRole("button", { name: "Remove tray size 2" }).click();
  await expect(sizes).toContainText("128 cells used in 1½ module trays of 104");
  await expect(another).toBeFocused();
  await another.click();
  await cells.getByRole("button", { name: "30", exact: true }).click();
  await expect(second.getByText("24 cells used out of 30")).toBeVisible();
  await expect(
    page.getByText("You'll get 2 new labels, one for each tray size."),
  ).toBeVisible();
  await expectAccessible(page, "Pricking out into two sizes of tray");

  // More than the tray holds is said, and can't be recorded.
  await second.getByRole("button", { name: "+10", exact: true }).click();
  await expect(
    page
      .getByText(
        "That's 10 more than the 128 here. Take some plants off one of the tray sizes.",
      )
      .first(),
  ).toBeVisible();
  await done.click();
  await expect(
    second.getByRole("group", { name: "How many plants go into these?" }),
  ).toBeFocused();
  expect(sent).toHaveLength(0);
  await second.getByRole("button", { name: "The rest (24)" }).click();

  // Either size can be opened again, and the one left behind keeps its answers.
  await page.getByRole("button", { name: "Change tray size 1" }).click();
  await expect(sizes.getByText("24 plants")).toBeVisible();
  await expect(sizes.getByText("1 module tray of 30")).toBeVisible();
  await done.click();

  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({
    type: "PrickedOut",
    quantity: 104,
    containerKind: "Tray",
    trays: 1,
    cellsPerTray: 104,
    otherSizes: [{ quantity: 24, trays: 1, cellsPerTray: 30 }],
  });
  const said = page.getByRole("status");
  await expect(said).toContainText(
    "Pricked out 128 Cosmos 'Purity' into 2 tray sizes.",
  );
  await expect(said).toContainText("104 plants in 1 module tray of 104");
  await expect(said).toContainText("24 plants in 1 module tray of 30");
  await expect(page.getByRole("status")).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("Print label C000002")).toBeVisible();
  await expect(page.getByText("Print label C000003")).toBeVisible();

  // One Undo brings back both, even if another label is scanned before it has finished.
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await page.getByLabel("Scan a label").fill("C000001");
  await page.getByLabel("Scan a label").press("Enter");
  await expect.poll(() => undone.length).toBe(2);
  expect(undone).toEqual([
    (sent[0] as { otherSizes: { eventId: string }[] }).otherSizes[0]?.eventId,
    (sent[0] as { eventId: string }).eventId,
  ]);
});
