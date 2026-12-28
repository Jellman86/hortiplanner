import { type APIRequestContext, type Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const OWNER_PASSWORD = "correct horse battery";
const STAFF_PASSWORD = "api-review-password-123";
const RILEY_NAME = "Riley Brook";
const MORGAN_NAME = "Morgan Shaw";
const PLANT_NAME = "Thyme";
const PLANT_VARIETY = "Silver Posie";

interface SeededEnv {
  rileyId: string;
  morganId: string;
  plantId: string;
  benchId: string;
  trayId: string;
  trayLabel: string;
}

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

/** A phone's one way back: the link at the top of the page to where the person came from. */
const stepBack = (page: Page) =>
  page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("button", { name: /^Back to / })
    .click();

async function signInApi(
  request: APIRequestContext,
  userId: string,
  password: string,
) {
  const res = await request.post("/api/account/sign-in/password", {
    data: { userId, password },
  });
  expect(res.ok(), `Sign-in failed with ${res.status()}`).toBe(true);
}

async function ensureSeeded(request: APIRequestContext): Promise<SeededEnv> {
  const statusRes = await request.get("/api/setup/status");
  expect(statusRes.ok()).toBe(true);
  const { needsSetup } = (await statusRes.json()) as { needsSetup: boolean };

  if (needsSetup) {
    const setupRes = await request.post("/api/setup/complete-with-password", {
      data: {
        token: "e2e-setup-code",
        name: "Sam Fielding",
        password: OWNER_PASSWORD,
      },
    });
    expect(setupRes.ok(), `Setup failed: ${setupRes.status()}`).toBe(true);
  } else {
    const loginRes = await request.post("/api/account/sign-in/password", {
      data: { name: "Sam Fielding", password: OWNER_PASSWORD },
    });
    expect(loginRes.ok(), `Owner sign-in failed: ${loginRes.status()}`).toBe(
      true,
    );
  }

  // Ensure both dedicated staff accounts exist with known passwords.
  const ensureStaff = async (name: string): Promise<string> => {
    const peopleRes = await request.get("/api/account/people");
    const people = (await peopleRes.json()) as { id: string; name: string }[];
    const existing = people.find((p) => p.name === name);
    if (existing) {
      await request.post(`/api/staff/${existing.id}/password`, {
        data: { password: STAFF_PASSWORD },
      });
      return existing.id;
    }
    const created = await request.post("/api/staff", {
      data: {
        name,
        pin: null,
        password: STAFF_PASSWORD,
        nameOnly: false,
      },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    return id;
  };

  const rileyId = await ensureStaff(RILEY_NAME);
  const morganId = await ensureStaff(MORGAN_NAME);

  // Ensure an invented greenhouse + bench exists.
  const locationsRes = await request.get("/api/locations");
  const locations = (await locationsRes.json()) as {
    id: string;
    name: string;
    kind: string;
  }[];
  let benchId = locations.find(
    (l) => l.name === "Api Bench 1" && l.kind === "Bench",
  )?.id;
  if (!benchId) {
    let siteId = locations.find(
      (l) => l.name === "Api Site" && l.kind === "Site",
    )?.id;
    if (!siteId) {
      const siteRes = await request.post("/api/locations", {
        data: { name: "Api Site", kind: "Site", parentId: null },
      });
      expect(siteRes.ok(), `Site failed: ${siteRes.status()}`).toBe(true);
      siteId = ((await siteRes.json()) as { id: string }).id;
    }
    let houseId = locations.find(
      (l) => l.name === "Api Glasshouse" && l.kind === "Greenhouse",
    )?.id;
    if (!houseId) {
      const houseRes = await request.post("/api/locations", {
        data: { name: "Api Glasshouse", kind: "Greenhouse", parentId: siteId },
      });
      expect(houseRes.ok(), `House failed: ${houseRes.status()}`).toBe(true);
      houseId = ((await houseRes.json()) as { id: string }).id;
    }
    const benchRes = await request.post("/api/locations", {
      data: { name: "Api Bench 1", kind: "Bench", parentId: houseId },
    });
    expect(benchRes.ok(), `Bench failed: ${benchRes.status()}`).toBe(true);
    benchId = ((await benchRes.json()) as { id: string }).id;
  }

  // Ensure an invented plant exists.
  const plantsRes = await request.get("/api/plants");
  const plants = (await plantsRes.json()) as {
    id: string;
    commonName: string;
    variety: string | null;
  }[];
  let plantId = plants.find(
    (p) => p.commonName === PLANT_NAME && p.variety === PLANT_VARIETY,
  )?.id;
  if (!plantId) {
    const plantRes = await request.post("/api/plants", {
      data: {
        commonName: PLANT_NAME,
        variety: PLANT_VARIETY,
        botanicalName: "Thymus vulgaris",
        category: "Herb",
        position: null,
        watering: null,
        hardiness: null,
        xylellaHost: false,
        protectedVariety: false,
        prices: [],
      },
    });
    expect(plantRes.ok()).toBe(true);
    plantId = ((await plantRes.json()) as { id: string }).id;
  }

  // Sign in as Riley and start a fresh tray of 20 Thyme so Riley has both a tray and a repeatable sowing.
  await signInApi(request, rileyId, STAFF_PASSWORD);
  const startRes = await request.post("/api/batches", {
    data: {
      eventId: crypto.randomUUID(),
      occurredAt: new Date().toISOString(),
      plantId,
      quantity: 20,
      source: "SeedLot",
      sourceReference: null,
      supplierId: null,
      parentBatchId: null,
      motherPlant: null,
      motherPlantId: null,
      originCountry: "GB",
      containerKind: "Tray",
      locationId: benchId,
      potSizeId: null,
      purchaseLineId: null,
      costNothing: false,
      leaveSeedStockUnmeasured: false,
    },
  });
  expect(startRes.status()).toBe(201);
  const started = (await startRes.json()) as { labelCode: string };
  const trayRes = await request.get(
    `/api/containers/by-label/${encodeURIComponent(started.labelCode)}`,
  );
  expect(trayRes.ok()).toBe(true);
  const tray = (await trayRes.json()) as { id: string; labelCode: string };

  return {
    rileyId,
    morganId,
    plantId,
    benchId,
    trayId: tray.id,
    trayLabel: tray.labelCode,
  };
}

async function signInBrowserAs(page: Page, userId: string) {
  await page.goto("/");
  await page.evaluate(
    async ({ id, password }) => {
      const res = await fetch("/api/account/sign-in/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: id, password }),
      });
      if (!res.ok) throw new Error(`Browser sign-in failed: ${res.status}`);
    },
    { id: userId, password: STAFF_PASSWORD },
  );
  await page.goto("/");
}

async function openTray(page: Page, label: string) {
  await page.getByLabel("Scan a label").fill(label);
  await button(page, "Open this label").click();
  await expect(page.getByRole("heading", { name: label })).toBeVisible();
}

async function openTrayAction(page: Page, name: string) {
  await expect(page.locator(".tray-actions")).toBeVisible();
  const action = button(page, name);
  if (!(await action.isVisible())) {
    const more = page.getByRole("button", { name: /^More actions/ });
    if (await more.isVisible()) {
      await more.click();
    }
  }
  await action.click();
}

async function getTrayQuantity(
  request: APIRequestContext,
  label: string,
): Promise<number> {
  const res = await request.get(
    `/api/containers/by-label/${encodeURIComponent(label)}`,
  );
  expect(res.ok()).toBe(true);
  const body = (await res.json()) as {
    contents: { quantity: number | string }[];
  };
  return Number(body.contents[0].quantity);
}

test.describe("reliable saving against the real API", () => {
  test("item 2: 401 on save followed by 502 on /api/account/me keeps the queue active and stores new work under the person", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();

    try {
      await signInBrowserAs(page, env.rileyId);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      await page.waitForFunction(
        (label) =>
          (localStorage.getItem("hortiplanner.containers") ?? "").includes(
            label,
          ),
        env.trayLabel,
      );

      let mode: "401-then-502" | "502-only" | "normal" = "401-then-502";
      let firstLoss401 = true;
      let me502Count = 0;
      let post502Count = 0;

      await page.route("**/api/**", async (route) => {
        const url = new URL(route.request().url());
        if (mode === "401-then-502") {
          if (
            route.request().method() === "POST" &&
            url.pathname.endsWith("/losses") &&
            firstLoss401
          ) {
            firstLoss401 = false;
            await route.fulfill({ status: 401, body: "" });
            return;
          }
          if (url.pathname === "/api/account/me") {
            me502Count += 1;
            await route.fulfill({ status: 502, body: "Bad gateway" });
            return;
          }
        }
        if (
          (mode === "401-then-502" || mode === "502-only") &&
          (route.request().method() === "POST" ||
            url.pathname === "/api/account/me")
        ) {
          if (route.request().method() === "POST") {
            post502Count += 1;
          }
          await route.fulfill({ status: 502, body: "Bad gateway" });
          return;
        }
        await route.continue();
      });

      // 1. First loss gets 401 -> sessionEnded fires -> /api/account/me gets 502 -> stays on Home via rememberedMe().
      await openTray(page, env.trayLabel);
      await openTrayAction(page, "Lost");
      await button(page, "Pest").click();
      await expect.poll(() => me502Count).toBeGreaterThanOrEqual(1);
      // App stayed on the tray/Home (did not kick out to Sign in because /api/account/me returned 502).
      await stepBack(page);
      await stepBack(page);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();

      // 2. Server is still returning 502: record a SECOND loss. It MUST be stored on device under Riley, never lost.
      mode = "502-only";
      await openTray(page, env.trayLabel);
      await openTrayAction(page, "Lost");
      await button(page, "Frost").click();
      await expect(page.getByTestId("waiting")).toContainText(
        "2 things are waiting",
      );

      // Verify both items are persisted under Riley's queue in localStorage.
      const queuedCount = await page.evaluate((id) => {
        const raw = localStorage.getItem(`hortiplanner.queue.${id}`);
        if (!raw) return 0;
        const parsed = JSON.parse(raw) as { waiting?: unknown[] };
        return parsed.waiting?.length ?? 0;
      }, env.rileyId);
      expect(queuedCount).toBe(2);

      // Item 5: Opening the tray while work is waiting warns that the number may not include waiting work yet.
      await openTray(page, env.trayLabel);
      await expect(page.getByTestId("tray-waiting-notice")).toContainText(
        "2 things recorded for this tray are still waiting to send, so the number here may not include them yet.",
      );
      const postsBeforeBack = post502Count;
      await stepBack(page);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();

      // 3. Wait for Home's automatic return-to-home retry to settle under 502, then restore server and Send now.
      await expect.poll(() => post502Count).toBeGreaterThan(postsBeforeBack);
      await expect(button(page, "Send now")).toBeEnabled();
      mode = "normal";
      await button(page, "Send now").click();
      await expect(page.getByTestId("waiting")).toHaveCount(0);

      await openTray(page, env.trayLabel);
      await expect(page.getByTestId("tray-waiting-notice")).toHaveCount(0);
      await expect(page.locator(".tray-quantity")).toHaveText("18");

      await signInApi(request, env.rileyId, STAFF_PASSWORD);
      expect(await getTrayQuantity(request, env.trayLabel)).toBe(18);
    } finally {
      await context.close();
    }
  });

  test("item 3: Home Do it again and New batch keep the same eventId across 500 after commit, leaving screen and reload", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    // Start two fresh sowings with distinct quantities so Part A1 and Part A2 always target their exact original card.
    await signInApi(request, env.rileyId, STAFF_PASSWORD);
    const seedUniqueSowing = async (quantity: number) => {
      const res = await request.post("/api/batches", {
        data: {
          eventId: crypto.randomUUID(),
          occurredAt: new Date().toISOString(),
          plantId: env.plantId,
          quantity,
          source: "SeedLot",
          sourceReference: null,
          supplierId: null,
          parentBatchId: null,
          motherPlant: null,
          motherPlantId: null,
          originCountry: "GB",
          containerKind: "Tray",
          locationId: env.benchId,
          potSizeId: null,
          purchaseLineId: null,
          costNothing: false,
          leaveSeedStockUnmeasured: false,
        },
      });
      expect(res.status()).toBe(201);
    };
    const qtyA0 = 22;
    const qtyA1 = 23;
    const qtyA2 = 24;
    await seedUniqueSowing(qtyA0);
    await seedUniqueSowing(qtyA1);
    await seedUniqueSowing(qtyA2);

    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();

    const countThymeBatches = async () => {
      await signInApi(request, env.rileyId, STAFF_PASSWORD);
      const res = await request.get("/api/production");
      expect(res.ok()).toBe(true);
      const rows = (await res.json()) as {
        batchId: string;
        commonName: string;
        variety: string | null;
      }[];
      return new Set(
        rows
          .filter(
            (r) => r.commonName === PLANT_NAME && r.variety === PLANT_VARIETY,
          )
          .map((r) => r.batchId),
      ).size;
    };

    try {
      await signInBrowserAs(page, env.rileyId);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();

      const showAll = button(page, "Show more recent work");

      // Part A0: Do it again -> real server commits (201), reply is replaced with 500, while /api/events/recent still works.
      // Home confirms from Recent and shows success in place of the error, and a deliberate repeat afterwards makes a new batch.
      const beforeConfirm = await countThymeBatches();
      let failConfirmBatch = true;
      const confirmEventIds: string[] = [];

      await page.route("**/api/batches", async (route) => {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON() as { eventId: string };
          confirmEventIds.push(body.eventId);
          const realRes = await route.fetch();
          if (failConfirmBatch) {
            expect(realRes.status()).toBe(201);
            failConfirmBatch = false;
            await route.fulfill({
              status: 500,
              body: "Simulated 500 after commit",
            });
            return;
          }
          await route.fulfill({ response: realRes });
          return;
        }
        await route.continue();
      });

      await expect(showAll).toBeVisible();
      await showAll.click();
      await page
        .locator(".card.recent")
        .filter({ hasText: `Sowed ${qtyA0} ${PLANT_NAME} '${PLANT_VARIETY}'` })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(page.locator(".done")).toContainText("Again: Sowed");
      await expect(page.getByRole("alert")).toHaveCount(0);
      expect(await countThymeBatches()).toBe(beforeConfirm + 1);

      // Once confirmed/resolved, a deliberate second press creates a new batch with a new eventId.
      if (await showAll.isVisible()) await showAll.click();
      await page
        .locator(".card.recent")
        .filter({ hasText: `Sowed ${qtyA0} ${PLANT_NAME} '${PLANT_VARIETY}'` })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(page.locator(".done")).toContainText("Again: Sowed");
      expect(confirmEventIds).toHaveLength(2);
      expect(confirmEventIds[1]).not.toBe(confirmEventIds[0]);
      // The first press already left "Again: Sowed" on the page, so wait for the second batch itself.
      await expect.poll(countThymeBatches).toBe(beforeConfirm + 2);

      // Part A1: Home "Do it again" -> real server commits (201), reply is replaced with 500 AND /api/events/recent also fails ->
      // 1) If Recent is STILL unavailable on retry, pressing Do it again reuses the unresolved eventId (idempotent 200, no duplicate).
      // 2) After reload when Recent works and shows the committed copy, pressing Do it again looks up the old identity first,
      //    sees it was saved, clears it, and treats this press as a NEW batch (+2) instead of swallowing it (round 3 item 3).
      const beforeRepeat = await countThymeBatches();
      let replaceNextBatchWith500 = true;
      let failRecent = true;
      const seenBatchEventIds: string[] = [];

      await page.unroute("**/api/batches");
      await page.route("**/api/events/recent*", async (route) => {
        if (failRecent) {
          await route.fulfill({ status: 500, body: "Recent unavailable" });
          return;
        }
        await route.continue();
      });
      await page.route("**/api/batches", async (route) => {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON() as { eventId: string };
          seenBatchEventIds.push(body.eventId);
          const realRes = await route.fetch();
          if (replaceNextBatchWith500) {
            expect(realRes.status()).toBe(201);
            replaceNextBatchWith500 = false;
            await route.fulfill({
              status: 500,
              body: "Simulated 500 after commit",
            });
            return;
          }
          await route.fulfill({ response: realRes });
          return;
        }
        await route.continue();
      });

      if (await showAll.isVisible()) await showAll.click();
      await page
        .locator(".card.recent")
        .filter({ hasText: `Sowed ${qtyA1} ${PLANT_NAME} '${PLANT_VARIETY}'` })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(page.getByRole("alert")).toContainText(
        "Hortiplanner ran into a problem saving this",
      );
      expect(await countThymeBatches()).toBe(beforeRepeat + 1);

      // While Recent is still unavailable, retrying reuses the exact same eventId (idempotent 200, still +1).
      await page
        .locator(".card.recent")
        .filter({ hasText: `Sowed ${qtyA1} ${PLANT_NAME} '${PLANT_VARIETY}'` })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(page.locator(".done")).toContainText("Again: Sowed");
      expect(seenBatchEventIds).toHaveLength(2);
      expect(seenBatchEventIds[1]).toBe(seenBatchEventIds[0]);
      expect(await countThymeBatches()).toBe(beforeRepeat + 1);

      // Now simulate another 500 after commit with Recent failing, then reload with Recent working again:
      // Recent shows the newly committed copy -> pressing Do it again looks up the old identity first,
      // confirms it already saved, clears it, and creates a deliberate NEW batch (+3 total).
      replaceNextBatchWith500 = true;
      failRecent = true;
      await page
        .locator(".card.recent")
        .filter({ hasText: `Sowed ${qtyA1} ${PLANT_NAME} '${PLANT_VARIETY}'` })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(page.getByRole("alert")).toContainText(
        "Hortiplanner ran into a problem saving this",
      );
      expect(await countThymeBatches()).toBe(beforeRepeat + 2);

      failRecent = false;
      await page.reload();
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      await expect(showAll).toBeVisible();
      await showAll.click();
      const qtyA1Cards = page
        .locator(".card.recent")
        .filter({ hasText: `Sowed ${qtyA1} ${PLANT_NAME} '${PLANT_VARIETY}'` });
      await expect(qtyA1Cards).toHaveCount(3);

      await qtyA1Cards
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(page.locator(".done")).toContainText("Again: Sowed");
      expect(seenBatchEventIds).toHaveLength(4);
      expect(seenBatchEventIds[3]).not.toBe(seenBatchEventIds[2]);
      expect(await countThymeBatches()).toBe(beforeRepeat + 3);

      // Part A2: Leaving Home mid-save while server commits & returns 500 (with Recent unavailable) -> returning & pressing Do it again keeps same eventId!
      const beforeLeave = await countThymeBatches();
      let holdAnd500 = true;
      failRecent = true;
      let releaseHold!: () => void;
      const holdPromise = new Promise<void>((r) => (releaseHold = r));
      let hitServer!: () => void;
      const reachedServer = new Promise<void>((r) => (hitServer = r));
      const leaveEventIds: string[] = [];

      await page.unroute("**/api/batches");
      await page.route("**/api/batches", async (route) => {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON() as { eventId: string };
          leaveEventIds.push(body.eventId);
          const realRes = await route.fetch();
          if (holdAnd500) {
            expect(realRes.status()).toBe(201);
            holdAnd500 = false;
            hitServer();
            await holdPromise;
            await route.fulfill({ status: 500, body: "Simulated 500" });
            return;
          }
          await route.fulfill({ response: realRes });
          return;
        }
        await route.continue();
      });

      if (await showAll.isVisible()) await showAll.click();
      await page
        .locator(".card.recent")
        .filter({ hasText: `Sowed ${qtyA2} ${PLANT_NAME} '${PLANT_VARIETY}'` })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await reachedServer;
      // Leave Home mid-save before the 500 arrives.
      await page.getByRole("button", { name: "Production" }).first().click();
      await expect(
        page.getByRole("heading", { name: "Production", exact: true }),
      ).toBeVisible();
      releaseHold();
      await page.waitForTimeout(200);
      expect(await countThymeBatches()).toBe(beforeLeave + 1);

      // Return to Home while Recent is still unavailable -> existing card stays listed and reuses exact same eventId!
      await page.getByRole("button", { name: "Record" }).first().click();
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      if (await showAll.isVisible()) {
        await showAll.click();
      }
      await page
        .locator(".card.recent")
        .filter({ hasText: `Sowed ${qtyA2} ${PLANT_NAME} '${PLANT_VARIETY}'` })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect.poll(() => leaveEventIds.length).toBe(2);
      await expect(page.locator(".done")).toContainText("Again: Sowed");
      expect(leaveEventIds[1]).toBe(leaveEventIds[0]);
      expect(await countThymeBatches()).toBe(beforeLeave + 1);

      // Part B: New batch (StartBatch) -> server commits (201), reply replaced with 500 while recent also fails -> reload -> same details reuse eventId!
      const beforeStartBatch = await countThymeBatches();
      let failStartBatch = true;
      failRecent = true;
      const startEventIds: string[] = [];

      await page.unroute("**/api/batches");
      await page.route("**/api/batches", async (route) => {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON() as { eventId: string };
          startEventIds.push(body.eventId);
          const realRes = await route.fetch();
          if (failStartBatch) {
            expect(realRes.status()).toBe(201);
            failStartBatch = false;
            await route.fulfill({ status: 500, body: "Simulated 500" });
            return;
          }
          await route.fulfill({ response: realRes });
          return;
        }
        await route.continue();
      });

      const fillAndStartBatch = async () => {
        await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
        await page
          .locator(".plant-card", {
            hasText: `${PLANT_NAME} '${PLANT_VARIETY}'`,
          })
          .first()
          .click();
        await button(page, "+10").click();
        await button(page, "Next").click();
        await button(page, "Next").click();
        await button(page, "Skip photos").click();
        await page
          .locator("label", { hasText: /^Place/ })
          .locator("select")
          .selectOption({ label: "Api Glasshouse, Api Bench 1" });
        await button(page, "Next").click();
        await button(page, "Start batch").click();
      };

      await fillAndStartBatch();
      await expect(page.getByRole("alert")).toContainText(
        "Hortiplanner ran into a problem saving this",
      );
      expect(await countThymeBatches()).toBe(beforeStartBatch + 1);

      // Reload -> the unfinished batch is brought back with the request it was sent with, so still only +1 batch!
      failRecent = false;
      await page.reload();
      await expect(
        page.getByText("Your unfinished batch was brought back"),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Check and start" }),
      ).toBeVisible();
      await button(page, "Start batch").click();
      await expect(page.locator(".card.done")).toContainText(
        "Started 11 Thyme 'Silver Posie'",
      );
      expect(startEventIds).toHaveLength(2);
      expect(startEventIds[1]).toBe(startEventIds[0]);
      expect(await countThymeBatches()).toBe(beforeStartBatch + 1);
    } finally {
      await context.close();
    }
  });

  test("item 4: ContainerView Overview Recent activity Undo reloads the tray and shows refusals on Overview and History", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    // Record a real loss of 2 plants so Recent activity on Overview has a loss to undo.
    await signInApi(request, env.rileyId, STAFF_PASSWORD);
    const trayRes = await request.get(
      `/api/containers/by-label/${encodeURIComponent(env.trayLabel)}`,
    );
    const tray = (await trayRes.json()) as {
      id: string;
      contents: { batchId: string }[];
    };
    const lossRes = await request.post(`/api/containers/${tray.id}/losses`, {
      data: {
        eventId: crypto.randomUUID(),
        occurredAt: new Date().toISOString(),
        batchId: tray.contents[0].batchId,
        quantity: 2,
        reason: "Pest",
      },
    });
    expect(lossRes.status()).toBe(201);
    expect(await getTrayQuantity(request, env.trayLabel)).toBe(18);

    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();
    page.on("dialog", (dialog) => void dialog.accept());

    try {
      await signInBrowserAs(page, env.rileyId);
      await openTray(page, env.trayLabel);
      await expect(page.locator(".tray-quantity")).toHaveText("18");

      // Undo directly from Recent activity on the Overview tab (NOT switching to History).
      await page
        .locator(".tray-history")
        .getByRole("button", { name: "Undo" })
        .first()
        .click();

      // Overview MUST reload automatically and show 20 plants!
      await expect(page.locator(".tray-quantity")).toHaveText("20");
      expect(await getTrayQuantity(request, env.trayLabel)).toBe(20);

      // Now record another loss and force a 409 BelowZero refusal on Undo: refusal MUST appear on BOTH Overview and History!
      await request.post(`/api/containers/${tray.id}/losses`, {
        data: {
          eventId: crypto.randomUUID(),
          occurredAt: new Date().toISOString(),
          batchId: tray.contents[0].batchId,
          quantity: 1,
          reason: "Frost",
        },
      });
      await page.reload();
      await expect(page.locator(".tray-quantity")).toHaveText("19");

      await page.route("**/api/events/*/correct", async (route) => {
        await route.fulfill({
          status: 409,
          json: { problem: "BelowZero" },
        });
      });

      // 1. Refusal shown right on the Overview tab (and NOT dumped into failed work).
      await page
        .locator(".tray-history")
        .getByRole("button", { name: "Undo" })
        .first()
        .click();
      await expect(page.getByRole("alert")).toContainText(
        "This can't be undone, because later work depends on it.",
      );
      const failedCount = await page.evaluate((id) => {
        const raw = localStorage.getItem(`hortiplanner.queue.${id}`);
        if (!raw) return 0;
        const parsed = JSON.parse(raw) as { failed?: unknown[] };
        return parsed.failed?.length ?? 0;
      }, env.rileyId);
      expect(failedCount).toBe(0);

      // 2. Switch to History tab and click Undo -> refusal is ALSO visible on the History tab!
      await page.getByRole("button", { name: /^History/ }).click();
      await page
        .locator(".tray-history")
        .getByRole("button", { name: "Undo" })
        .first()
        .click();
      await expect(page.getByRole("alert")).toContainText(
        "This can't be undone, because later work depends on it.",
      );
    } finally {
      await context.close();
    }
  });

  test("409 actor_mismatch from the real API keeps queued work under the original person until they sign back in", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();

    try {
      await signInBrowserAs(page, env.rileyId);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      await page.waitForFunction(
        (label) =>
          (localStorage.getItem("hortiplanner.containers") ?? "").includes(
            label,
          ),
        env.trayLabel,
      );

      let abortLosses = true;
      let sawRealActorMismatch = false;

      await page.route("**/api/**", async (route) => {
        const url = new URL(route.request().url());
        if (
          abortLosses &&
          route.request().method() === "POST" &&
          url.pathname.endsWith("/losses")
        ) {
          await route.abort();
          return;
        }
        if (
          !abortLosses &&
          route.request().method() === "POST" &&
          url.pathname.endsWith("/losses")
        ) {
          const realRes = await route.fetch();
          if (realRes.status() === 409) {
            const text = await realRes.text();
            if (text.includes("actor_mismatch")) {
              sawRealActorMismatch = true;
            }
            await route.fulfill({
              status: realRes.status(),
              headers: realRes.headers(),
              body: text,
            });
            return;
          }
          await route.fulfill({ response: realRes });
          return;
        }
        await route.continue();
      });

      // Riley records a loss while offline -> waits in Riley's queue.
      await openTray(page, env.trayLabel);
      await openTrayAction(page, "Lost");
      await button(page, "Pest").click();
      await expect(page.getByTestId("waiting")).toContainText(
        "1 thing is waiting",
      );

      // Now Morgan signs in on the same browser cookie jar (simulating another tab signing in as Morgan).
      await page.evaluate(
        async ({ id, password }) => {
          const res = await fetch("/api/account/sign-in/password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: id, password }),
          });
          if (!res.ok) throw new Error(`Morgan sign-in failed: ${res.status}`);
        },
        { id: env.morganId, password: STAFF_PASSWORD },
      );

      // Riley's page tries Send now -> REAL ExpectedActorMiddleware returns 409 actor_mismatch!
      abortLosses = false;
      await expect(button(page, "Send now")).toBeEnabled();
      await button(page, "Send now").click();

      await expect.poll(() => sawRealActorMismatch).toBe(true);
      // App switches to Morgan's Home (since Morgan's session cookie is active), and Riley's work was NEVER sent as Morgan!
      await expect(
        page.getByRole("heading", { name: `Hello, ${MORGAN_NAME}` }),
      ).toBeVisible();
      await expect(
        page.getByText(
          `1 thing recorded by ${RILEY_NAME} is waiting on this device.`,
        ),
      ).toBeVisible();

      // Verify on the real server that the tray still has 20 plants (Morgan did not record Riley's loss).
      await signInApi(request, env.rileyId, STAFF_PASSWORD);
      expect(await getTrayQuantity(request, env.trayLabel)).toBe(20);

      // Sign back in as Riley -> Riley's queued loss flushes cleanly under Riley's name!
      await signInBrowserAs(page, env.rileyId);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      await expect(page.getByTestId("waiting")).toHaveCount(0, {
        timeout: 15_000,
      });

      await expect.poll(() => getTrayQuantity(request, env.trayLabel)).toBe(19);
      const historyRes = await request.get(
        `/api/containers/${env.trayId}/history`,
      );
      const history = (await historyRes.json()) as {
        type: string;
        recordedBy: string;
      }[];
      const latestLoss = history.find((entry) => entry.type === "Lost");
      expect(latestLoss?.recordedBy).toBe(RILEY_NAME);
    } finally {
      await context.close();
    }
  });

  test("photos against the real API: several unsaved photos survive tab switches, stay off other trays and other people, and save after signing back in", async ({
    browser,
    request,
  }) => {
    const envA = await ensureSeeded(request);
    // Seed a second separate tray so we can prove unsaved photos never appear on or upload to the wrong tray.
    await signInApi(request, envA.rileyId, STAFF_PASSWORD);
    const secondStart = await request.post("/api/batches", {
      data: {
        eventId: crypto.randomUUID(),
        occurredAt: new Date().toISOString(),
        plantId: envA.plantId,
        quantity: 15,
        source: "SeedLot",
        sourceReference: null,
        supplierId: null,
        parentBatchId: null,
        motherPlant: null,
        motherPlantId: null,
        originCountry: "GB",
        containerKind: "Tray",
        locationId: envA.benchId,
        potSizeId: null,
        purchaseLineId: null,
        costNothing: false,
        leaveSeedStockUnmeasured: false,
      },
    });
    expect(secondStart.status()).toBe(201);
    const secondStarted = (await secondStart.json()) as { labelCode: string };
    const trayARes = await request.get(
      `/api/containers/by-label/${encodeURIComponent(envA.trayLabel)}`,
    );
    const trayBRes = await request.get(
      `/api/containers/by-label/${encodeURIComponent(secondStarted.labelCode)}`,
    );
    const trayA = (await trayARes.json()) as {
      id: string;
      labelCode: string;
      contents: { batchId: string }[];
    };
    const trayB = (await trayBRes.json()) as {
      id: string;
      labelCode: string;
      contents: { batchId: string }[];
    };
    const batchAId = trayA.contents[0].batchId;
    const batchBId = trayB.contents[0].batchId;

    const countBatchPhotos = async (batchId: string) => {
      await signInApi(request, envA.rileyId, STAFF_PASSWORD);
      const res = await request.get(`/api/batches/${batchId}/photos`);
      expect(res.ok()).toBe(true);
      const list = (await res.json()) as unknown[];
      return list.length;
    };

    const signInThroughUi = async (page: Page, name: string) => {
      await page.getByRole("button", { name, exact: true }).click();
      await page.getByLabel("Password").fill(STAFF_PASSWORD);
      await button(page, "Sign in").click();
      await expect(
        page.getByRole("heading", { name: `Hello, ${name}` }),
      ).toBeVisible();
    };

    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();

    try {
      await signInBrowserAs(page, envA.rileyId);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();

      let failPhotos = true;
      await page.route("**/api/batches/*/photos*", async (route) => {
        if (failPhotos && route.request().method() === "POST") {
          await route.abort();
          return;
        }
        await route.continue();
      });

      // 1. Add TWO photos while offline on tray A -> both stay visible.
      await openTray(page, trayA.labelCode);
      const fileInput = page.locator('.batch-photo-add input[type="file"]');
      await expect(fileInput).toBeAttached();

      await fileInput.setInputFiles("public/icon-192.png");
      await expect(page.locator(".pending-photo")).toHaveCount(1);
      await expect(page.locator(".pending-photo").first()).toContainText(
        "That photo couldn't be saved. Keep Hortiplanner open and try again once you have a signal.",
      );

      await fileInput.setInputFiles("public/icon-192.png");
      await expect(page.locator(".pending-photo")).toHaveCount(2);

      // 2. Switch tabs on tray A (History -> Overview) -> BOTH unsaved photos are still there.
      await page.getByRole("button", { name: /^History/ }).click();
      await page.getByRole("button", { name: "Overview", exact: true }).click();
      await expect(page.locator(".pending-photo")).toHaveCount(2);

      // 3. Back to Home -> unsaved-photos notice names tray A; opening tray B shows 0 pending photos.
      await stepBack(page);
      await expect(page.getByTestId("unsaved-photos")).toContainText(
        "2 photos haven't been saved yet",
      );
      await openTray(page, trayB.labelCode);
      await expect(page.locator(".pending-photo")).toHaveCount(0);

      // 4. Return to tray A, expire the real session cookie, and press Try again -> real API returns 401 -> Sign in screen!
      await stepBack(page);
      await button(page, `Open ${trayA.labelCode}`).click();
      await expect(page.locator(".pending-photo")).toHaveCount(2);

      failPhotos = false;
      await page.evaluate(async () => {
        await fetch("/api/account/sign-out", { method: "POST" });
      });
      await page
        .locator(".pending-photo")
        .first()
        .getByRole("button", { name: /Try again/ })
        .click();
      await expect(
        page.getByRole("heading", { name: "Who's signing in?" }),
      ).toBeVisible();

      // 5. Morgan signs in through the UI (no reload): Morgan sees NO unsaved photos on Home or on tray A, and server holds 0.
      await signInThroughUi(page, MORGAN_NAME);
      await expect(page.getByTestId("unsaved-photos")).toHaveCount(0);
      await openTray(page, trayA.labelCode);
      await expect(page.locator(".pending-photo")).toHaveCount(0);
      expect(await countBatchPhotos(batchAId)).toBe(0);
      expect(await countBatchPhotos(batchBId)).toBe(0);

      // 6. Morgan signs out through Settings and Riley signs back in through the UI (no reload) -> Riley's 2 photos are still waiting!
      await page.getByRole("button", { name: "Settings" }).first().click();
      await button(page, "Sign out").click();
      await expect(
        page.getByRole("heading", { name: "Who's signing in?" }),
      ).toBeVisible();

      await signInThroughUi(page, RILEY_NAME);
      await expect(page.getByTestId("unsaved-photos")).toContainText(
        "2 photos haven't been saved yet",
      );
      await button(page, `Open ${trayA.labelCode}`).click();
      await expect(page.locator(".pending-photo")).toHaveCount(2);
      await expect(page.locator(".pending-photo").first()).toContainText(
        "You've been signed out. Sign in again to try saving this photo.",
      );

      // 7. Save both pending photos to the real API -> tray A has 2 saved photos and tray B still has 0.
      await page
        .locator(".pending-photo")
        .first()
        .getByRole("button", { name: /Try again/ })
        .click();
      await expect(page.locator(".pending-photo")).toHaveCount(1);
      await page
        .locator(".pending-photo")
        .first()
        .getByRole("button", { name: /Try again/ })
        .click();
      await expect(page.locator(".pending-photo")).toHaveCount(0);
      await expect(page.locator(".photo-strip-item")).toHaveCount(2);

      expect(await countBatchPhotos(batchAId)).toBe(2);
      expect(await countBatchPhotos(batchBId)).toBe(0);
    } finally {
      await context.close();
    }
  });

  test("two tabs open on Home sync waiting work via storage events and serialise Send now without duplicates", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const tab1 = await context.newPage();
    const tab2 = await context.newPage();

    try {
      await signInBrowserAs(tab1, env.rileyId);
      await expect(
        tab1.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      await tab1.waitForFunction(
        (label) =>
          (localStorage.getItem("hortiplanner.containers") ?? "").includes(
            label,
          ),
        env.trayLabel,
      );

      await tab2.goto("/");
      await expect(
        tab2.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();

      let mode: "offline" | "slow-online" = "offline";
      let offlineAttempts = 0;
      let inFlight = 0;
      let maxInFlight = 0;
      const sentEventIds: string[] = [];

      await context.route("**/api/containers/*/losses", async (route) => {
        if (route.request().method() !== "POST") {
          await route.continue();
          return;
        }
        if (mode === "offline") {
          offlineAttempts += 1;
          await route.abort();
          return;
        }
        const body = route.request().postDataJSON() as { eventId: string };
        sentEventIds.push(body.eventId);
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        try {
          await new Promise((resolve) => setTimeout(resolve, 350));
          const realRes = await route.fetch();
          await route.fulfill({ response: realRes });
        } finally {
          inFlight -= 1;
        }
      });

      // 1. Tab 1 records a loss while offline and returns to Home.
      await openTray(tab1, env.trayLabel);
      await openTrayAction(tab1, "Lost");
      await button(tab1, "Pest").click();
      await expect(tab1.getByTestId("waiting")).toContainText(
        "1 thing is waiting to send",
      );

      // 2. Without touching or reloading Tab 2, storage event sync shows the waiting work on Tab 2.
      await expect(tab2.getByTestId("waiting")).toContainText(
        "1 thing is waiting to send",
      );

      // Wait for Tab 1's return-to-Home automatic retry to settle while offline so both Send now buttons are ready.
      await expect.poll(() => offlineAttempts).toBeGreaterThanOrEqual(2);
      await expect(button(tab1, "Send now")).toBeEnabled();
      await expect(button(tab2, "Send now")).toBeEnabled();

      // 3. Restore signal with a delay and click Send now on BOTH tabs simultaneously.
      mode = "slow-online";
      await Promise.all([
        button(tab1, "Send now").click(),
        button(tab2, "Send now").click(),
      ]);

      // Both tabs clear the waiting banner, Web Locks serialised sending, and the server received the loss exactly once.
      await expect(tab1.getByTestId("waiting")).toHaveCount(0);
      await expect(tab2.getByTestId("waiting")).toHaveCount(0);
      expect(maxInFlight).toBe(1);
      expect(sentEventIds).toHaveLength(1);

      await signInApi(request, env.rileyId, STAFF_PASSWORD);
      expect(await getTrayQuantity(request, env.trayLabel)).toBe(19);
    } finally {
      await context.close();
    }
  });

  test("round 3 item 2: StartBatch edited after unclear 500 keeps eventId, handles IdInUse via Recent lookup, opens saved tray, and clears all keys for later batches", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();

    const countThymeBatches = async () => {
      await signInApi(request, env.rileyId, STAFF_PASSWORD);
      const res = await request.get("/api/production");
      expect(res.ok()).toBe(true);
      const rows = (await res.json()) as {
        batchId: string;
        commonName: string;
        variety: string | null;
      }[];
      return new Set(
        rows
          .filter(
            (r) => r.commonName === PLANT_NAME && r.variety === PLANT_VARIETY,
          )
          .map((r) => r.batchId),
      ).size;
    };

    try {
      await signInBrowserAs(page, env.rileyId);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      const beforeCount = await countThymeBatches();

      let failFirstPost = true;
      let failRecent = true;
      const seenIds: string[] = [];
      let committedLabel = "";

      await page.route("**/api/events/recent*", async (route) => {
        if (failRecent) {
          await route.fulfill({ status: 500, body: "Recent unavailable" });
          return;
        }
        await route.continue();
      });
      await page.route("**/api/batches", async (route) => {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON() as { eventId: string };
          seenIds.push(body.eventId);
          const realRes = await route.fetch();
          if (failFirstPost) {
            expect(realRes.status()).toBe(201);
            const saved = (await realRes.json()) as { labelCode: string };
            committedLabel = saved.labelCode;
            failFirstPost = false;
            await route.fulfill({
              status: 500,
              body: "Simulated 500 after commit",
            });
            return;
          }
          await route.fulfill({ response: realRes });
          return;
        }
        await route.continue();
      });

      // 1. Start a batch of 11 plants -> commits on server, reply replaced with 500 while Recent also fails.
      await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
      await page
        .locator(".plant-card", {
          hasText: `${PLANT_NAME} '${PLANT_VARIETY}'`,
        })
        .first()
        .click();
      await button(page, "+10").click();
      await button(page, "Next").click();
      await button(page, "Next").click();
      await button(page, "Skip photos").click();
      await page
        .locator("label", { hasText: /^Place/ })
        .locator("select")
        .selectOption({ label: "Api Glasshouse, Api Bench 1" });
      await button(page, "Next").click();
      await button(page, "Start batch").click();

      await expect(page.getByRole("alert")).toContainText(
        "Hortiplanner ran into a problem saving this",
      );
      expect(await countThymeBatches()).toBe(beforeCount + 1);

      // 2. Restore Recent, go back to Step 2 ("How many?"), edit quantity to 21, and press Start batch.
      // Must keep the SAME eventId -> real server returns 409 IdInUse -> StartBatch looks it up and offers Open <label>.
      failRecent = false;
      await page.getByRole("button", { name: /How many\?/ }).click();
      await button(page, "+10").click();
      await button(page, "Next").click();
      await button(page, "Next").click();
      await button(page, "Skip photos").click();
      await page
        .locator("label", { hasText: /^Place/ })
        .locator("select")
        .selectOption({ label: "Api Glasshouse, Api Bench 1" });
      await button(page, "Next").click();
      await button(page, "Start batch").click();

      await expect(page.getByTestId("already-saved-batch")).toContainText(
        "This batch was already saved with 11 plants, before you changed it. Open it to make the change.",
      );
      expect(seenIds).toHaveLength(2);
      expect(seenIds[1]).toBe(seenIds[0]);
      expect(await countThymeBatches()).toBe(beforeCount + 1);

      // 3. Click the Open <label> button -> opens the already-saved 11-plant tray!
      await button(page, `Open ${committedLabel}`).click();
      await expect(
        page.getByRole("heading", { name: committedLabel }),
      ).toBeVisible();
      await expect(page.locator(".tray-quantity")).toHaveText("11");

      // 4. Go Back to Home and start a separate brand-new batch of 11 -> all keys for E1 were cleared, so gets a fresh eventId!
      await stepBack(page);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
      await page
        .locator(".plant-card", {
          hasText: `${PLANT_NAME} '${PLANT_VARIETY}'`,
        })
        .first()
        .click();
      await button(page, "+10").click();
      await button(page, "Next").click();
      await button(page, "Next").click();
      await button(page, "Skip photos").click();
      await page
        .locator("label", { hasText: /^Place/ })
        .locator("select")
        .selectOption({ label: "Api Glasshouse, Api Bench 1" });
      await button(page, "Next").click();
      await button(page, "Start batch").click();

      await expect(page.locator(".card.done")).toContainText(
        "Started 11 Thyme 'Silver Posie'",
      );
      expect(seenIds).toHaveLength(3);
      expect(seenIds[2]).not.toBe(seenIds[0]);
      expect(await countThymeBatches()).toBe(beforeCount + 2);
    } finally {
      await context.close();
    }
  });

  test("round 3 item 3 (two tabs): Tab 2 resolving Do it again clears Tab 1 so Tab 1 starts a new batch on its next press", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    await signInApi(request, env.rileyId, STAFF_PASSWORD);
    const uniqueQty = 27;
    const seedRes = await request.post("/api/batches", {
      data: {
        eventId: crypto.randomUUID(),
        occurredAt: new Date().toISOString(),
        plantId: env.plantId,
        quantity: uniqueQty,
        source: "SeedLot",
        sourceReference: null,
        supplierId: null,
        parentBatchId: null,
        motherPlant: null,
        motherPlantId: null,
        originCountry: "GB",
        containerKind: "Tray",
        locationId: env.benchId,
        potSizeId: null,
        purchaseLineId: null,
        costNothing: false,
        leaveSeedStockUnmeasured: false,
      },
    });
    expect(seedRes.status()).toBe(201);

    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const tab1 = await context.newPage();
    const tab2 = await context.newPage();

    const countUniqueBatches = async () => {
      await signInApi(request, env.rileyId, STAFF_PASSWORD);
      const res = await request.get("/api/events/recent?limit=30");
      expect(res.ok()).toBe(true);
      const list = (await res.json()) as {
        type: string;
        lines?: { quantityChange?: number | string }[];
      }[];
      return list.filter(
        (a) =>
          a.type === "Sown" &&
          Number(a.lines?.[0]?.quantityChange) === uniqueQty,
      ).length;
    };

    try {
      await signInBrowserAs(tab1, env.rileyId);
      await expect(
        tab1.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      await tab2.goto("/");
      await expect(
        tab2.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();

      const beforeCount = await countUniqueBatches();

      // 1. Tab 1 hits 500 before commit -> identity stored in localStorage.
      let failTab1Once = true;
      await tab1.route("**/api/batches", async (route) => {
        if (route.request().method() === "POST" && failTab1Once) {
          failTab1Once = false;
          await route.fulfill({ status: 500, body: "Simulated 500" });
          return;
        }
        await route.continue();
      });

      const showAll1 = button(tab1, "Show more recent work");
      if (await showAll1.isVisible()) await showAll1.click();
      await tab1
        .locator(".card.recent")
        .filter({
          hasText: `Sowed ${uniqueQty} ${PLANT_NAME} '${PLANT_VARIETY}'`,
        })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(tab1.getByRole("alert")).toContainText(
        "Hortiplanner ran into a problem saving this",
      );

      // 2. Tab 2 presses Do it again -> resolves the pending repeat and clears localStorage (+1 batch).
      const showAll2 = button(tab2, "Show more recent work");
      if (await showAll2.isVisible()) await showAll2.click();
      await tab2
        .locator(".card.recent")
        .filter({
          hasText: `Sowed ${uniqueQty} ${PLANT_NAME} '${PLANT_VARIETY}'`,
        })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(tab2.locator(".done")).toContainText("Again: Sowed");
      expect(await countUniqueBatches()).toBe(beforeCount + 1);

      // 3. Tab 1 presses Do it again -> MUST ignore stale in-memory copy and create a NEW batch (+2)!
      await tab1
        .locator(".card.recent")
        .filter({
          hasText: `Sowed ${uniqueQty} ${PLANT_NAME} '${PLANT_VARIETY}'`,
        })
        .first()
        .getByRole("button", { name: /Do it again/ })
        .click();
      await expect(tab1.locator(".done")).toContainText("Again: Sowed");
      expect(await countUniqueBatches()).toBe(beforeCount + 2);
    } finally {
      await context.close();
    }
  });

  test("round 3 items 9 and 4: offline tray keeps projected count when server load fails after flush, reloads when reachable, and warns on failed-uncertain work", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();

    try {
      await signInBrowserAs(page, env.rileyId);
      await expect(
        page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
      ).toBeVisible();
      await page.waitForFunction(
        (label) =>
          (localStorage.getItem("hortiplanner.containers") ?? "").includes(
            label,
          ),
        env.trayLabel,
      );

      let abortByLabel = true;
      let lossMode: "abort" | "normal" | "500" = "abort";

      await page.route("**/api/**", async (route) => {
        const url = new URL(route.request().url());
        if (
          abortByLabel &&
          url.pathname === `/api/containers/by-label/${env.trayLabel}`
        ) {
          await route.abort();
          return;
        }
        if (
          route.request().method() === "POST" &&
          url.pathname === `/api/containers/${env.trayId}/losses`
        ) {
          if (lossMode === "abort") {
            await route.abort();
            return;
          }
          if (lossMode === "500") {
            await route.fulfill({ status: 500, body: "Simulated 500" });
            return;
          }
        }
        await route.continue();
      });

      // 1. Open tray offline, record a loss of 1 (Pest), reopen tray offline -> projected count 19.
      await openTray(page, env.trayLabel);
      await expect(page.locator(".tray-quantity")).toHaveText("20");
      await openTrayAction(page, "Lost");
      await button(page, "Pest").click();
      await expect(page.getByTestId("waiting")).toContainText(
        "1 thing is waiting",
      );

      await openTray(page, env.trayLabel);
      await expect(page.locator(".tray-quantity")).toHaveText("19");

      // 2. Allow POST /losses through to real API while GET /by-label STILL aborts -> flush sends the loss.
      // Tray MUST keep projected 19 (never jump back to stale 20!).
      lossMode = "normal";
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      await page.waitForFunction(
        (owner) => {
          const raw = JSON.parse(
            localStorage.getItem(`hortiplanner.queue.${owner}`) ??
              '{"waiting":[]}',
          ) as { waiting?: unknown[] };
          return (raw.waiting?.length ?? 0) === 0;
        },
        env.rileyId,
        { timeout: 10_000 },
      );
      await page.waitForTimeout(300);
      await expect(page.locator(".tray-quantity")).toHaveText("19");
      await signInApi(request, env.rileyId, STAFF_PASSWORD);
      expect(await getTrayQuantity(request, env.trayLabel)).toBe(19);

      // 3. Now queue another loss of 1 while offline, open tray offline (18), restore BOTH POST and GET /by-label,
      // flush -> tray reloads LIVE from server showing 18 with offline notice gone!
      await stepBack(page);
      lossMode = "abort";
      await openTray(page, env.trayLabel);
      await openTrayAction(page, "Lost");
      await button(page, "Frost").click();
      await openTray(page, env.trayLabel);
      await expect(page.locator(".tray-quantity")).toHaveText("18");
      const offlineBanner = page.getByText(
        "There's no connection, so this is the tray as this device last saw it.",
      );
      await expect(offlineBanner).toBeVisible();

      lossMode = "normal";
      abortByLabel = false;
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      await expect(offlineBanner).toHaveCount(0, { timeout: 10_000 });
      await expect(page.locator(".tray-quantity")).toHaveText("18");
      expect(await getTrayQuantity(request, env.trayLabel)).toBe(18);

      // 4. Item 4: Force 3x 500 on a new loss so it moves to Failed -> opening tray shows tray-failed-notice!
      await stepBack(page);
      lossMode = "500";
      await openTray(page, env.trayLabel);
      await openTrayAction(page, "Lost");
      await button(page, "Pest").click();
      for (let i = 0; i < 3; i += 1) {
        const sendNow = button(page, "Send now");
        if (await sendNow.isVisible()) {
          await expect(sendNow).toBeEnabled();
          await sendNow.click();
        }
        await page.waitForTimeout(250);
      }
      await expect(page.locator(".card.problem")).toContainText(
        "This couldn't be saved",
      );
      await openTray(page, env.trayLabel);
      await expect(page.getByTestId("tray-failed-notice")).toContainText(
        "1 thing recorded for this tray couldn't be confirmed and needs your attention on Record work, so the number here may not include it.",
      );
    } finally {
      await context.close();
    }
  });

  test("round 3 item 11: StartBatch photo X-Expected-Actor and retry, EditBatch photo on tray Overview, and bench idle sign-out keeps photos", async ({
    browser,
    request,
  }) => {
    const env = await ensureSeeded(request);
    // Give Riley and Morgan bench PINs so we can register a real bench station for 11c.
    const peopleRes = await request.get("/api/account/people");
    const people = (await peopleRes.json()) as { id: string; name: string }[];
    const owner = people.find((p) => p.name === "Sam Fielding") ?? people[0];
    await signInApi(request, owner.id, OWNER_PASSWORD);
    expect(
      (
        await request.post(`/api/staff/${env.rileyId}/pin`, {
          data: { pin: "1111" },
        })
      ).ok(),
    ).toBe(true);
    expect(
      (
        await request.post(`/api/staff/${env.morganId}/pin`, {
          data: { pin: "2222" },
        })
      ).ok(),
    ).toBe(true);

    const countBatchPhotos = async (batchId: string) => {
      await signInApi(request, env.rileyId, STAFF_PASSWORD);
      const res = await request.get(`/api/batches/${batchId}/photos`);
      expect(res.ok()).toBe(true);
      return ((await res.json()) as unknown[]).length;
    };

    // 11a & 11b: StartBatch photo retry + X-Expected-Actor + EditBatch failed photo visible on Overview.
    {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        serviceWorkers: "block",
      });
      const page = await context.newPage();
      try {
        await signInBrowserAs(page, env.rileyId);
        await expect(
          page.getByRole("heading", { name: `Hello, ${RILEY_NAME}` }),
        ).toBeVisible();

        let photoMode: "500" | "switch-to-morgan" | "normal" = "500";
        let capturedActorHeader: string | null = null;
        let createdBatchId = "";
        let createdLabel = "";
        let mismatchBatchId = "";
        let sawRealActorMismatch = false;

        await page.route("**/api/batches", async (route) => {
          if (route.request().method() === "POST") {
            const realRes = await route.fetch();
            const body = (await realRes.json()) as {
              batchId: string;
              labelCode: string;
            };
            if (photoMode === "500") {
              createdBatchId = body.batchId;
              createdLabel = body.labelCode;
            } else if (photoMode === "switch-to-morgan") {
              mismatchBatchId = body.batchId;
              // Switch the browser cookie to Morgan BEFORE StartBatch starts sendPhotos(),
              // so the real photo upload carries Morgan's cookie + Riley's X-Expected-Actor!
              await page.evaluate(
                async ({ id, password }) => {
                  const res = await fetch("/api/account/sign-in/password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId: id, password }),
                  });
                  if (!res.ok) {
                    throw new Error(`Morgan sign-in failed: ${res.status}`);
                  }
                },
                { id: env.morganId, password: STAFF_PASSWORD },
              );
            }
            await route.fulfill({
              status: realRes.status(),
              headers: realRes.headers(),
              body: JSON.stringify(body),
            });
            return;
          }
          await route.continue();
        });

        await page.route("**/api/batches/*/photos*", async (route) => {
          if (route.request().method() === "POST") {
            capturedActorHeader =
              route.request().headers()["x-expected-actor"] ?? null;
            if (photoMode === "500") {
              await route.fulfill({ status: 500, body: "Simulated 500" });
              return;
            }
            if (photoMode === "switch-to-morgan") {
              const realRes = await route.fetch();
              const text = await realRes.text();
              if (realRes.status() === 409 && text.includes("actor_mismatch")) {
                sawRealActorMismatch = true;
              }
              await route.fulfill({
                status: realRes.status(),
                headers: realRes.headers(),
                body: text,
              });
              return;
            }
          }
          await route.continue();
        });

        const startBatchWithPacketPhoto = async () => {
          await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
          await page
            .locator(".plant-card", {
              hasText: `${PLANT_NAME} '${PLANT_VARIETY}'`,
            })
            .first()
            .click();
          await button(page, "Next").click();
          await button(page, "Next").click();
          await page
            .locator('input[type="file"]')
            .first()
            .setInputFiles("public/icon-192.png");
          await button(page, "Next").click();
          await page
            .locator("label", { hasText: /^Place/ })
            .locator("select")
            .selectOption({ label: "Api Glasshouse, Api Bench 1" });
          await button(page, "Next").click();
          await button(page, "Start batch").click();
        };

        // 11a part 1: StartBatch photo fails with 500 -> sent X-Expected-Actor, kept in pendingPhotos, retriable from tray Overview!
        await startBatchWithPacketPhoto();
        await expect(page.getByTestId("unsaved-photos")).toContainText(
          "1 photo hasn't been saved yet",
        );
        expect(capturedActorHeader).toBe(env.rileyId);
        expect(await countBatchPhotos(createdBatchId)).toBe(0);

        photoMode = "normal";
        await page
          .getByTestId("unsaved-photos")
          .getByRole("button", { name: `Open ${createdLabel}`, exact: true })
          .click();
        await expect(page.locator(".pending-photo")).toHaveCount(1);
        await page
          .locator(".pending-photo")
          .first()
          .getByRole("button", { name: /Try again/ })
          .click();
        await expect(page.locator(".pending-photo")).toHaveCount(0);
        expect(await countBatchPhotos(createdBatchId)).toBe(1);

        // 11b: EditBatch failed photo on this tray shows up on tray Overview immediately and after Open <label>, and saves on Try again!
        photoMode = "500";
        await page.getByRole("button", { name: /Edit batch/ }).click();
        await page
          .locator('.batch-photo-add input[type="file"]')
          .first()
          .setInputFiles("public/icon-192.png");
        await expect(page.locator(".pending-photo")).toHaveCount(1);
        await button(page, "Cancel").click();
        await expect(page.locator(".pending-photo")).toHaveCount(1);
        await stepBack(page);
        await expect(page.getByTestId("unsaved-photos")).toContainText(
          "1 photo hasn't been saved yet",
        );
        await page
          .getByTestId("unsaved-photos")
          .getByRole("button", { name: `Open ${createdLabel}`, exact: true })
          .click();
        await expect(page.locator(".pending-photo")).toHaveCount(1);
        photoMode = "normal";
        await page
          .locator(".pending-photo")
          .first()
          .getByRole("button", { name: /Try again/ })
          .click();
        await expect(page.locator(".pending-photo")).toHaveCount(0);
        expect(await countBatchPhotos(createdBatchId)).toBe(2);

        // 11a part 2: StartBatch photo when session switched to Morgan -> real API returns 409 actor_mismatch, 0 saved as Morgan!
        await stepBack(page);
        photoMode = "switch-to-morgan";
        await startBatchWithPacketPhoto();
        await expect.poll(() => sawRealActorMismatch).toBe(true);
        await expect(
          page.getByRole("heading", { name: `Hello, ${MORGAN_NAME}` }),
        ).toBeVisible();
        expect(await countBatchPhotos(mismatchBatchId)).toBe(0);
      } finally {
        await context.close();
      }
    }

    // 11c: Real bench station idle sign-out keeps Riley's unsaved photo while hidden from Morgan!
    {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        serviceWorkers: "block",
      });
      const page = await context.newPage();
      try {
        // Register this browser context as a real bench station as Owner.
        await page.goto("/");
        await page.evaluate(
          async ({ ownerId, ownerPw }) => {
            const login = await fetch("/api/account/sign-in/password", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId: ownerId, password: ownerPw }),
            });
            if (!login.ok)
              throw new Error(`Owner login failed ${login.status}`);
            const reg = await fetch("/api/bench/stations", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: "Api Review Bench" }),
            });
            if (!reg.ok)
              throw new Error(`Register station failed ${reg.status}`);
          },
          { ownerId: owner.id, ownerPw: OWNER_PASSWORD },
        );

        let failBenchPhoto = true;
        await page.route("**/api/batches/*/photos*", async (route) => {
          if (failBenchPhoto && route.request().method() === "POST") {
            await route.fulfill({ status: 500, body: "Simulated 500" });
            return;
          }
          await route.continue();
        });

        await page.clock.install();
        await page.goto("/");
        await expect(
          page.getByRole("heading", { name: "Who's working?" }),
        ).toBeVisible();

        const benchSignIn = async (name: string, pin: string) => {
          await button(page, name).click();
          for (const digit of pin) {
            await button(page, digit).click();
          }
          await button(page, "Sign in").click();
          await expect(
            page.getByRole("heading", { name: `Hello, ${name}` }),
          ).toBeVisible();
        };

        // Riley signs in on the bench and takes a photo that fails to upload.
        await benchSignIn(RILEY_NAME, "1111");
        await openTray(page, env.trayLabel);
        await page
          .locator('.batch-photo-add input[type="file"]')
          .first()
          .setInputFiles("public/icon-192.png");
        await expect(page.locator(".pending-photo")).toHaveCount(1);
        await button(page, "Back").click();
        await expect(page.getByTestId("unsaved-photos")).toContainText(
          "1 photo hasn't been saved yet",
        );

        // 5 minutes pass idle -> bench signs Riley out automatically without losing Riley's photo!
        await page.clock.fastForward(5 * 60 * 1000 + 2_000);
        await expect(
          page.getByRole("heading", { name: "Who's working?" }),
        ).toBeVisible();

        // Morgan signs in -> sees NO unsaved photos.
        await benchSignIn(MORGAN_NAME, "2222");
        await expect(page.getByTestId("unsaved-photos")).toHaveCount(0);
        await button(page, "Sign out").click();
        await expect(
          page.getByRole("heading", { name: "Who's working?" }),
        ).toBeVisible();

        // Riley signs back in -> Riley's unsaved photo is STILL there and uploads cleanly to real API!
        await benchSignIn(RILEY_NAME, "1111");
        await expect(page.getByTestId("unsaved-photos")).toContainText(
          "1 photo hasn't been saved yet",
        );
        failBenchPhoto = false;
        await page
          .getByTestId("unsaved-photos")
          .getByRole("button", { name: `Open ${env.trayLabel}`, exact: true })
          .click();
        await expect(page.locator(".pending-photo")).toHaveCount(1);
        await page
          .locator(".pending-photo")
          .first()
          .getByRole("button", { name: /Try again/ })
          .click();
        await expect(page.locator(".pending-photo")).toHaveCount(0);
        await expect(page.locator(".photo-strip-item")).toHaveCount(1);
      } finally {
        await context.close();
      }
    }
  });
});
