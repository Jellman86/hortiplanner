import type { BrowserContext, Page, Route } from "@playwright/test";
import { expect, test } from "./fixtures";

// Reliable offline and weak-signal saving across Chromium and WebKit (iPhone 15).
// Uses a stateful stand-in server implementing idempotent eventIds, stock checks, undo corrections,
// batch starts and batch photo uploads, so every test asserts what the server ends up holding.

const staffUser = {
  id: "0193a6f0-0000-7000-8000-000000000001",
  name: "Alex Green",
  isOwner: false,
  isTeam: false,
};

const tray1Id = "0193a6f0-0000-7000-8000-000000000101";
const tray2Id = "0193a6f0-0000-7000-8000-000000000102";
const batch1Id = "0193a6f0-0000-7000-8000-000000000201";
const batch2Id = "0193a6f0-0000-7000-8000-000000000202";
const plant1Id = "0193a6f0-0000-7000-8000-000000000301";
const plant2Id = "0193a6f0-0000-7000-8000-000000000302";
const bench1Id = "0193a6f0-0000-7000-8000-000000000401";
const bench2Id = "0193a6f0-0000-7000-8000-000000000402";

const places = [
  {
    id: bench1Id,
    name: "Bench A",
    kind: "Bench",
    parentId: null,
    archived: false,
    photoIds: [],
    path: "Greenhouse 1, Bench A",
    labelCode: "P000001",
    lastUsedAt: null,
  },
  {
    id: bench2Id,
    name: "Bench B",
    kind: "Bench",
    parentId: null,
    archived: false,
    photoIds: [],
    path: "Greenhouse 1, Bench B",
    labelCode: "P000002",
    lastUsedAt: null,
  },
];

interface StoredEvent {
  eventId: string;
  url: string;
  type: "Lost" | "StockCounted" | "Moved" | "Sown" | "Corrected";
  containerId: string | null;
  quantityChange: number;
  occurredAt: string;
  undone: boolean;
  correctsEventId?: string;
  details: Record<string, unknown>;
}

interface TrayState {
  id: string;
  labelCode: string;
  batchId: string;
  traceabilityCode: string;
  plantId: string;
  commonName: string;
  variety: string | null;
  quantity: number;
  locationId: string;
  locationName: string;
}

class StatefulNurseryServer {
  trays = new Map<string, TrayState>();
  events = new Map<string, StoredEvent>();
  eventOrder: string[] = [];
  startedBatches = new Map<string, { labelCode: string; batchId: string }>();
  photos: { id: string; batchId: string; kind: string }[] = [];
  signedIn = true;
  recentSownId = "0193a6f0-0000-7000-8000-000000000901";

  constructor() {
    this.trays.set(tray1Id, {
      id: tray1Id,
      labelCode: "C000001",
      batchId: batch1Id,
      traceabilityCode: "B000001",
      plantId: plant1Id,
      commonName: "Lavender",
      variety: "Hidcote",
      quantity: 35,
      locationId: bench1Id,
      locationName: "Greenhouse 1, Bench A",
    });
    this.trays.set(tray2Id, {
      id: tray2Id,
      labelCode: "C000002",
      batchId: batch2Id,
      traceabilityCode: "B000002",
      plantId: plant2Id,
      commonName: "Rosemary",
      variety: null,
      quantity: 16,
      locationId: bench1Id,
      locationName: "Greenhouse 1, Bench A",
    });
  }

  trayResponse(tray: TrayState) {
    return {
      id: tray.id,
      labelCode: tray.labelCode,
      kind: "Tray",
      contents: [
        {
          batchId: tray.batchId,
          traceabilityCode: tray.traceabilityCode,
          plantId: tray.plantId,
          commonName: tray.commonName,
          variety: tray.variety,
          quantity: tray.quantity,
          source: "SeedLot",
          notCounted: false,
          rough: false,
          costMissing: false,
          purpose: "ForSale",
        },
      ],
      locationId: tray.locationId,
      locationName: tray.locationName,
      potSizeId: null,
      potSizeName: null,
      stage: "Growing",
      stageSince: "2026-11-01T09:00:00Z",
      startedAt: "2026-10-01T09:00:00Z",
    };
  }

  trayByLabel(label: string) {
    return [...this.trays.values()].find(
      (t) => t.labelCode.toLowerCase() === label.toLowerCase(),
    );
  }

  handlePost(
    pathname: string,
    searchParams: URLSearchParams,
    body: Record<string, unknown> | null,
  ): { status: number; json: unknown } {
    if (pathname === "/api/account/sign-in/password") {
      this.signedIn = true;
      return { status: 204, json: null };
    }
    if (!this.signedIn) {
      return { status: 401, json: {} };
    }

    if (pathname === "/api/batches" && body) {
      const eventId = String(body.eventId);
      const existing = this.startedBatches.get(eventId);
      if (existing) {
        return {
          status: 200,
          json: {
            eventId,
            batchId: existing.batchId,
            labelCode: existing.labelCode,
          },
        };
      }
      const nextNum = 10 + this.startedBatches.size;
      const created = {
        labelCode: `C0000${nextNum}`,
        batchId: `0193a6f0-0000-7000-8000-000000000b${nextNum}`,
      };
      this.startedBatches.set(eventId, created);
      this.eventOrder.push(`batches:${eventId}`);
      return {
        status: 201,
        json: {
          eventId,
          batchId: created.batchId,
          labelCode: created.labelCode,
        },
      };
    }

    const photoMatch = /^\/api\/batches\/([^/]+)\/photos$/.exec(pathname);
    if (photoMatch) {
      const photo = {
        id: `0193a6f0-0000-7000-8000-00000000f${String(this.photos.length + 1).padStart(3, "0")}`,
        batchId: photoMatch[1],
        kind: searchParams.get("kind") ?? "Growing",
      };
      this.photos.push(photo);
      return {
        status: 201,
        json: {
          id: photo.id,
          kind: photo.kind,
          takenAt: "2026-12-25T09:00:00Z",
          day: 10,
          stage: "Growing",
          canRemove: true,
          canBeAsked: false,
        },
      };
    }

    const containerMatch = /^\/api\/containers\/([^/]+)\/([^/]+)$/.exec(
      pathname,
    );
    if (containerMatch && body) {
      const [, containerId, action] = containerMatch;
      const tray = this.trays.get(containerId);
      if (!tray) return { status: 404, json: {} };
      const eventId = String(body.eventId);
      const occurredAt = String(body.occurredAt ?? new Date().toISOString());

      if (this.events.has(eventId)) {
        return { status: 200, json: { eventId } };
      }

      if (action === "losses") {
        const qty = Number(body.quantity ?? 0);
        if (qty > tray.quantity) {
          return { status: 409, json: { problem: "BelowZero" } };
        }
        tray.quantity -= qty;
        this.events.set(eventId, {
          eventId,
          url: pathname,
          type: "Lost",
          containerId,
          quantityChange: -qty,
          occurredAt,
          undone: false,
          details: { reason: body.reason },
        });
        this.eventOrder.push(`losses:${eventId}`);
        return { status: 201, json: { eventId } };
      }

      if (action === "count") {
        const counted = Number(body.counted ?? 0);
        const delta = counted - tray.quantity;
        tray.quantity = counted;
        this.events.set(eventId, {
          eventId,
          url: pathname,
          type: "StockCounted",
          containerId,
          quantityChange: delta,
          occurredAt,
          undone: false,
          details: { counted },
        });
        this.eventOrder.push(`count:${eventId}`);
        return { status: 201, json: { eventId } };
      }

      if (action === "move") {
        const locationId = String(body.locationId ?? "");
        const prevLocationId = tray.locationId;
        const prevLocationName = tray.locationName;
        const place = places.find((p) => p.id === locationId);
        if (!place) return { status: 400, json: {} };
        tray.locationId = place.id;
        tray.locationName = place.path;
        this.events.set(eventId, {
          eventId,
          url: pathname,
          type: "Moved",
          containerId,
          quantityChange: 0,
          occurredAt,
          undone: false,
          details: { locationId, prevLocationId, prevLocationName },
        });
        this.eventOrder.push(`move:${eventId}`);
        return { status: 201, json: { eventId } };
      }
    }

    const undoMatch = /^\/api\/events\/([^/]+)\/correct$/.exec(pathname);
    if (undoMatch && body) {
      const targetId = undoMatch[1];
      const eventId = String(body.eventId);
      if (this.events.has(eventId)) {
        return { status: 200, json: { eventId } };
      }
      const original = this.events.get(targetId);
      if (!original) {
        return { status: 404, json: {} };
      }
      if (original.undone) {
        return { status: 409, json: { problem: "AlreadyCorrected" } };
      }
      original.undone = true;
      const tray = original.containerId
        ? this.trays.get(original.containerId)
        : undefined;
      if (tray) {
        if (original.type === "Lost") {
          tray.quantity -= original.quantityChange;
        } else if (original.type === "Moved") {
          tray.locationId = String(original.details.prevLocationId);
          tray.locationName = String(original.details.prevLocationName);
        }
      }
      this.events.set(eventId, {
        eventId,
        url: pathname,
        type: "Corrected",
        containerId: original.containerId,
        quantityChange: -original.quantityChange,
        occurredAt: String(body.occurredAt ?? new Date().toISOString()),
        undone: false,
        correctsEventId: targetId,
        details: {},
      });
      this.eventOrder.push(`undo:${targetId}`);
      return { status: 201, json: { eventId } };
    }

    return { status: 200, json: {} };
  }

  handleGet(pathname: string): { status: number; json: unknown } {
    if (pathname === "/api/setup/status") {
      return { status: 200, json: { needsSetup: false } };
    }
    if (pathname === "/api/account/people") {
      return {
        status: 200,
        json: [
          {
            id: staffUser.id,
            name: staffUser.name,
            nameOnly: false,
            hasPassword: true,
            pictureAt: null,
          },
        ],
      };
    }
    if (pathname === "/api/account/external") {
      return { status: 200, json: { enabled: false, name: null } };
    }
    if (pathname === "/api/account/sign-in-mode") {
      return { status: 200, json: { level: "Password", benchNeedsPin: true } };
    }
    if (pathname === "/api/account/me") {
      return this.signedIn
        ? { status: 200, json: staffUser }
        : { status: 401, json: {} };
    }
    if (pathname === "/api/bench/people") {
      return { status: 200, json: null };
    }
    if (!this.signedIn) {
      return { status: 401, json: {} };
    }

    if (pathname === "/api/settings/features") {
      return {
        status: 200,
        json: ["BatchPhotos", "TraySales", "Passports"].map((feature) => ({
          feature,
          on: true,
        })),
      };
    }
    if (pathname === "/api/locations") {
      return { status: 200, json: places };
    }
    if (pathname === "/api/containers/active") {
      return {
        status: 200,
        json: [...this.trays.values()].map((t) => this.trayResponse(t)),
      };
    }
    if (pathname === "/api/events/recent") {
      const recentLosses = [...this.events.values()]
        .filter((e) => e.type === "Lost" && !e.undone && e.containerId)
        .reverse()
        .map((e) => {
          const tray = this.trays.get(e.containerId!)!;
          return {
            id: e.eventId,
            type: "Lost",
            occurredAt: e.occurredAt,
            containerId: tray.id,
            labelCode: tray.labelCode,
            containerKind: "Tray",
            locationId: tray.locationId,
            locationName: tray.locationName,
            potSizeId: null,
            potSizeName: null,
            details: e.details,
            recordedBy: staffUser.name,
            lines: [
              {
                containerId: tray.id,
                batchId: tray.batchId,
                quantityChange: e.quantityChange,
                plantId: tray.plantId,
                commonName: tray.commonName,
                variety: tray.variety,
                source: "SeedLot",
                sourceReference: "LOT-2",
                supplierId: null,
                originCountry: "GB",
              },
            ],
          };
        });
      return {
        status: 200,
        json: [
          ...recentLosses,
          {
            id: this.recentSownId,
            type: "Sown",
            occurredAt: "2026-12-20T09:00:00Z",
            containerId: tray1Id,
            labelCode: "C000001",
            containerKind: "Tray",
            locationId: bench1Id,
            locationName: "Greenhouse 1, Bench A",
            potSizeId: null,
            potSizeName: null,
            details: {},
            recordedBy: staffUser.name,
            lines: [
              {
                containerId: tray1Id,
                batchId: batch1Id,
                quantityChange: 40,
                plantId: plant1Id,
                commonName: "Lavender",
                variety: "Hidcote",
                source: "SeedLot",
                sourceReference: "LOT-1",
                supplierId: null,
                originCountry: "GB",
              },
            ],
          },
        ],
      };
    }
    const byLabel = /^\/api\/containers\/by-label\/([^/]+)$/.exec(pathname);
    if (byLabel) {
      const tray = this.trayByLabel(decodeURIComponent(byLabel[1]));
      return tray
        ? { status: 200, json: this.trayResponse(tray) }
        : { status: 404, json: {} };
    }
    const photosMatch = /^\/api\/batches\/([^/]+)\/photos$/.exec(pathname);
    if (photosMatch) {
      return {
        status: 200,
        json: this.photos
          .filter((p) => p.batchId === photosMatch[1])
          .map((p) => ({
            id: p.id,
            kind: p.kind,
            takenAt: "2026-12-25T09:00:00Z",
            day: 10,
            stage: "Growing",
            canRemove: true,
            canBeAsked: false,
          })),
      };
    }
    if (pathname.startsWith("/api/batch-photos/")) {
      return { status: 200, json: null };
    }

    return { status: 200, json: [] };
  }
}

type FaultHook = (
  route: Route,
  info: {
    method: string;
    pathname: string;
    body: Record<string, unknown> | null;
  },
) => Promise<boolean> | boolean;

async function attachServer(
  context: BrowserContext,
  server: StatefulNurseryServer,
  onRequest?: FaultHook,
) {
  await context.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    let body: Record<string, unknown> | null = null;
    if (method === "POST") {
      try {
        body = request.postDataJSON() as Record<string, unknown>;
      } catch {
        body = null;
      }
    }

    if (
      onRequest &&
      (await onRequest(route, { method, pathname: url.pathname, body }))
    ) {
      return;
    }

    if (url.pathname.startsWith("/api/batch-photos/")) {
      await route.fulfill({
        status: 200,
        contentType: "image/png",
        body: Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
          "base64",
        ),
      });
      return;
    }

    const res =
      method === "POST"
        ? server.handlePost(url.pathname, url.searchParams, body)
        : server.handleGet(url.pathname);

    if (res.status === 204) {
      await route.fulfill({ status: 204, body: "" });
    } else {
      await route.fulfill({ status: res.status, json: res.json });
    }
  });
}

async function openReadyHome(page: Page) {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: `Hello, ${staffUser.name}` }),
  ).toBeVisible();
  await page.waitForFunction(() =>
    (localStorage.getItem("hortiplanner.containers") ?? "").includes("C000001"),
  );
}

async function openTray(page: Page, label: string, timeout?: number) {
  await page.getByLabel("Scan a label").fill(label);
  await page.getByRole("button", { name: "Open this label" }).click();
  await expect(page.getByRole("heading", { name: label })).toBeVisible(
    timeout ? { timeout } : undefined,
  );
}

async function openTrayAction(page: Page, name: string) {
  const action = page.getByRole("button", { name, exact: true });
  if (!(await action.isVisible())) {
    const more = page.getByRole("button", { name: /^More actions/ });
    if (await more.isVisible()) {
      await more.click();
    }
  }
  await action.click();
}

async function setQuantity(page: Page, value: number) {
  const typeButton = page.getByRole("button", {
    name: "Type a number instead",
    exact: true,
  });
  if (await typeButton.isVisible()) {
    await typeButton.click();
  }
  await page.locator(".stepper input").fill(String(value));
}

test("no signal queues work in FIFO order so later work never overtakes waiting work (SW-11)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  let offline = false;
  await attachServer(context, server, async (route, { method, pathname }) => {
    if (
      offline &&
      (method === "POST" || pathname.startsWith("/api/containers/by-label/"))
    ) {
      await route.abort();
      return true;
    }
    return false;
  });

  await openReadyHome(page);

  // Offline: count C000001 to 85 (up from 35).
  offline = true;
  await openTray(page, "C000001");
  await openTrayAction(page, "Count");
  await setQuantity(page, 85);
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByTestId("waiting")).toContainText("1 thing is waiting");

  // Still offline when opening C000001 (sees projected 85); signal returns right before recording Lost 51.
  await openTray(page, "C000001");
  await openTrayAction(page, "Lost");
  await setQuantity(page, 51);
  offline = false;
  await page.getByRole("button", { name: "Pest", exact: true }).click();

  await expect(page.getByRole("status").first()).toContainText(
    "Lost 51 Lavender 'Hidcote' (Pest).",
  );
  await expect(page.getByTestId("waiting")).toHaveCount(0);

  // Server applied count 85 first, then loss 51 -> 34 remaining, zero refusals.
  expect(server.trays.get(tray1Id)!.quantity).toBe(34);
  expect(server.eventOrder.map((e) => e.split(":")[0])).toEqual([
    "count",
    "losses",
  ]);
});

function createHangGate() {
  const waiters: (() => void)[] = [];
  return {
    wait: () => new Promise<void>((resolve) => waiters.push(resolve)),
    releaseAll: () => {
      while (waiters.length > 0) {
        waiters.pop()!();
      }
    },
  };
}

test("closing the app mid-save keeps work on the waiting list and sends it once on reopen (SW-01)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  const hang = createHangGate();
  let hangLosses = true;
  let heldRequests = 0;

  await attachServer(context, server, async (route, { method, pathname }) => {
    if (hangLosses && method === "POST" && pathname.endsWith("/losses")) {
      heldRequests += 1;
      await hang.wait();
      await route.abort().catch(() => {});
      return true;
    }
    return false;
  });

  try {
    await openReadyHome(page);
    await openTray(page, "C000002");
    await openTrayAction(page, "Lost");
    await page
      .getByRole("button", { name: "Damping off", exact: true })
      .click();

    // Immediately shows Saving… and persists the work in localStorage before the reply arrives.
    await expect(page.getByRole("status")).toHaveText("Saving…");
    await expect.poll(() => heldRequests).toBe(1);
    const storedCount = await page.evaluate((uid) => {
      const raw = JSON.parse(
        localStorage.getItem(`hortiplanner.queue.${uid}`) ?? "{}",
      ) as { waiting?: unknown[] };
      return raw.waiting?.length ?? 0;
    }, staffUser.id);
    expect(storedCount).toBe(1);

    // Close the app completely while the POST is hanging.
    hangLosses = false;
    await page.close();
    hang.releaseAll();

    // Reopen the app with the signal back: the saved loss sends once and reaches the server.
    const reopened = await context.newPage();
    await reopened.goto("/");
    await expect(
      reopened.getByRole("heading", { name: `Hello, ${staffUser.name}` }),
    ).toBeVisible();
    await expect
      .poll(() => server.trays.get(tray2Id)!.quantity, { timeout: 10_000 })
      .toBe(15);
    await expect(reopened.getByTestId("waiting")).toHaveCount(0);
    expect(
      server.eventOrder.filter((e) => e.startsWith("losses:")),
    ).toHaveLength(1);
  } finally {
    hang.releaseAll();
  }
});

test("hanging boot, tray open and save each fall back after their time limits and sync cleanly (SW-02, UD-04)", async ({
  context,
  page,
}) => {
  test.setTimeout(60_000);
  const server = new StatefulNurseryServer();
  const hang = createHangGate();
  let hangAll = false;

  await attachServer(context, server, async (route, { pathname }) => {
    if (
      hangAll &&
      (pathname === "/api/account/me" ||
        pathname === "/api/bench/people" ||
        pathname.startsWith("/api/containers/by-label/") ||
        pathname.endsWith("/losses"))
    ) {
      await hang.wait();
      await route.abort().catch(() => {});
      return true;
    }
    return false;
  });

  try {
    await openReadyHome(page);

    // Now everything hangs: reopen the app, open a cached tray, and save a loss.
    hangAll = true;
    await page.reload();
    await expect(
      page.getByRole("heading", { name: `Hello, ${staffUser.name}` }),
    ).toBeVisible({ timeout: 9_000 });

    await openTray(page, "C000002", 9_000);
    await expect(page.getByText("last saw it")).toBeVisible({ timeout: 9_000 });

    await openTrayAction(page, "Lost");
    await page
      .getByRole("button", { name: "Damping off", exact: true })
      .click();
    await expect(page.getByRole("status")).toHaveText("Saving…");

    // After the save timeout (~10 s), the loss is safely queued on Home.
    await expect(page.getByTestId("waiting")).toContainText(
      "1 thing is waiting",
      { timeout: 16_000 },
    );

    // Signal returns: the queued loss is delivered once, by Send now or by itself if it goes before anyone can press.
    hangAll = false;
    hang.releaseAll();
    await page
      .getByRole("button", { name: "Send now" })
      .click({ timeout: 2_000 })
      .catch(() => {});
    await expect(page.getByTestId("waiting")).toHaveCount(0);
    expect(server.trays.get(tray2Id)!.quantity).toBe(15);
  } finally {
    hangAll = false;
    hang.releaseAll();
  }
});

test("a 502 server restart keeps the remembered person and lets offline recording continue (SW-07, UD-02)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  let badGateway = false;
  let bad502Losses = 0;

  await attachServer(context, server, async (route, { method, pathname }) => {
    if (badGateway) {
      if (method === "POST" && pathname.endsWith("/losses")) {
        bad502Losses += 1;
      }
      await route.fulfill({ status: 502, body: "Bad gateway" });
      return true;
    }
    return false;
  });

  await openReadyHome(page);

  // Server restarts (502 on every /api call) and the phone reloads.
  badGateway = true;
  await page.reload();
  await expect(
    page.getByRole("heading", { name: `Hello, ${staffUser.name}` }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("hortiplanner.me")),
  ).not.toBeNull();
  await expect(page.getByTestId("offline")).toBeVisible();

  // Staff can still open a cached tray and record a loss while the server is restarting.
  await openTray(page, "C000002");
  await openTrayAction(page, "Lost");
  await page.getByRole("button", { name: "Frost", exact: true }).click();
  await expect(page.getByTestId("waiting")).toContainText("1 thing is waiting");
  await expect.poll(() => bad502Losses).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("button", { name: "Send now" })).toBeEnabled();

  // Server comes back: Send now stores the loss cleanly.
  badGateway = false;
  await page.getByRole("button", { name: "Send now" }).click();
  await expect(page.getByTestId("waiting")).toHaveCount(0);
  expect(server.trays.get(tray2Id)!.quantity).toBe(15);
});

test("Undo pressed while waiting work is actively sending queues a server undo behind it (SW-03)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  let mode: "abort" | "hold" | "normal" = "abort";
  let abortedLosses = 0;
  let releaseLoss!: () => void;
  let markLossStarted!: () => void;
  const lossStarted = new Promise<void>((r) => (markLossStarted = r));

  await attachServer(context, server, async (route, { method, pathname }) => {
    if (method === "POST" && pathname.endsWith("/losses")) {
      if (mode === "abort") {
        abortedLosses += 1;
        await route.abort();
        return true;
      }
      if (mode === "hold") {
        markLossStarted();
        await new Promise<void>((go) => (releaseLoss = go));
        return false; // Let server store 201 after Undo was tapped.
      }
    }
    return false;
  });

  await openReadyHome(page);
  await openTray(page, "C000002");
  await openTrayAction(page, "Lost");
  await page.getByRole("button", { name: "Pest", exact: true }).click();
  await expect(page.getByTestId("waiting")).toContainText("1 thing is waiting");
  await expect.poll(() => abortedLosses).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("button", { name: "Send now" })).toBeEnabled();

  // Sending starts and the POST is held open; staff press Undo mid-flight.
  mode = "hold";
  await page.getByRole("button", { name: "Send now" }).click();
  await lossStarted;

  await page.locator(".done").getByRole("button", { name: "Undo" }).click();
  mode = "normal";
  releaseLoss();

  await expect(page.getByRole("status").first()).toContainText("Undone:");
  await expect(page.getByTestId("waiting")).toHaveCount(0);

  // Server stored the loss and then the queued undo -> Rosemary is back at 16!
  expect(server.trays.get(tray2Id)!.quantity).toBe(16);
  expect(server.eventOrder.map((e) => e.split(":")[0])).toEqual([
    "losses",
    "undo",
  ]);
});

test("a reply lost after the server stored the work never creates a duplicate (SW-01, SW-02, SW-04)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  let dropFirstLossReply = true;
  let holdLossesOffline = false;
  let dropFirstBatchReply = true;
  let lossPosts = 0;
  let batchPosts = 0;

  await attachServer(
    context,
    server,
    async (route, { method, pathname, body }) => {
      if (method === "POST" && pathname.endsWith("/losses")) {
        lossPosts += 1;
        if (dropFirstLossReply) {
          dropFirstLossReply = false;
          holdLossesOffline = true;
          // Server stores the loss, then the connection drops before the browser sees the 201!
          const stored = server.handlePost(
            pathname,
            new URLSearchParams(),
            body,
          );
          expect(stored.status).toBe(201);
          await route.abort("failed");
          return true;
        }
        if (holdLossesOffline) {
          await route.abort("failed");
          return true;
        }
      }
      if (method === "POST" && pathname === "/api/batches") {
        batchPosts += 1;
        if (dropFirstBatchReply) {
          dropFirstBatchReply = false;
          const stored = server.handlePost(
            pathname,
            new URLSearchParams(),
            body,
          );
          expect(stored.status).toBe(201);
          await route.abort("failed");
          return true;
        }
      }
      return false;
    },
  );

  await openReadyHome(page);

  // 1. Tray loss: server stores it, reply is lost, client queues and resends the same eventId.
  await openTray(page, "C000002");
  await openTrayAction(page, "Lost");
  await page.getByRole("button", { name: "Damping off", exact: true }).click();
  await expect(page.getByTestId("waiting")).toContainText("1 thing is waiting");
  expect(server.trays.get(tray2Id)!.quantity).toBe(15);

  // Let Home's automatic return-to-home retry finish while still offline, then reconnect and Send now.
  await expect.poll(() => lossPosts).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("button", { name: "Send now" })).toBeEnabled();
  holdLossesOffline = false;
  await page.getByRole("button", { name: "Send now" }).click();
  await expect(page.getByTestId("waiting")).toHaveCount(0);
  expect(lossPosts).toBeGreaterThanOrEqual(3);
  expect(server.trays.get(tray2Id)!.quantity).toBe(15);

  // 2. "Do it again" on a recent batch: server stores it, reply is lost, retrying sends the same eventId.
  const showAllRecent = page.getByRole("button", {
    name: "Show more recent work",
  });
  if (await showAllRecent.isVisible()) await showAllRecent.click();
  const againButton = page
    .locator(".card.recent")
    .filter({ hasText: "Lavender" })
    .getByRole("button", { name: /Do it again/ });
  await againButton.click();
  await expect(page.getByRole("alert")).toContainText(
    "can't reach Hortiplanner",
  );
  expect(server.startedBatches.size).toBe(1);

  await againButton.click();
  await expect(page.locator(".done")).toContainText("Again: Sowed 40 Lavender");
  expect(batchPosts).toBe(2);
  expect(server.startedBatches.size).toBe(1);
});

test("Do it again disables and shows Saving… on a slow signal so two taps start one batch (SW-04)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  let releaseBatch!: () => void;
  let batchStarted!: () => void;
  const started = new Promise<void>((r) => (batchStarted = r));

  await attachServer(context, server, async (_route, { method, pathname }) => {
    if (method === "POST" && pathname === "/api/batches") {
      batchStarted();
      await new Promise<void>((go) => (releaseBatch = go));
    }
    return false;
  });

  await openReadyHome(page);
  const again = page.getByRole("button", { name: /Do it again/ }).first();
  await again.click();
  await started;

  const savingBtn = page.getByRole("button", { name: /Saving…/ });
  await expect(savingBtn).toBeDisabled();
  releaseBatch();

  await expect(page.locator(".done")).toContainText("Again: Sowed 40 Lavender");
  expect(server.startedBatches.size).toBe(1);
});

test("session ending mid-save keeps the work and explains it on Sign in, then sends on sign-in (SW-08)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  await attachServer(context, server);
  await openReadyHome(page);
  await openTray(page, "C000002");
  await openTrayAction(page, "Lost");

  // Session expires just before staff tap the reason.
  server.signedIn = false;
  await page.getByRole("button", { name: "Damping off", exact: true }).click();

  await expect(page.getByRole("status")).toContainText(
    "You've been signed out. 1 thing you recorded is kept and will send when you sign in.",
  );

  // Waiting work recorded by an unknown person uses neutral wording instead of saying "you recorded".
  await page.evaluate(() => {
    localStorage.setItem(
      "hortiplanner.queue.other-unknown-id",
      JSON.stringify({
        waiting: [
          {
            request: {
              url: "/api/containers/other/losses",
              body: { eventId: "other-1", occurredAt: "2026-12-25T09:00:00Z" },
            },
            description: "Lost 1 Sage",
          },
        ],
        failed: [],
      }),
    );
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "hortiplanner.queue.other-unknown-id",
      }),
    );
  });
  await expect(
    page.getByText(
      "1 thing recorded earlier is kept on this device and will send when the person who recorded it signs in.",
    ),
  ).toBeVisible();
  await page.evaluate(() => {
    localStorage.removeItem("hortiplanner.queue.other-unknown-id");
  });

  // Sign back in as Alex Green: the kept loss sends automatically.
  await page.getByRole("button", { name: staffUser.name }).click();
  await page.getByLabel("Password").fill("review-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(
    page.getByRole("heading", { name: `Hello, ${staffUser.name}` }),
  ).toBeVisible();
  await expect
    .poll(() => server.trays.get(tray2Id)!.quantity, { timeout: 10_000 })
    .toBe(15);
  await expect(page.getByTestId("waiting")).toHaveCount(0);
});

test("refused queued work clears the done card instead of showing failed and done together (SW-12)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  let offline = true;
  let abortedPosts = 0;
  await attachServer(context, server, async (route, { method }) => {
    if (offline && method === "POST") {
      abortedPosts += 1;
      await route.abort();
      return true;
    }
    return false;
  });

  await openReadyHome(page);
  await openTray(page, "C000002");
  await openTrayAction(page, "Lost");
  // Record loss of 10 while offline, then shrink server stock so the flush is refused BelowZero.
  await setQuantity(page, 10);
  await page.getByRole("button", { name: "Pest", exact: true }).click();
  await expect(page.locator(".done")).toContainText(
    "Saved on this device for now.",
  );
  await expect.poll(() => abortedPosts).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("button", { name: "Send now" })).toBeEnabled();

  server.trays.get(tray2Id)!.quantity = 2;
  offline = false;
  await page.getByRole("button", { name: "Send now" }).click();

  await expect(page.getByRole("alert")).toContainText(
    "This couldn't be saved:",
  );
  await expect(page.locator(".done")).toHaveCount(0);
  expect(server.trays.get(tray2Id)!.quantity).toBe(2);
});

test("a repeated 500 on one tray lets other trays send and sets the failing item aside after 3 tries (SW-13)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  let mode: "abort" | "fail-tray2" = "abort";
  let abortedLosses = 0;
  let tray2ServerErrors = 0;

  await attachServer(context, server, async (route, { method, pathname }) => {
    if (method === "POST") {
      if (mode === "abort") {
        abortedLosses += 1;
        await route.abort();
        return true;
      }
      if (
        mode === "fail-tray2" &&
        pathname.endsWith("/losses") &&
        pathname.includes(tray2Id)
      ) {
        tray2ServerErrors += 1;
        await route.fulfill({ status: 500, body: "Internal error" });
        return true;
      }
    }
    return false;
  });

  await openReadyHome(page);
  for (const label of ["C000002", "C000001"]) {
    await openTray(page, label);
    await openTrayAction(page, "Lost");
    await page.getByRole("button", { name: "Pest", exact: true }).click();
    await expect(page.getByTestId("waiting")).toBeVisible();
  }
  // Queue a second action on C000002 so we also prove the waiting-behind-failed banner (item 13).
  await openTray(page, "C000002");
  await openTrayAction(page, "Move");
  await page
    .getByRole("button", { name: "Greenhouse 1, Bench B", exact: true })
    .click();
  await expect(page.getByTestId("waiting")).toContainText(
    "3 things are waiting",
  );
  // Wait for Home's automatic return-to-home retry to settle while still offline.
  await expect.poll(() => abortedLosses).toBeGreaterThanOrEqual(5);
  await expect(page.getByRole("button", { name: "Send now" })).toBeEnabled();

  mode = "fail-tray2";
  // First Send now: C000002 loss hits 500 (1/3), C000001 is NOT blocked and succeeds immediately,
  // while C000002's move waits behind its failing loss.
  await page.getByRole("button", { name: "Send now" }).click();
  await expect.poll(() => server.trays.get(tray1Id)!.quantity).toBe(34);
  await expect(page.getByTestId("waiting")).toContainText(
    "2 things are waiting",
  );

  // Two more tries: C000002 loss hits 500 each time and moves to failed with Try again. The app also tries by itself,
  // so Send now is only pressed while it's there.
  await expect(async () => {
    if (tray2ServerErrors < 3) {
      await page
        .getByRole("button", { name: "Send now" })
        .click({ timeout: 1_000 })
        .catch(() => {});
    }
    expect(tray2ServerErrors).toBe(3);
  }).toPass({ timeout: 20_000 });

  await expect(page.getByTestId("waiting")).toContainText(
    "1 thing is waiting behind work that couldn't be saved. Use Try again or Forget it below to let it send.",
  );
  await expect(page.getByRole("alert")).toContainText(
    "This couldn't be saved:",
  );
  await expect(
    page.getByRole("button", { name: "Try again", exact: true }),
  ).toBeVisible();
  expect(tray2ServerErrors).toBe(3);
  expect(server.trays.get(tray2Id)!.quantity).toBe(16);
});

test("a photo taken without a signal stays on screen across tab switches and extra photos until it saves (SW-14)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  let photoMode: "abort" | "401" | "ok" = "abort";
  const tinyPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );

  await attachServer(context, server, async (route, { method, pathname }) => {
    if (method === "POST" && pathname.endsWith("/photos")) {
      if (photoMode === "abort") {
        await route.abort();
        return true;
      }
      if (photoMode === "401") {
        await route.fulfill({ status: 401, body: "" });
        return true;
      }
    }
    if (photoMode === "401" && pathname === "/api/account/me") {
      await route.fulfill({ status: 401, body: "" });
      return true;
    }
    return false;
  });

  await openReadyHome(page);
  await openTray(page, "C000001");
  const photoInput = page.locator(".batch-photo-add input[type=file]").first();
  await photoInput.setInputFiles({
    name: "tray-1.png",
    mimeType: "image/png",
    buffer: tinyPng,
  });

  await expect(page.locator(".pending-photo")).toHaveCount(1);
  await expect(page.locator(".pending-photo").first()).toContainText(
    "This photo of the plants hasn't been saved yet.",
  );
  await expect(page.locator(".pending-photo .problem").first()).toContainText(
    "try again once you have a signal",
  );

  // Switching tabs on the tray keeps the unsaved photo intact.
  await page.getByRole("button", { name: "About this plant" }).click();
  await page.getByRole("button", { name: "Overview" }).click();
  await expect(page.locator(".pending-photo")).toHaveCount(1);

  // Adding a second unsaved photo keeps BOTH photos instead of wiping the first.
  await photoInput.setInputFiles({
    name: "tray-2.png",
    mimeType: "image/png",
    buffer: tinyPng,
  });
  await expect(page.locator(".pending-photo")).toHaveCount(2);
  expect(server.photos).toHaveLength(0);

  // If shrinkPhoto throws (for example when object URL creation fails), the error is caught without losing unsaved photos.
  await page.evaluate(() => {
    const original = URL.createObjectURL;
    let tripped = false;
    URL.createObjectURL = (...args: Parameters<typeof URL.createObjectURL>) => {
      if (!tripped) {
        tripped = true;
        URL.createObjectURL = original;
        throw new Error("Simulated shrinkPhoto failure");
      }
      return original(...args);
    };
  });
  await photoInput.setInputFiles({
    name: "corrupt.jpg",
    mimeType: "image/jpeg",
    buffer: tinyPng,
  });
  await expect(page.locator("p.problem").last()).toContainText(
    "That photo couldn't be read",
  );
  await expect(page.locator(".pending-photo")).toHaveCount(2);

  // Leaving the tray shows an unsaved-photo notice on Record work with a button back to the tray.
  await page.getByRole("button", { name: /^Back to / }).click();
  await expect(page.getByTestId("unsaved-photos")).toContainText(
    "2 photos haven't been saved yet.",
  );
  await page.getByRole("button", { name: "Open C000001" }).click();
  await expect(page.locator(".pending-photo")).toHaveCount(2);

  // Signal returns: retrying saves both photos.
  photoMode = "ok";
  await page
    .locator(".pending-photo")
    .first()
    .getByRole("button", { name: "Try again" })
    .click();
  await expect(page.locator(".pending-photo")).toHaveCount(1);
  await page
    .locator(".pending-photo")
    .first()
    .getByRole("button", { name: "Try again" })
    .click();
  await expect(page.locator(".pending-photo")).toHaveCount(0);
  expect(server.photos).toHaveLength(2);

  // A 401 while saving a photo leads to Sign in without discarding the unsaved photo.
  photoMode = "401";
  await photoInput.setInputFiles({
    name: "tray-3.png",
    mimeType: "image/png",
    buffer: tinyPng,
  });
  await expect(
    page.getByRole("heading", { name: "Who's signing in?" }),
  ).toBeVisible();
});

test("recording for an earlier day shows the banner on action screens and the date in the confirmation (UD-03)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  await attachServer(context, server);
  await openReadyHome(page);
  await openTray(page, "C000001");

  // Today: action screen has no earlier-day strip.
  await openTrayAction(page, "Lost");
  await expect(page.locator(".work-day.earlier")).toHaveCount(0);
  await page.getByRole("button", { name: /^Back to / }).click();

  // Switch to Yesterday: action screen shows the blue strip with Change, and confirmation says dated yesterday.
  await page.getByRole("button", { name: "Change", exact: true }).click();
  await page.getByRole("button", { name: "Yesterday", exact: true }).click();
  await openTrayAction(page, "Lost");
  await expect(page.locator(".work-day.earlier")).toContainText(
    "Recording for yesterday",
  );
  await expect(
    page.locator(".work-day.earlier").getByRole("button", { name: "Change" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Damping off", exact: true }).click();
  await expect(page.locator(".done")).toContainText(
    "Lost 1 Lavender 'Hidcote' (Damping off), dated yesterday.",
  );
  expect(server.trays.get(tray1Id)!.quantity).toBe(34);
});

test("finishing Move trays replaces any stale Undo on Home with the move summary and Undo (U4)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  await attachServer(context, server);
  await openReadyHome(page);

  // Record a loss first so Home shows its confirmation and Undo.
  await openTray(page, "C000002");
  await openTrayAction(page, "Lost");
  await page.getByRole("button", { name: "Damping off", exact: true }).click();
  await expect(page.locator(".done")).toContainText(
    "Lost 1 Rosemary (Damping off).",
  );
  expect(server.trays.get(tray2Id)!.quantity).toBe(15);

  // Now open + New -> Move trays, move C000001 to Bench B, and finish.
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "New" })
    .click();
  await page.getByRole("menuitem", { name: /Move trays/ }).click();
  await page.locator("select").first().selectOption(bench2Id);
  await page.getByLabel(/Scan/).fill("C000001");
  await page.getByRole("button", { name: "Move it", exact: true }).click();
  await expect(
    page.getByText("Moved 1 tray to Greenhouse 1, Bench B"),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Finished moving", exact: true })
    .click();

  // Home no longer shows the older Rosemary loss; it shows the move summary, destination button, and Undo.
  await expect(page.locator(".done")).toContainText(
    "Moved 1 tray to Greenhouse 1, Bench B.",
  );
  await expect(page.locator(".done")).not.toContainText("Rosemary");
  await expect(
    page
      .locator(".done")
      .getByRole("button", { name: /See the trays at Greenhouse 1, Bench B/ }),
  ).toBeVisible();
  expect(server.trays.get(tray1Id)!.locationId).toBe(bench2Id);

  // Pressing Undo undoes the move, NOT the older Rosemary loss!
  await page.locator(".done").getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("status").first()).toContainText(
    "Undone: Moved 1 tray to Greenhouse 1, Bench B.",
  );
  expect(server.trays.get(tray1Id)!.locationId).toBe(bench1Id);
  expect(server.trays.get(tray2Id)!.quantity).toBe(15);
});

test("Undo after closing the app mid-save still queues a server undo for work the server stored (SW-01, SW-03)", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  const hang = createHangGate();
  let mode: "storeAndHang" | "abortPosts" | "normal" = "storeAndHang";
  let held = 0;
  let abortedPosts = 0;

  await attachServer(
    context,
    server,
    async (route, { method, pathname, body }) => {
      if (method === "POST" && pathname.endsWith("/losses")) {
        if (mode === "storeAndHang") {
          held += 1;
          // Server commits the loss, then the reply hangs until the phone closes the app.
          const stored = server.handlePost(
            pathname,
            new URLSearchParams(),
            body,
          );
          expect(stored.status).toBe(201);
          await hang.wait();
          await route.abort().catch(() => {});
          return true;
        }
        if (mode === "abortPosts") {
          abortedPosts += 1;
          await route.abort("failed");
          return true;
        }
      }
      if (
        mode === "abortPosts" &&
        method === "POST" &&
        pathname.endsWith("/correct")
      ) {
        abortedPosts += 1;
        await route.abort("failed");
        return true;
      }
      return false;
    },
  );

  try {
    await openReadyHome(page);
    await openTray(page, "C000002");
    await openTrayAction(page, "Lost");
    await page
      .getByRole("button", { name: "Damping off", exact: true })
      .click();

    await expect(page.getByRole("status")).toHaveText("Saving…");
    await expect.poll(() => held).toBe(1);
    expect(server.trays.get(tray2Id)!.quantity).toBe(15);

    // attempted is persisted on disk BEFORE the reply arrives, so closing mid-save preserves it.
    const attemptedOnDisk = await page.evaluate((uid) => {
      const raw = JSON.parse(
        localStorage.getItem(`hortiplanner.queue.${uid}`) ?? "{}",
      ) as { waiting?: { attempted?: boolean }[] };
      return raw.waiting?.[0]?.attempted === true;
    }, staffUser.id);
    expect(attemptedOnDisk).toBe(true);

    // Close the app while POST is still hanging, then reopen while POSTs briefly fail
    // so the loss is still waiting on the phone (sendingEventId === null) while Recent shows it.
    mode = "abortPosts";
    await page.close();
    hang.releaseAll();

    const reopened = await context.newPage();
    reopened.on("dialog", (dialog) => dialog.accept());
    await reopened.goto("/");
    await expect(
      reopened.getByRole("heading", { name: `Hello, ${staffUser.name}` }),
    ).toBeVisible();
    await expect(reopened.getByTestId("waiting")).toContainText(
      "1 thing is waiting",
    );
    await expect.poll(() => abortedPosts).toBeGreaterThanOrEqual(1);
    await expect(
      reopened.getByRole("button", { name: "Send now" }),
    ).toBeEnabled();

    // Press Undo on the loss from Recent while it is still in the phone's waiting list.
    const undoBtn = reopened
      .locator(".card.recent")
      .filter({ hasText: "Rosemary" })
      .first()
      .getByRole("button", { name: "Undo" });
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();

    // Undo is queued behind the loss (NOT dropped locally while leaving the server at 15!).
    await expect(reopened.getByTestId("waiting")).toContainText(
      "2 things are waiting",
    );
    await expect(
      reopened.getByRole("button", { name: "Send now" }),
    ).toBeEnabled();

    // Signal returns: Send now replays the loss idempotently and then applies the server undo.
    mode = "normal";
    await reopened.getByRole("button", { name: "Send now" }).click();
    await expect(reopened.getByTestId("waiting")).toHaveCount(0);
    expect(server.trays.get(tray2Id)!.quantity).toBe(16);
    expect(server.eventOrder.map((e) => e.split(":")[0])).toEqual([
      "losses",
      "undo",
    ]);
  } finally {
    mode = "normal";
    hang.releaseAll();
  }
});

test("leaving the screen mid-save moves a 409 refusal into This couldn't be saved instead of losing it", async ({
  context,
  page,
}) => {
  const server = new StatefulNurseryServer();
  const hang = createHangGate();
  let mode: "holdRefuse" | "inlineRefuse" | "normal" = "holdRefuse";
  let held = 0;

  await attachServer(context, server, async (route, { method, pathname }) => {
    if (method === "POST" && pathname.endsWith("/losses")) {
      if (mode === "holdRefuse") {
        held += 1;
        await hang.wait();
        await route.fulfill({
          status: 409,
          json: { problem: "BelowZero" },
        });
        return true;
      }
      if (mode === "inlineRefuse") {
        await route.fulfill({
          status: 409,
          json: { problem: "BelowZero" },
        });
        return true;
      }
    }
    return false;
  });

  try {
    await openReadyHome(page);
    await openTray(page, "C000002");
    await openTrayAction(page, "Lost");
    await page
      .getByRole("button", { name: "Damping off", exact: true })
      .click();

    await expect(page.getByRole("status")).toHaveText("Saving…");
    await expect.poll(() => held).toBe(1);

    // Leave the Lost screen and return to Home while the save is still in flight.
    await page.getByRole("button", { name: "Back" }).first().click();
    await page.getByRole("button", { name: "Back" }).first().click();
    await expect(
      page.getByRole("heading", { name: `Hello, ${staffUser.name}` }),
    ).toBeVisible();

    // Server now refuses with 409 BelowZero: Home shows it in "This couldn't be saved".
    hang.releaseAll();
    const failedAlert = page
      .getByRole("alert")
      .filter({ hasText: "This couldn't be saved:" });
    await expect(failedAlert).toBeVisible();
    await expect(failedAlert).toContainText("Lost 1 Rosemary (Damping off).");
    await expect(failedAlert).toContainText("There aren't that many here");
    await expect(page.getByTestId("waiting")).toHaveCount(0);

    // Dismiss it, then verify staying on the Lost screen shows a 409 inline without duplicating it in failed.
    await failedAlert.getByRole("button", { name: "Forget it" }).click();
    await expect(failedAlert).toHaveCount(0);

    mode = "inlineRefuse";
    await openTray(page, "C000002");
    await openTrayAction(page, "Lost");
    await page
      .getByRole("button", { name: "Damping off", exact: true })
      .click();
    await expect(page.getByRole("alert")).toContainText(
      "There aren't that many here",
    );

    await page.getByRole("button", { name: "Back" }).first().click();
    await page.getByRole("button", { name: "Back" }).first().click();
    await expect(
      page.getByRole("alert").filter({ hasText: "This couldn't be saved:" }),
    ).toHaveCount(0);
  } finally {
    mode = "normal";
    hang.releaseAll();
  }
});
