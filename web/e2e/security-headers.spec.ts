// These tests share one nursery with owner.spec.ts, which has to be the one that sets it up. Files run in name order, so
// keep any test that uses the real server after "owner".
import { type APIRequestContext, type Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const OWNER_PASSWORD = "correct horse battery";

// Minimal valid 1x1 PNG and WAV files plus a minimal valid single-page PDF.
const PNG_BYTES = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64",
);

const WAV_BYTES = Buffer.from(
  "UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=",
  "base64",
);

const PDF_BYTES = Buffer.from(
  "%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n" +
    "2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n" +
    "3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>endobj\n" +
    "xref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n" +
    "trailer<< /Size 4 /Root 1 0 R >>\nstartxref\n182\n%%EOF\n",
  "utf8",
);

interface PolicyViolation {
  url: string;
  directive: string;
  blockedURI: string;
}

async function installHeaderWatchers(page: Page) {
  const consoleIssues: string[] = [];

  await page.addInitScript(() => {
    const store =
      (
        window as unknown as {
          __cspViolations?: PolicyViolation[];
        }
      ).__cspViolations ?? [];
    (
      window as unknown as {
        __cspViolations?: PolicyViolation[];
      }
    ).__cspViolations = store;
    document.addEventListener("securitypolicyviolation", (event) => {
      store.push({
        url: location.pathname,
        directive: event.effectiveDirective || event.violatedDirective,
        blockedURI: event.blockedURI,
      });
    });
  });

  page.on("console", (message) => {
    const text = message.text();
    if (
      /Content Security Policy|Refused to frame|X-Frame-Options|Refused to load|frame-ancestors/i.test(
        text,
      )
    ) {
      consoleIssues.push(text);
    }
  });

  return {
    consoleIssues,
    readViolations: () =>
      page.evaluate(
        () =>
          (
            window as unknown as {
              __cspViolations?: PolicyViolation[];
            }
          ).__cspViolations ?? [],
      ),
  };
}

async function seedRealNursery(request: APIRequestContext) {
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
    expect(loginRes.ok(), `Sign-in failed: ${loginRes.status()}`).toBe(true);
  }

  const me = (await (await request.get("/api/account/me")).json()) as {
    id: string;
    name: string;
  };

  // Ensure a nursery name, address and registration number exist for passports and maps.
  const detailsRes = await request.put("/api/settings/nursery", {
    data: {
      name: "Meadowbrook Nursery",
      address: "1 Nursery Lane, Bakewell, DE45 1AA",
      registrationNumber: "123456",
      passportAuthorisationStatus: "Yes",
      paymentTermsDays: 30,
    },
  });
  expect(
    detailsRes.ok(),
    `Nursery settings failed: ${detailsRes.status()}`,
  ).toBe(true);

  // Give the owner a sign-in tune and switch it on.
  const tuneRes = await request.put(`/api/staff/${me.id}/tune`, {
    data: WAV_BYTES,
    headers: { "Content-Type": "audio/wav" },
  });
  expect(tuneRes.ok(), `Upload tune failed: ${tuneRes.status()}`).toBe(true);
  const tuneOnRes = await request.put("/api/account/tune/on", {
    data: { on: true },
  });
  expect(tuneOnRes.ok(), `Enable tune failed: ${tuneOnRes.status()}`).toBe(
    true,
  );

  // Create a site and child bench for map + batch work.
  const siteName = "Policy Check Site";
  const locations = (await (await request.get("/api/locations")).json()) as {
    id: string;
    name: string;
    kind: string;
  }[];
  let siteId = locations.find((l) => l.name === siteName)?.id;
  if (!siteId) {
    const createdSite = await request.post("/api/locations", {
      data: { name: siteName, kind: "Site", parentId: null },
    });
    expect(
      createdSite.ok(),
      `Create site failed: ${createdSite.status()}`,
    ).toBe(true);
    siteId = ((await createdSite.json()) as { id: string }).id;
  }

  const benchName = "Policy Bench";
  let benchId = locations.find((l) => l.name === benchName)?.id;
  if (!benchId) {
    const createdBench = await request.post("/api/locations", {
      data: { name: benchName, kind: "Bench", parentId: siteId },
    });
    expect(
      createdBench.ok(),
      `Create bench failed: ${createdBench.status()}`,
    ).toBe(true);
    benchId = ((await createdBench.json()) as { id: string }).id;
  }

  // Create a plant with a botanical name and a supplier, then start a batch and issue a passport.
  const plants = (await (await request.get("/api/plants")).json()) as {
    id: string;
    commonName: string;
  }[];
  let plantId = plants.find((p) => p.commonName === "Policy Lavender")?.id;
  if (!plantId) {
    const createdPlant = await request.post("/api/plants", {
      data: {
        commonName: "Policy Lavender",
        botanicalName: "Lavandula angustifolia",
        variety: "Munstead",
      },
    });
    expect(
      createdPlant.ok(),
      `Create plant failed: ${createdPlant.status()}`,
    ).toBe(true);
    plantId = ((await createdPlant.json()) as { id: string }).id;
  }

  const suppliers = (await (await request.get("/api/suppliers")).json()) as {
    id: string;
    name: string;
  }[];
  let supplierId = suppliers.find((s) => s.name === "Policy Seeds Ltd")?.id;
  if (!supplierId) {
    const createdSupplier = await request.post("/api/suppliers", {
      data: { name: "Policy Seeds Ltd" },
    });
    expect(
      createdSupplier.ok(),
      `Create supplier failed: ${createdSupplier.status()}`,
    ).toBe(true);
    supplierId = ((await createdSupplier.json()) as { id: string }).id;
  }

  const batchEventId = crypto.randomUUID();
  const started = await request.post("/api/batches", {
    data: {
      eventId: batchEventId,
      occurredAt: new Date().toISOString(),
      plantId,
      quantity: 20,
      source: "SeedLot",
      sourceReference: "LOT-HEADER-1",
      supplierId,
      parentBatchId: null,
      motherPlant: null,
      originCountry: "GB",
      containerKind: "Tray",
      locationId: benchId,
      potSizeId: null,
      purchaseLineId: null,
    },
  });
  expect(
    started.ok(),
    `Start batch failed: ${started.status()} ${await started.text()}`,
  ).toBe(true);
  const { batchId, containerId, labelCode } = (await started.json()) as {
    batchId: string;
    containerId: string;
    labelCode: string;
  };

  // Mark examination clear and issue a UK Plant Passport so we can test a real passport PDF.
  const examRes = await request.post(
    `/api/containers/${containerId}/plant-health`,
    {
      data: {
        eventId: crypto.randomUUID(),
        outcome: "Clear",
        findings: null,
      },
    },
  );
  expect(
    examRes.ok(),
    `Health check failed: ${examRes.status()} ${await examRes.text()}`,
  ).toBe(true);

  const passportRes = await request.post("/api/passports", {
    data: {
      passportId: crypto.randomUUID(),
      batchId,
      containerId,
      quantity: 10,
      customerId: null,
      issuedTo: "Policy Trade Buyer",
      examined: true,
      findings: null,
      expectedPartD: "GB",
      activeGrowthConfirmed: true,
      authorisationConfirmed: true,
      missingReceivedPassportConfirmed: true,
    },
  });
  expect(
    passportRes.ok(),
    `Issue passport failed: ${passportRes.status()} ${await passportRes.text()}`,
  ).toBe(true);
  const { id: passportId } = (await passportRes.json()) as { id: string };

  // Create a purchase and attach both a PDF receipt and a PNG receipt.
  const today = new Date().toISOString().slice(0, 10);
  const purchaseRes = await request.post("/api/purchases", {
    data: {
      id: crypto.randomUUID(),
      supplierId,
      purchasedOn: today,
      reference: "POLICY-INV-1",
      notes: null,
      paidOn: today,
      lines: [
        {
          description: "Lavender seed packet",
          quantity: 1,
          netCost: 12,
          vat: 0,
          kind: "Seed",
        },
      ],
    },
  });
  expect(
    purchaseRes.ok(),
    `Create purchase failed: ${purchaseRes.status()} ${await purchaseRes.text()}`,
  ).toBe(true);
  const { id: purchaseId } = (await purchaseRes.json()) as { id: string };

  const pdfReceiptRes = await request.post(
    `/api/purchases/${purchaseId}/receipts`,
    {
      data: PDF_BYTES,
      headers: { "Content-Type": "application/pdf" },
    },
  );
  expect(
    pdfReceiptRes.ok(),
    `Upload PDF receipt failed: ${pdfReceiptRes.status()}`,
  ).toBe(true);
  const { id: pdfReceiptId } = (await pdfReceiptRes.json()) as { id: string };

  const pngReceiptRes = await request.post(
    `/api/purchases/${purchaseId}/receipts`,
    {
      data: PNG_BYTES,
      headers: { "Content-Type": "image/png" },
    },
  );
  expect(
    pngReceiptRes.ok(),
    `Upload PNG receipt failed: ${pngReceiptRes.status()}`,
  ).toBe(true);

  return {
    siteName,
    labelCode,
    passportId,
    pdfReceiptId,
    purchaseRef: "POLICY-INV-1",
  };
}

test("browser security policy and framing headers fit the main screens and PDFs", async ({
  browser,
  request,
}) => {
  const seeded = await seedRealNursery(request);

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: "en-GB",
    timezoneId: "Europe/London",
  });
  const page = await context.newPage();

  const mainWatch = await installHeaderWatchers(page);
  const osmReferers: (string | undefined)[] = [];

  // Pretend external map and postcode hosts so no real traffic leaves the machine.
  // Also mark Ask Hortiplanner ready so the real Ask panel opens without calling OpenRouter.
  await page.route("**/api/assistant/status", async (route) => {
    await route.fulfill({
      status: 200,
      json: {
        canAsk: true,
        configured: true,
        readsImages: false,
        spent: null,
        savesConversations: true,
        canAskBusinessData: true,
      },
    });
  });
  await page.route("https://tile.openstreetmap.org/**", async (route) => {
    osmReferers.push(route.request().headers()["referer"]);
    await route.fulfill({
      status: 200,
      contentType: "image/png",
      body: PNG_BYTES,
    });
  });
  await page.route("https://ibasemaps-api.arcgis.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "image/png",
      body: PNG_BYTES,
    });
  });
  await page.route("https://geocode-api.arcgis.com/**", async (route) => {
    await route.fulfill({ status: 200, json: { candidates: [] } });
  });
  await page.route("https://api.postcodes.io/**", async (route) => {
    await route.fulfill({
      status: 200,
      json: {
        status: 200,
        result: { latitude: 53.213, longitude: -1.677 },
      },
    });
  });

  // 1. Sign in with a tune on the real server (exercises data:audio/wav unlock and /api/account/tune).
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Sign in with your password" }),
  ).toBeVisible();
  await page.getByLabel("Your name").fill("Sam Fielding");
  await page.getByLabel("Password").fill(OWNER_PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

  // 2. Record work.
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();
  await page.waitForTimeout(300);

  // 3. Places on the map (checks Referer header on OpenStreetMap tiles and postcode lookup).
  await page.getByRole("button", { name: "Places", exact: true }).click();
  await page
    .getByRole("button", { name: new RegExp(seeded.siteName) })
    .first()
    .click();
  await page
    .getByRole("button", { name: /Draw it on the map|Change it on the map/ })
    .click();
  await expect
    .poll(() => osmReferers.length, { timeout: 10_000 })
    .toBeGreaterThan(0);
  expect(
    osmReferers.every((ref) => typeof ref === "string" && ref.length > 0),
  ).toBe(true);

  // 4. Purchase with a PDF receipt iframe and an image receipt.
  await page.getByRole("button", { name: "Buying", exact: true }).click();
  await page
    .getByRole("button", { name: /Policy Seeds Ltd/ })
    .first()
    .click();
  const receiptFrameResponse = page.waitForResponse(
    (res) =>
      res.url().includes(`/api/purchases/receipts/${seeded.pdfReceiptId}`) &&
      res.status() === 200,
  );
  await page
    .getByRole("button", { name: /Invoice \(2\)/ })
    .first()
    .click();

  const frame = page.locator("iframe.receipt-frame");
  await expect(frame).toBeVisible();
  const frameResp = await receiptFrameResponse;
  expect(frameResp.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  expect(frameResp.headers()["content-type"]).toContain("application/pdf");
  // Ensure the embedded frame was not blocked by X-Frame-Options or frame-ancestors.
  await page.waitForTimeout(400);
  const receiptFrameHref = await page.evaluate(() => {
    const el = document.querySelector<HTMLIFrameElement>(
      "iframe.receipt-frame",
    );
    return el?.getAttribute("src") ?? "";
  });
  expect(receiptFrameHref).toContain(seeded.pdfReceiptId);

  // Switch to Receipt 2 (PNG image receipt) and confirm the image loads.
  await page.getByRole("tab", { name: "Receipt 2" }).click();
  const receiptImg = page.locator("img.receipt-image");
  await expect(receiptImg).toBeVisible();
  await expect
    .poll(() =>
      receiptImg.evaluate(
        (img) =>
          (img as HTMLImageElement).complete &&
          (img as HTMLImageElement).naturalWidth > 0,
      ),
    )
    .toBe(true);

  // 5. Label PDF and passport PDF opened on the real server (check real response headers + same-origin framing).
  for (const pdfPath of [
    `/api/labels/containers/${encodeURIComponent(seeded.labelCode)}`,
    `/api/labels/passports/${seeded.passportId}`,
  ]) {
    const pdfRes = await context.request.get(pdfPath);
    expect(pdfRes.status(), `${pdfPath} status`).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    expect(pdfRes.headers()["x-frame-options"]).toBe("SAMEORIGIN");
    const body = await pdfRes.body();
    expect(body.subarray(0, 5).toString("ascii")).toBe("%PDF-");

    const framedResponse = page.waitForResponse(
      (res) => res.url().includes(pdfPath) && res.status() === 200,
    );
    await page.evaluate((src) => {
      const iframe = document.createElement("iframe");
      iframe.dataset.pdfCheck = src;
      iframe.src = src;
      document.body.appendChild(iframe);
    }, pdfPath);
    await framedResponse;
    await page.waitForTimeout(200);
    await page.evaluate((src) => {
      document.querySelector(`iframe[data-pdf-check="${src}"]`)?.remove();
    }, pdfPath);
  }

  // 6. Ask Hortiplanner (real panel + conversations against the real server).
  const askButton = page.getByRole("button", {
    name: "Ask Hortiplanner",
    exact: true,
  });
  await expect(askButton).toBeVisible();
  await askButton.click();
  await expect(
    page.getByRole("heading", { name: "Ask Hortiplanner" }),
  ).toBeVisible();
  await page.waitForTimeout(200);

  // 7. Settings.
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(page.getByRole("heading", { name: "My account" })).toBeVisible();
  for (const settingName of [
    "Your data and privacy",
    "AI assistant",
    "Staff",
    "Signing in",
    "API access",
    "Email & alerts",
  ]) {
    await page
      .getByRole("navigation", { name: "Settings" })
      .getByRole("button", { name: settingName, exact: true })
      .click();
    await page.waitForTimeout(150);
  }

  const mainViolations = await mainWatch.readViolations();
  expect(
    mainViolations,
    `Unexpected CSP violations: ${JSON.stringify(mainViolations)}`,
  ).toEqual([]);
  expect(
    mainWatch.consoleIssues,
    `Unexpected CSP/frame console errors: ${JSON.stringify(mainWatch.consoleIssues)}`,
  ).toEqual([]);

  await context.close();
});
