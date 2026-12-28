import { type Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/**
 * End-to-end proof for Batch E (GitHub #242):
 * A new owner starts from an empty copy, sets up the nursery through the
 * "Get your nursery ready" card (including stopping and coming back),
 * adds a supplier inline inside Purchases, sows from Seed store, germinates,
 * pricks out with leftovers reported, marks ready and sells the first batch —
 * on both a phone (390x844) and a desktop (1440x900).
 *
 * When E2E_LIVE_URL is set, this runs against a live empty Hortiplanner server
 * with zero API mocks. Otherwise it runs against a faithful stateful mock API
 * so the shared Playwright database stays clean for owner.spec.ts.
 */

const liveUrl = process.env.E2E_LIVE_URL ?? "";
const setupCode = process.env.E2E_SETUP_CODE ?? "e2e-setup-code";

async function installStatefulEmptyNursery(page: Page) {
  let setupDone = false;
  let dismissed = false;
  let passportsOn = true;
  const nursery: Record<string, unknown> = {
    name: "",
    address: "",
    phone: null,
    email: null,
    website: null,
    registrationNumber: null,
    authorisationRenewsOn: null,
    vatNumber: null,
    hasLogo: false,
    vatRegistered: false,
    paymentTermsDays: 30,
    countNotForNurserySpending: false,
    sellsTradeOrDistance: null,
  };
  const locations: Array<{
    id: string;
    name: string;
    kind: string;
    parentId: string | null;
    archived: boolean;
    path: string;
    labelCode: string;
    photoIds: string[];
    askablePhotoIds: string[];
    lastUsedAt: string | null;
  }> = [];
  const potSizes: Array<{
    id: string;
    name: string;
    quantityInStock: number | null;
    archived: boolean;
    estimated: boolean;
  }> = [];
  const suppliers: Array<{
    id: string;
    name: string;
    archived: boolean;
    hasLogo: boolean;
    purchaseCount: number;
  }> = [];
  const plants: Array<{
    id: string;
    commonName: string;
    variety: string | null;
    botanicalName: string | null;
    archived: boolean;
    hasPhoto: boolean;
    prices: Array<{ potSizeId: string; price: number }>;
    vatBand: string;
  }> = [];
  const purchases: Array<Record<string, unknown>> = [];
  const seedStock: Array<Record<string, unknown>> = [];
  const containers: Array<{
    id: string;
    labelCode: string;
    kind: string;
    trays: number | null;
    cellsPerTray: number | null;
    cellsUsed: number | null;
    locationId: string | null;
    locationName: string | null;
    potSizeId: string | null;
    potSizeName: string | null;
    stage: string;
    stageSince: string | null;
    startedAt: string;
    contents: Array<{
      batchId: string;
      traceabilityCode: string;
      plantId: string;
      commonName: string;
      variety: string | null;
      botanicalName: string | null;
      quantity: number;
      source: string;
      notCounted: boolean;
      rough: boolean;
      purpose: string;
    }>;
  }> = [];
  const recent: Array<Record<string, unknown>> = [];
  const containerHistory: Record<string, Array<Record<string, unknown>>> = {};
  let seq = 1;
  const nextId = () =>
    `0193a6f0-0000-7000-8000-${String(seq++).padStart(12, "0")}`;

  const allFeatures = [
    "Climate",
    "PlacesMap",
    "Passports",
    "MotherPlants",
    "Jobs",
    "Invoices",
    "Purchases",
    "BatchPhotos",
    "Assistant",
    "Costs",
    "TraySales",
    "BenchStations",
  ];

  const pathOf = (id: string | null): string => {
    if (!id) return "";
    const loc = locations.find((l) => l.id === id);
    if (!loc) return "";
    const parent = loc.parentId
      ? locations.find((l) => l.id === loc.parentId)
      : undefined;
    return parent && parent.kind !== "Site"
      ? `${pathOf(parent.id)}, ${loc.name}`
      : loc.name;
  };

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, json: body });

    if (path === "/api/setup/status") {
      return json({
        needsSetup: !setupDone,
        setupCodeConfigured: !setupDone,
      });
    }
    if (path === "/api/setup/complete-with-password" && method === "POST") {
      const body = req.postDataJSON() as { token?: string };
      if (body.token !== setupCode) {
        return json({ problem: "WrongSetupCode" }, 403);
      }
      setupDone = true;
      return route.fulfill({ status: 204 });
    }
    if (!setupDone) {
      return route.fulfill({ status: 401 });
    }
    if (path === "/api/account/me") {
      return json({
        id: "owner-1",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      });
    }
    if (path === "/api/getting-started") {
      const nurseryDetailsDone =
        Boolean(String(nursery.name ?? "").trim()) &&
        Boolean(String(nursery.address ?? "").trim());
      const passportsDecided =
        !passportsOn ||
        Boolean(String(nursery.registrationNumber ?? "").trim()) ||
        nursery.sellsTradeOrDistance === false;
      const placesDone = locations.some(
        (l) => !l.archived && l.kind !== "Site",
      );
      const potSizesDone = potSizes.some((p) => !p.archived);
      const stockStarted =
        purchases.length > 0 ||
        seedStock.length > 0 ||
        containers.length > 0 ||
        plants.some((p) => !p.archived);
      const firstBatchDone = containers.length > 0;
      return json({
        dismissed,
        steps: {
          nurseryDetailsDone,
          passportsDecided,
          placesDone,
          potSizesDone,
          stockStarted,
          firstBatchDone,
          nurseryName: String(nursery.name ?? "") || null,
          address: String(nursery.address ?? "") || null,
          registrationNumber: String(nursery.registrationNumber ?? "") || null,
          passportsOn,
          sellsTradeOrDistance: nursery.sellsTradeOrDistance ?? null,
        },
      });
    }
    if (path === "/api/getting-started/dismiss" && method === "POST") {
      dismissed = true;
      return route.fulfill({ status: 204 });
    }
    if (path === "/api/settings/nursery") {
      if (method === "PUT") {
        Object.assign(nursery, req.postDataJSON());
        return route.fulfill({ status: 204 });
      }
      return json(nursery);
    }
    if (path === "/api/settings/features") {
      return json(
        allFeatures.map((feature) => ({
          feature,
          on: feature === "Passports" ? passportsOn : true,
        })),
      );
    }
    if (path === "/api/settings/features/Passports" && method === "PUT") {
      const body = req.postDataJSON() as { on: boolean };
      passportsOn = body.on;
      return route.fulfill({ status: 204 });
    }
    if (path === "/api/settings/vat-rates") {
      return json({ vatRegistered: false, standard: 20, reduced: 5 });
    }
    if (path === "/api/locations/several" && method === "POST") {
      const body = req.postDataJSON() as {
        kind: string;
        parentId: string | null;
        prefix: string;
        from: number;
        to: number;
      };
      const ids: string[] = [];
      for (let i = body.from; i <= body.to; i++) {
        const id = nextId();
        const loc = {
          id,
          name: `${body.prefix} ${i}`,
          kind: body.kind,
          parentId: body.parentId ?? null,
          archived: false,
          path: "",
          labelCode: `P${String(locations.length + 1).padStart(4, "0")}`,
          photoIds: [],
          askablePhotoIds: [],
          lastUsedAt: null,
        };
        locations.push(loc);
        loc.path = pathOf(id);
        ids.push(id);
      }
      return json({ ids }, 201);
    }
    if (path === "/api/locations") {
      if (method === "POST") {
        const body = req.postDataJSON() as {
          name: string;
          kind: string;
          parentId: string | null;
        };
        const id = nextId();
        const loc = {
          id,
          name: body.name,
          kind: body.kind,
          parentId: body.parentId ?? null,
          archived: false,
          path: "",
          labelCode: `P${String(locations.length + 1).padStart(4, "0")}`,
          photoIds: [],
          askablePhotoIds: [],
          lastUsedAt: null,
        };
        locations.push(loc);
        loc.path = pathOf(id);
        return json({ id }, 201);
      }
      return json(locations);
    }
    if (path === "/api/pot-sizes") {
      if (method === "POST") {
        const body = req.postDataJSON() as { name: string };
        const id = nextId();
        potSizes.push({
          id,
          name: body.name,
          quantityInStock: null,
          archived: false,
          estimated: false,
        });
        return json({ id }, 201);
      }
      return json(potSizes);
    }
    if (path === "/api/suppliers") {
      if (method === "POST") {
        const body = req.postDataJSON() as { name: string };
        const id = nextId();
        suppliers.push({
          id,
          name: body.name,
          archived: false,
          hasLogo: false,
          purchaseCount: 0,
        });
        return json({ id }, 201);
      }
      return json(suppliers);
    }
    if (path === "/api/plants") {
      if (method === "POST") {
        const body = req.postDataJSON() as {
          commonName: string;
          variety?: string | null;
          botanicalName?: string | null;
        };
        const id = nextId();
        plants.push({
          id,
          commonName: body.commonName,
          variety: body.variety ?? null,
          botanicalName: body.botanicalName ?? null,
          archived: false,
          hasPhoto: false,
          prices: [],
          vatBand: "Standard",
        });
        return json({ id }, 201);
      }
      return json(plants);
    }
    if (path === "/api/species/search") {
      return json([]);
    }
    if (path === "/api/purchases") {
      if (method === "POST") {
        const body = req.postDataJSON() as {
          supplierId: string;
          purchasedOn: string;
          reference?: string | null;
          lines: Array<{
            description: string;
            quantity: number;
            netCost: number;
            vat: number;
            kind: string;
            plantId?: string | null;
          }>;
        };
        const id = nextId();
        const supplier = suppliers.find((s) => s.id === body.supplierId);
        const createdLines = body.lines.map((line) => {
          const lineId = nextId();
          let stockId: string | null = null;
          if (line.kind === "Seed") {
            stockId = nextId();
            seedStock.push({
              id: stockId,
              description: line.description,
              plantId: line.plantId ?? null,
              plantName: null,
              unit: "Packets",
              initialAmount: line.quantity,
              remainingAmount: line.quantity,
              remainingUncertain: false,
              status: "Held",
              supplierId: body.supplierId,
              supplierName: supplier?.name ?? null,
              purchaseId: id,
              purchaseLineId: lineId,
              originCountry: "GB",
              hasValidPassport: false,
              ownSavedSeed: false,
              sowBy: null,
              sourceReference: null,
              seedsPerPacket: null,
              packetSays: null,
              photoIds: [],
              notes: null,
            });
          }
          return {
            id: lineId,
            description: line.description,
            quantity: line.quantity,
            netCost: line.netCost,
            vat: line.vat,
            kind: line.kind,
            notForNursery: false,
            batchCount: 0,
            seedStockId: stockId,
          };
        });
        const record = {
          id,
          supplierId: body.supplierId,
          supplierName: supplier?.name ?? "",
          purchasedOn: body.purchasedOn,
          reference: body.reference ?? null,
          notes: null,
          paidOn: null,
          voided: false,
          netTotal: body.lines.reduce((s, l) => s + Number(l.netCost), 0),
          vatTotal: body.lines.reduce((s, l) => s + Number(l.vat), 0),
          supplierHasLogo: false,
          receiptIds: [],
          receipts: [],
          lines: createdLines,
        };
        purchases.push(record);
        return json({ id }, 201);
      }
      return json(purchases);
    }
    const purchaseMatch = path.match(/^\/api\/purchases\/([^/]+)$/);
    if (purchaseMatch) {
      const found = purchases.find((p) => p.id === purchaseMatch[1]);
      return found ? json(found) : route.fulfill({ status: 404 });
    }
    if (path === "/api/seed-stock") {
      return json(seedStock);
    }
    const stockMatch = path.match(/^\/api\/seed-stock\/([^/]+)$/);
    if (stockMatch) {
      const found = seedStock.find((s) => s.id === stockMatch[1]);
      return found
        ? json({ item: found, sowings: [], adjustments: [] })
        : route.fulfill({ status: 404 });
    }
    if (path === "/api/batches" && method === "POST") {
      const body = req.postDataJSON() as {
        eventId: string;
        plantId: string;
        source: string;
        quantity: number;
        containerKind: string;
        locationId?: string | null;
        potSizeId?: string | null;
        trays?: number | null;
        cellsPerTray?: number | null;
        purpose?: string;
        startingStage?: string | null;
        startDateUnknown?: boolean;
      };
      const plant = plants.find((p) => p.id === body.plantId);
      const labelCode = `C${String(containers.length + 1).padStart(6, "0")}`;
      const batchId = nextId();
      const containerId = nextId();
      const stage =
        body.startingStage ?? (body.source === "SeedLot" ? "Sown" : "Growing");
      const nowIso = new Date().toISOString();
      const startType =
        body.source === "SeedLot"
          ? "Sown"
          : body.source === "BoughtIn"
            ? "Received"
            : "CuttingsTaken";
      const details = {
        ...(body.startingStage ? { startingStage: body.startingStage } : {}),
        ...(body.startDateUnknown ? { startDateUnknown: true } : {}),
      };
      const cont = {
        id: containerId,
        labelCode,
        kind: body.containerKind,
        trays: body.trays ?? null,
        cellsPerTray: body.cellsPerTray ?? null,
        cellsUsed: body.quantity,
        locationId: body.locationId ?? null,
        locationName: pathOf(body.locationId ?? null) || null,
        potSizeId: body.potSizeId ?? null,
        potSizeName:
          potSizes.find((p) => p.id === body.potSizeId)?.name ?? null,
        stage,
        stageSince: body.startDateUnknown ? null : nowIso,
        startedAt: nowIso,
        contents: [
          {
            batchId,
            traceabilityCode: `B${String(containers.length + 1).padStart(6, "0")}`,
            plantId: body.plantId,
            commonName: plant?.commonName ?? "Plant",
            variety: plant?.variety ?? null,
            botanicalName: plant?.botanicalName ?? null,
            quantity: body.quantity,
            source: body.source,
            notCounted: false,
            rough: false,
            purpose: body.purpose ?? "ForSale",
          },
        ],
      };
      containers.push(cont);
      containerHistory[containerId] = [
        {
          eventId: body.eventId,
          type: startType,
          occurredAt: nowIso,
          recordedBy: "Sam Fielding",
          quantity: body.quantity,
          locationName: cont.locationName,
          potSizeName: cont.potSizeName,
          details,
          undone: false,
        },
      ];
      recent.unshift({
        id: body.eventId,
        type: startType,
        occurredAt: nowIso,
        containerId,
        labelCode,
        locationId: cont.locationId,
        locationName: cont.locationName,
        recordedBy: "Sam Fielding",
        details,
        lines: cont.contents.map((c) => ({
          batchId: c.batchId,
          plantId: c.plantId,
          commonName: c.commonName,
          variety: c.variety,
          quantityChange: c.quantity,
          source: c.source,
          originCountry: "GB",
        })),
      });
      return json(
        {
          eventId: body.eventId,
          batchId,
          containerId,
          labelCode,
        },
        201,
      );
    }
    if (path === "/api/containers" || path === "/api/containers/active") {
      return json(
        containers.filter((c) => c.contents.some((l) => l.quantity > 0)),
      );
    }
    const byLabel = path.match(/^\/api\/containers\/by-label\/([^/]+)$/);
    if (byLabel) {
      const found = containers.find(
        (c) => c.labelCode.toLowerCase() === byLabel[1].toLowerCase(),
      );
      return found ? json(found) : route.fulfill({ status: 404 });
    }
    const contAction = path.match(
      /^\/api\/containers\/([^/]+)\/(germinated|transfer|ready|sold|events|holds|history)$/,
    );
    if (contAction) {
      const [, id, action] = contAction;
      const cont = containers.find((c) => c.id === id);
      if (!cont) return route.fulfill({ status: 404 });
      if (action === "history") return json(containerHistory[id] ?? []);
      if (action === "events" || action === "holds") return json([]);
      const body = req.postDataJSON() as Record<string, unknown>;
      if (action === "germinated") {
        cont.stage = "Germinated";
        return json({ eventId: body.eventId ?? nextId() }, 201);
      }
      if (action === "transfer") {
        const qty = Number(body.quantity ?? 0);
        const line = cont.contents[0];
        line.quantity = Math.max(0, line.quantity - qty);
        const newLabel = `C${String(containers.length + 1).padStart(6, "0")}`;
        const newId = nextId();
        containers.push({
          ...cont,
          id: newId,
          labelCode: newLabel,
          kind: String(body.containerKind ?? "Tray"),
          stage: "Growing",
          contents: [{ ...line, quantity: qty }],
        });
        return json(
          {
            eventId: body.eventId ?? nextId(),
            containerId: newId,
            labelCode: newLabel,
          },
          201,
        );
      }
      if (action === "ready") {
        cont.stage = "Ready";
        return json({ eventId: body.eventId ?? nextId() }, 201);
      }
      if (action === "sold") {
        const qty = Number(body.quantity ?? 0);
        const line = cont.contents[0];
        line.quantity = Math.max(0, line.quantity - qty);
        if (line.quantity === 0) cont.stage = "Sold";
        return json({ eventId: body.eventId ?? nextId() }, 201);
      }
    }
    if (path === "/api/production") {
      return json(
        containers
          .filter((c) => c.contents.some((l) => l.quantity > 0))
          .map((c) => ({
            containerId: c.id,
            labelCode: c.labelCode,
            batchId: c.contents[0].batchId,
            traceabilityCode: c.contents[0].traceabilityCode,
            plantId: c.contents[0].plantId,
            commonName: c.contents[0].commonName,
            variety: c.contents[0].variety,
            botanicalName: c.contents[0].botanicalName,
            quantity: c.contents[0].quantity,
            stage: c.stage,
            stageSince: c.stageSince,
            locationId: c.locationId,
            locationName: c.locationName,
            potSizeName: c.potSizeName,
            supplierName: null,
            hasPhoto: false,
            notCounted: false,
            purpose: c.contents[0].purpose,
            containerKind: c.kind,
          })),
      );
    }
    if (path === "/api/events/recent") {
      return json(recent);
    }
    if (path === "/api/bench/people") return json(null);
    if (path === "/api/backups/status")
      return json({ known: true, healthy: true });
    if (path === "/api/assistant/status")
      return json({ canAsk: false, setUp: false });
    if (path === "/api/resolve") return json({ items: [] });
    if (path === "/api/alerts") return json([]);
    if (path === "/api/jobs/due") return json([]);
    if (path === "/api/nursery/overview") {
      return json({
        plantsGrowing: containers.reduce(
          (s, c) => s + c.contents.reduce((a, b) => a + b.quantity, 0),
          0,
        ),
        activeTrays: containers.filter((c) =>
          c.contents.some((l) => l.quantity > 0),
        ).length,
        readyTrays: containers.filter(
          (c) => c.stage === "Ready" && c.contents.some((l) => l.quantity > 0),
        ).length,
        owedToSuppliers: purchases.reduce(
          (s, p) => s + Number(p.netTotal ?? 0) + Number(p.vatTotal ?? 0),
          0,
        ),
      });
    }
    return json([]);
  });
}

for (const formFactor of [
  { name: "phone", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
] as const) {
  test(`empty nursery to first sold batch on ${formFactor.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: formFactor.width,
      height: formFactor.height,
    });
    page.on("dialog", (d) => void d.accept());

    if (!liveUrl) {
      await installStatefulEmptyNursery(page);
    }

    const base = liveUrl || "/";
    await page.goto(base);

    // 1. Setup screen: plain intro, where to find the setup code, wrong code rejected, valid setup succeeds.
    await expect(
      page.getByRole("heading", { name: "Set up Hortiplanner" }),
    ).toBeVisible();
    await expect(page.getByLabel("Setup code")).toHaveAccessibleDescription(
      /ask the person who installed it/,
    );

    await page.getByLabel("Setup code").fill("wrong-code");
    await page.getByLabel("Your name").fill("Sam Fielding");
    await page.getByLabel(/Password/).fill("nursery-pass-2026");
    await page.getByRole("button", { name: "Use this password" }).click();
    await expect(page.getByRole("alert")).toHaveText(
      "That setup code isn't right.",
    );

    await page.getByLabel("Setup code").fill(setupCode);
    await page.getByRole("button", { name: "Use this password" }).click();
    await expect(
      page.getByRole("heading", { name: "Get your nursery ready" }),
    ).toBeVisible();
    await expect(page.getByText("0 of 6 done")).toBeVisible();

    // Check zero horizontal overflow on Record work with the card open.
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);

    // 2. Step 1: Nursery name & address
    await page.getByLabel("Nursery name").fill("Meadowbrook Nursery");
    await page.getByLabel("Address").fill("1 Lane, Bakewell, DE45 1AA");
    await page.getByRole("button", { name: "Save name and address" }).click();
    await expect(page.getByText("1 of 6 done")).toBeVisible();

    // 3. Step 2: Plant passports
    await page
      .getByRole("button", { name: "Yes, one or more of these" })
      .click();
    await page.getByLabel("APHA registration number").fill("GB 123456");
    await page
      .getByRole("button", { name: "Save registration number" })
      .click();
    await expect(page.getByText("2 of 6 done")).toBeVisible();

    // 4. Step 3: Places + benches in one go
    await page.getByLabel("Site name").fill("Main nursery");
    await page.getByLabel("First growing area").fill("Greenhouse 1");
    await page.getByLabel(/Number of benches inside it/).fill("2");
    await page.getByRole("button", { name: "Save places" }).click();
    await expect(page.getByText("3 of 6 done")).toBeVisible();

    // 5. Step 4: Pot sizes
    await page.getByRole("checkbox", { name: "9cm", exact: true }).check();
    await page.getByRole("checkbox", { name: "2L", exact: true }).check();
    await page.getByRole("button", { name: "Add chosen pot sizes" }).click();
    await expect(page.getByText("4 of 6 done")).toBeVisible();

    // Stop and come back (reload): progress is derived from real records, step 5 is ready.
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Get your nursery ready" }),
    ).toBeVisible();
    await expect(page.getByText("4 of 6 done")).toBeVisible();

    // The scan box below the card takes the keyboard at a desk, without scrolling the page down past the card.
    if (!(await page.evaluate(() => matchMedia("(pointer: coarse)").matches))) {
      await expect(page.getByLabel("Scan a label")).toBeFocused();
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    // 6. Step 5: Add a supplier invoice -> inline add supplier (never leaving Purchases) + U13 unit price check
    await page.getByRole("button", { name: "Add a supplier invoice" }).click();
    await expect(
      page.getByRole("heading", { name: "Add a supplier invoice" }),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Add a new supplier/ })
      .first()
      .click();
    const dialog = page.locator("dialog[open]");
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/Supplier name/i).fill("Larkspur Seeds");
    await dialog.getByRole("button", { name: "Add Larkspur Seeds" }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(
      page.getByText("Cost of all of these, before VAT (£)"),
    ).toBeVisible();
    await page.locator('[data-field="description"]').fill("Foxglove seed");
    await page.locator('[data-field="quantity"]').fill("2");
    await page.locator('[data-field="net"]').fill("6.00");
    await expect(page.getByText("That's £3.00 each before VAT.")).toBeVisible();
    await page.getByRole("button", { name: "Seed", exact: true }).click();

    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(
      page.getByRole("listitem").filter({
        hasText: /2\s+Foxglove seed, £6\.00 altogether, which is £3\.00 each/,
      }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Save supplier invoice" }).click();
    await expect(
      page.getByRole("heading", { name: "Larkspur Seeds" }),
    ).toBeVisible();

    // Return to Record work -> 5 of 6 done!
    if (formFactor.name === "phone") {
      await page.getByRole("button", { name: "Record", exact: true }).click();
    } else {
      await page.getByRole("button", { name: "Record work" }).first().click();
    }
    await expect(page.getByText("5 of 6 done")).toBeVisible();

    // 7. Step 6: Start your first batch from Seed store
    await page.getByRole("button", { name: "Start your first batch" }).click();
    await expect(
      page.getByRole("heading", { name: "Where is this batch from?" }),
    ).toBeVisible();

    await page.getByRole("button", { name: /Sow from Seed store/ }).click();
    await page.getByRole("button", { name: /Foxglove/i }).click();

    // Match/create plant Foxglove cleanly inline
    const searchBox = page.getByLabel("What are you planting?");
    await searchBox.fill("Foxglove");
    await page
      .getByRole("button", { name: "Not listed? Add it by hand" })
      .click();
    await page.getByRole("button", { name: "Next", exact: true }).click();

    // Step 2: Counted 40 in 1 seed tray
    await page
      .getByRole("button", { name: "I counted them", exact: true })
      .click();
    await page.getByRole("button", { name: "Type a number instead" }).click();
    await page.locator('.stepper input[type="number"]').fill("40");
    const seedTraysBtn = page.getByRole("button", {
      name: "Seed trays",
      exact: true,
    });
    if (await seedTraysBtn.isVisible().catch(() => false)) {
      await seedTraysBtn.click();
    }
    await page.getByRole("button", { name: "Next", exact: true }).click();

    // Step 3 (from Seed store skips or goes straight to photos/place) -> keep pressing Next/Skip until Place
    for (let i = 0; i < 3; i++) {
      const placeSelect = page
        .locator("label", { hasText: /^Place\b/ })
        .locator("select");
      if (await placeSelect.isVisible().catch(() => false)) break;
      const skipPhotos = page.getByRole("button", { name: /Skip photos/i });
      if (await skipPhotos.isVisible().catch(() => false)) {
        await skipPhotos.click();
      } else {
        await page.getByRole("button", { name: "Next", exact: true }).click();
      }
    }

    // J-12: Place starts on "Not set" until chosen
    const placeSelect = page
      .locator("label", { hasText: /^Place\b/ })
      .locator("select");
    await expect(placeSelect).toHaveValue("");
    const benchOption = await placeSelect
      .locator("option", { hasText: /Bench 1/ })
      .getAttribute("value");
    expect(benchOption).toBeTruthy();
    await placeSelect.selectOption(benchOption!);
    await page.getByRole("button", { name: "Next", exact: true }).click();

    await page
      .getByRole("button", { name: /Start batch|Start this batch/i })
      .click();

    // Card disappears automatically once all 6 steps are done, showing completion banner!
    await expect(
      page.getByRole("heading", { name: "Get your nursery ready" }),
    ).toBeHidden();
    await expect(page.getByText(/You're ready\./)).toBeVisible();

    // 8. Open C000001 -> check U24 plant-name-first heading -> Germinate -> Prick out -> Ready -> Sold!
    const openTrayBtn = page.getByRole("button", { name: /Open C000001/i });
    if (await openTrayBtn.isVisible().catch(() => false)) {
      await openTrayBtn.click();
    } else {
      await page.getByLabel(/Scan a label|Label code/i).fill("C000001");
      await page.getByRole("button", { name: "Open this label" }).click();
    }

    const trayHeading = page.locator("h1");
    await expect(trayHeading).toContainText("Foxglove");
    await expect(trayHeading).toContainText("C000001");

    async function openTrayAction(actionName: string) {
      const btn = page.getByRole("button", { name: actionName, exact: true });
      if (!(await btn.isVisible().catch(() => false))) {
        const moreBtn = page.getByRole("button", {
          name: /^More actions/,
        });
        if (await moreBtn.isVisible().catch(() => false)) {
          await moreBtn.click();
        }
      }
      await btn.click();
    }

    // Germinate (returns to Record work with confirmation banner)
    await openTrayAction("Germinated");
    await expect(
      page.getByRole("status").filter({ hasText: /C000001 germinated/i }),
    ).toBeVisible();

    // Re-open C000001, then Prick out 30 of 40 (leaving 10!)
    await page.getByLabel(/Scan a label|Label code/i).fill("C000001");
    await page.getByRole("button", { name: "Open this label" }).click();
    await expect(page.locator("h1")).toContainText("C000001");
    await openTrayAction("Prick out");
    await page.getByRole("button", { name: "Type a number instead" }).click();
    await page.locator('.stepper input[type="number"]').fill("30");
    await page.getByRole("button", { name: "40", exact: true }).click();
    await page
      .getByRole("button", { name: "Finish with this tray size" })
      .click();
    await page.getByRole("button", { name: "Done", exact: true }).click();
    await expect(page.getByText(/10 are still in C000001\./)).toBeVisible();
    await expect(page.getByText(/New label: C000002\./)).toBeVisible();

    // Open C000002 -> Ready -> Sold 30 at £3.50 -> batch sold!
    await page.getByLabel(/Scan a label|Label code/i).fill("C000002");
    await page.getByRole("button", { name: "Open this label" }).click();
    await expect(page.locator("h1")).toContainText("C000002");
    await openTrayAction("Ready");
    await expect(
      page.getByRole("status").filter({ hasText: /C000002 marked ready/i }),
    ).toBeVisible();

    await page.getByLabel(/Scan a label|Label code/i).fill("C000002");
    await page.getByRole("button", { name: "Open this label" }).click();
    await expect(page.locator("h1")).toContainText("C000002");
    await openTrayAction("Sold");
    await page.getByRole("button", { name: "Type a number instead" }).click();
    await page.locator('.stepper input[type="number"]').fill("30");
    const priceInput = page.getByLabel(/Price for each one/i);
    if (await priceInput.isVisible().catch(() => false)) {
      await priceInput.fill("3.50");
    }
    await page.getByRole("button", { name: "Record the sale" }).click();
    await expect(
      page.getByText(/Recorded 30 Foxglove as sold\./i),
    ).toBeVisible();

    // 9. Cover "Plants I'm already growing" with "I don't know" start date:
    //    never shows "Today" pre-selected, records unknown start date honestly in history with no age tag.
    await page.locator('button[aria-label="+ New"]:visible').first().click();
    await page.getByRole("menuitem", { name: /Batch/ }).click();
    await page
      .getByRole("button", { name: /Plants I'm already growing/ })
      .click();
    await page.getByLabel("What are you planting?").fill("Rosemary");
    await page
      .getByRole("button", { name: "Not listed? Add it by hand" })
      .click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page
      .getByRole("button", { name: "Ready to sell", exact: true })
      .click();
    await page.getByRole("button", { name: "Next", exact: true }).click();

    await expect(
      page.getByText("Roughly when were the cuttings taken?"),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Today", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Next", exact: true }),
    ).toBeDisabled();
    await page
      .getByRole("button", { name: "I don't know", exact: true })
      .click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.getByRole("button", { name: /Skip photos/i }).click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByText("Not known (put in today)")).toBeVisible();
    await page
      .getByRole("button", { name: /Start batch|Start this batch/i })
      .click();

    const openExistingBtn = page.getByRole("button", { name: /Open C000003/i });
    if (await openExistingBtn.isVisible().catch(() => false)) {
      await openExistingBtn.click();
    } else {
      await page.getByLabel(/Scan a label|Label code/i).fill("C000003");
      await page.getByRole("button", { name: "Open this label" }).click();
    }
    await expect(page.locator("h1")).toContainText("Rosemary");
    await expect(page.locator(".tray-header .tags")).toContainText("Ready");
    await expect(page.locator(".tray-header .tags")).not.toContainText(
      /for today|for 0 days/i,
    );
    await page.getByRole("button", { name: /^History\b/ }).click();
    await expect(page.getByText(/start date not known/i)).toBeVisible();
  });
}

if (!liveUrl) {
  test("two owners on one browser tab keep supplier invoice drafts separate and clear on sign-out", async ({
    page,
  }) => {
    let signedInAs: "owner-a" | "owner-b" | null = "owner-a";
    const users = {
      "owner-a": {
        id: "owner-a",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "owner-b": {
        id: "owner-b",
        name: "Pat Rivers",
        isOwner: true,
        isTeam: false,
      },
    };
    await page.route("**/api/**", async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      const path = url.pathname;
      const method = req.method();
      const json = (data: unknown, status = 200) =>
        route.fulfill({
          status,
          contentType: "application/json",
          body: JSON.stringify(data),
        });

      if (path === "/api/setup/status") {
        return json({ needsSetup: false, setupCodeConfigured: false });
      }
      if (path === "/api/bench/people") {
        return json(null);
      }
      if (path === "/api/backups/status") {
        return json({ known: true, healthy: true });
      }
      if (path === "/api/assistant/status") {
        return json({ canAsk: false, setUp: false });
      }
      if (path === "/api/account/me") {
        return signedInAs
          ? json(users[signedInAs])
          : route.fulfill({ status: 401 });
      }
      if (path === "/api/account/sign-out" && method === "POST") {
        signedInAs = null;
        return route.fulfill({ status: 204 });
      }
      if (path === "/api/account/people") {
        return json([
          {
            id: "owner-a",
            name: "Sam Fielding",
            hasPassword: true,
            hasPasskey: false,
          },
          {
            id: "owner-b",
            name: "Pat Rivers",
            hasPassword: true,
            hasPasskey: false,
          },
        ]);
      }
      if (path === "/api/account/external") {
        return json({ enabled: false, name: null });
      }
      if (path === "/api/account/sign-in-mode") {
        return json({ level: "Strict" });
      }
      if (path === "/api/account/sign-in/password" && method === "POST") {
        const body = req.postDataJSON() as { userId: "owner-a" | "owner-b" };
        signedInAs = body.userId;
        return route.fulfill({ status: 204 });
      }
      if (path === "/api/settings/features") {
        return json([{ feature: "Purchases", on: true }]);
      }
      if (path === "/api/getting-started") {
        return json({ dismissed: true, steps: null });
      }
      if (path === "/api/settings/vat-rates") {
        return json({ vatRegistered: false, standard: 20, reduced: 5 });
      }
      if (path === "/api/suppliers") {
        return json([
          {
            id: "sup-1",
            name: "Hillside Seeds",
            archived: false,
            hasLogo: false,
            purchaseCount: 0,
          },
        ]);
      }
      if (path === "/api/needs") {
        return json({ count: 0, urgent: 0 });
      }
      if (path === "/api/resolve") {
        return json({ total: 0, items: [] });
      }
      return json([]);
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator('button[aria-label="+ New"]:visible').first().click();
    await page.getByRole("menuitem", { name: /Supplier invoice/ }).click();
    await page.getByLabel("Invoice reference").fill("OWNER-A-PRIVATE");

    // Sign out as Owner A (clears purchase drafts on this tab)
    await page
      .getByRole("button", { name: /Your account, signed in as Sam Fielding/ })
      .click();
    await page.getByRole("button", { name: "Sign out" }).click();

    // Sign in as Owner B on the exact same browser tab
    await page.getByRole("button", { name: /Pat Rivers/ }).click();
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();

    await page.locator('button[aria-label="+ New"]:visible').first().click();
    await page.getByRole("menuitem", { name: /Supplier invoice/ }).click();
    await expect(page.getByText(/unfinished supplier invoice/i)).toHaveCount(0);
    await expect(page.getByLabel("Invoice reference")).toHaveValue("");
  });
}
