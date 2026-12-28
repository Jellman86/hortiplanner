// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearAllStartBatchDrafts } from "../lib/startBatchDraft";
import Purchases from "./manage/Purchases.svelte";
import StartBatch from "./work/StartBatch.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();
const submitMock = vi.fn();

vi.mock("../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    DELETE: (...args: unknown[]) => apiDeleteMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../lib/features.svelte", () => ({
  isOn: () => true,
}));

vi.mock("../lib/work", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/work")>();
  return {
    ...actual,
    submit: (...args: unknown[]) => submitMock(...args),
  };
});

vi.mock("../lib/photo", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/photo")>();
  return {
    ...actual,
    shrinkPhoto: vi.fn(async (file: File) => file),
  };
});

let host: HTMLDivElement;
const mounted: Record<string, unknown>[] = [];

function render(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: any,
  props: Record<string, unknown>,
) {
  const instance = mount(Component, { target: host, props });
  mounted.push(instance);
  flushSync();
  return instance;
}

function unmountLast() {
  const inst = mounted.pop();
  if (inst) unmount(inst);
  host.innerHTML = "";
}

async function settle() {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  flushSync();
}

function findButton(label: string | RegExp) {
  return Array.from(host.querySelectorAll("button")).find((button) => {
    const text = button.textContent?.trim() ?? "";
    return typeof label === "string" ? text === label : label.test(text);
  });
}

function setInput(
  input: HTMLInputElement | HTMLTextAreaElement,
  value: string,
) {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  flushSync();
}

const samplePlant = {
  id: "plant-1",
  commonName: "Tomato",
  variety: "Moneymaker",
  botanicalName: "Solanum lycopersicum",
  archived: false,
  hasPhoto: false,
  prices: [],
  vatBand: "Zero",
};

const sampleSupplier = {
  id: "sup-1",
  name: "Hillside Seeds",
  archived: false,
  hasLogo: false,
  supplies: "Seed",
  passportRegistrationNumber: "GB 123456",
  otherRegistrations: null,
  purchaseCount: 1,
  totalSpend: 40,
  lastPurchaseOn: "2026-04-01",
};

const sampleLocations = [
  {
    id: "site-1",
    name: "Main Nursery",
    kind: "Site",
    parentId: null,
    archived: false,
    code: "P0001",
  },
  {
    id: "bench-1",
    name: "Bench A",
    kind: "Bench",
    parentId: "site-1",
    archived: false,
    code: "P0002",
  },
];

const samplePotSizes = [
  { id: "pot-1", name: "9cm", archived: false, sortOrder: 1 },
];

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  submitMock.mockReset();
  submitMock.mockResolvedValue({
    kind: "stored",
    eventId: "ev-1",
    labelCode: "C000001",
    batchId: "batch-1",
  });
  sessionStorage.clear();
  localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
  URL.createObjectURL = vi.fn(() => "blob:mock-photo");
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  vi.useRealTimers();
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
  vi.restoreAllMocks();
});

describe("Batch B review fixes", () => {
  it("1a. StartBatch draft restores chosenStock with LIVE remaining amount, submits seedStockId, and offers Start again", async () => {
    let liveRemaining = 3;
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [samplePlant],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [sampleSupplier],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: sampleLocations,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/pot-sizes") {
        return Promise.resolve({
          data: samplePotSizes,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/seed-stock") {
        return Promise.resolve({
          data: [
            {
              id: "stock-1",
              description: "Tomato Moneymaker packet",
              plantId: "plant-1",
              plantName: "Tomato 'Moneymaker'",
              unit: "Packets",
              initialAmount: 3,
              remainingAmount: liveRemaining,
              remainingUncertain: false,
              status: "Held",
              supplierId: "sup-1",
              supplierName: "Hillside Seeds",
              sourceReference: "LOT-9",
              sowBy: "2027-06",
              originCountry: "GB",
              hasValidPassport: true,
              ownSavedSeed: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // Choose packet from Seed store -> auto-advances to step 2
    findButton(/Sow from Seed store/)?.click();
    await settle();
    findButton(/Tomato/)?.click();
    await settle();
    expect(host.textContent).toContain("From Seed store:");

    // Choose Half packet and Display or seed saving (StockPlant)
    findButton("Half")?.click();
    findButton("Display or seed saving")?.click();
    flushSync();

    // Leave New batch, meanwhile someone else sows 1.5 packets -> liveRemaining becomes 1.5
    unmountLast();
    liveRemaining = 1.5;

    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // Draft restored banner with styled Start again button
    expect(host.textContent).toContain("brought back");
    const startAgain = findButton("Start again");
    expect(startAgain).toBeTruthy();
    expect(startAgain?.classList.contains("secondary")).toBe(true);

    // Live seed stock link is kept with the LIVE remaining amount (1.5, not stale 3)
    expect(host.textContent).toContain("From Seed store:");
    expect(host.textContent).toContain("1.5");
    expect(findButton("Half")?.getAttribute("aria-pressed")).toBe("true");
    expect(
      findButton("Display or seed saving")?.getAttribute("aria-pressed"),
    ).toBe("true");

    // Finish the batch and verify seedStockId is sent as "stock-1", NOT null
    findButton("Next")?.click(); // skips to Photos (step 4) because seed stock fills Where from?
    await settle();
    findButton(/Skip photos|Next/)?.click(); // step 5
    await settle();
    findButton("Next")?.click(); // step 6
    await settle();
    findButton("Start batch")?.click();
    await settle();

    expect(submitMock).toHaveBeenCalledTimes(1);
    const submitted = submitMock.mock.calls[0][0] as {
      body: { seedStockId: string | null; purpose: string };
    };
    expect(submitted.body.seedStockId).toBe("stock-1");
    expect(submitted.body.purpose).toBe("DisplayOrSeedSaving");
  });

  it("1b. StartBatch draft warns plainly and returns to step 1 if the chosen seed packet is no longer available, keeping typed details", async () => {
    let stockAvailable = true;
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [samplePlant],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [sampleSupplier],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: sampleLocations,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/pot-sizes") {
        return Promise.resolve({
          data: samplePotSizes,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/seed-stock") {
        return Promise.resolve({
          data: stockAvailable
            ? [
                {
                  id: "stock-1",
                  description: "Tomato Moneymaker packet",
                  plantId: "plant-1",
                  plantName: "Tomato 'Moneymaker'",
                  unit: "Packets",
                  initialAmount: 1,
                  remainingAmount: 1,
                  remainingUncertain: false,
                  status: "Held",
                  supplierId: "sup-1",
                  originCountry: "GB",
                  hasValidPassport: true,
                  ownSavedSeed: false,
                },
              ]
            : [],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/seed-stock/{id}") {
        return Promise.resolve({
          data: undefined,
          response: new Response("Not found", { status: 404 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    findButton(/Sow from Seed store/)?.click();
    await settle();
    findButton(/Tomato/)?.click();
    await settle();
    findButton("Display or seed saving")?.click();
    flushSync();

    // Packet is finished before the user comes back
    unmountLast();
    stockAvailable = false;

    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // Plain warning about the unavailable packet, back on step 1, typed choices kept
    expect(host.textContent).toContain("Tomato Moneymaker packet");
    expect(host.textContent).toContain("no longer available");
    expect(host.querySelector("h1")?.textContent).toContain("Find the plant");

    // Pick Tomato again -> step 2 still has Display or seed saving selected!
    findButton(/Tomato/)?.click();
    await settle();
    expect(
      findButton("Display or seed saving")?.getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("1c. StartBatch draft restores chosenInvoiceLine and warns + returns to step 1 if the invoice line is voided", async () => {
    let voided = false;
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [samplePlant],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [sampleSupplier],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: sampleLocations,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/pot-sizes") {
        return Promise.resolve({
          data: samplePotSizes,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/purchases") {
        return Promise.resolve({
          data: [
            {
              id: "pur-1",
              supplierId: "sup-1",
              supplierName: "Hillside Seeds",
              purchasedOn: "2026-04-02",
              reference: "INV-44",
              voided,
              lines: [
                {
                  id: "line-1",
                  description: "Tomato plugs",
                  quantity: 24,
                  netCost: 12,
                  vat: 0,
                  kind: "Plants",
                  notForNursery: false,
                  batchCount: 0,
                },
              ],
              receipts: [],
              receiptIds: [],
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    findButton(/From a supplier invoice/)?.click();
    await settle();
    findButton(/Tomato plugs/)?.click();
    await settle();
    findButton(/Tomato/)?.click();
    await settle();
    expect(host.textContent).toContain("From invoice:");

    // Leave and return while invoice is still active
    unmountLast();
    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    expect(host.textContent).toContain("From invoice:");
    expect(host.textContent).toContain("Tomato plugs");

    // Leave, void the purchase, and return -> warns and goes back to step 1
    unmountLast();
    voided = true;
    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    expect(host.textContent).toContain("Tomato plugs");
    expect(host.textContent).toContain("no longer be used");
    expect(host.querySelector("h1")?.textContent).toContain("Find the plant");
  });

  it("1d. StartBatch draft keeps passport details and tells the person when photos couldn't be kept", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [samplePlant],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [sampleSupplier],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: sampleLocations,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/pot-sizes") {
        return Promise.resolve({
          data: samplePotSizes,
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // Pick Tomato -> step 2 -> step 3 (BoughtIn + supplier + GB) -> step 4 (add photo) -> step 5 -> step 6 (passport)
    findButton(/Tomato/)?.click();
    await settle();
    findButton("Next")?.click();
    await settle();
    findButton("Bought in")?.click();
    flushSync();
    const countrySelect = Array.from(host.querySelectorAll("select")).find(
      (s) => s.closest("label")?.textContent?.includes("Country of origin"),
    );
    countrySelect!.value = "GB";
    countrySelect!.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();
    findButton("Next")?.click();
    await settle();

    // Add a photo on step 4
    const fileInput =
      host.querySelector<HTMLInputElement>('input[type="file"]');
    const photoFile = new File(["img"], "label.jpg", { type: "image/jpeg" });
    Object.defineProperty(fileInput!, "files", {
      value: [photoFile],
      configurable: true,
    });
    fileInput!.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();

    findButton("Next")?.click(); // step 5
    await settle();
    findButton("Next")?.click(); // step 6
    await settle();

    // Open passport form and fill Part C on step 6
    findButton(/Add the plants’ passport/)?.click();
    flushSync();
    const partC = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Part C"),
    );
    expect(partC).toBeTruthy();
    setInput(partC!, "TRACE-77");

    // Leave and come back
    unmountLast();
    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // Tells the user their photo couldn't be kept AND keeps passport Part C
    expect(host.textContent).toContain("photo couldn't be kept");
    const restoredPartC = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Part C"),
    );
    expect(restoredPartC?.value).toBe("TRACE-77");
  });

  it("2. StartBatch draft belongs to the signed-in person and never appears for another user", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [samplePlant],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(StartBatch, {
      userId: "user-alice",
      isOwner: false,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    findButton(/Tomato/)?.click();
    await settle();
    expect(host.querySelector("h1")?.textContent).toContain("How many?");

    // User Alice leaves, User Bob opens New batch on the same shared device
    unmountLast();
    render(StartBatch, {
      userId: "user-bob",
      isOwner: false,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // Bob starts fresh on step 1 and sees none of Alice's draft
    expect(host.querySelector("h1")?.textContent).toContain("Find the plant");
    expect(host.textContent).not.toContain("brought back");

    // Signing out clears all stored drafts so even returning to Alice's userId starts fresh
    clearAllStartBatchDrafts();
    unmountLast();
    render(StartBatch, {
      userId: "user-alice",
      isOwner: false,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    expect(host.querySelector("h1")?.textContent).toContain("Find the plant");
    expect(host.textContent).not.toContain("brought back");
  });

  it("3. StartBatch draft uses today when the start day wasn't chosen, and keeps it only when the person picked a day", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-04-10T10:00:00Z"));

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [samplePlant],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    // Case A: default start day (never picked by user)
    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await vi.runAllTimersAsync();
    flushSync();

    findButton(/Tomato/)?.click();
    await vi.runAllTimersAsync();
    flushSync();
    findButton("Next")?.click(); // step 3 (Where from?)
    await vi.runAllTimersAsync();
    flushSync();
    findButton("Next")?.click(); // step 4
    await vi.runAllTimersAsync();
    flushSync();
    findButton(/Skip photos|Next/)?.click(); // step 5
    await vi.runAllTimersAsync();
    flushSync();
    findButton("Next")?.click(); // step 6 (Check and start)
    await vi.runAllTimersAsync();
    flushSync();

    unmountLast();

    // Next day arrives: 2026-04-11
    vi.setSystemTime(new Date("2026-04-11T09:00:00Z"));
    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await vi.runAllTimersAsync();
    flushSync();

    // Summary shows Today (11 Apr), NOT yesterday (10 Apr)
    expect(host.textContent).toContain("today");
    expect(host.textContent).not.toContain("yesterday");

    // Case B: person explicitly picks Yesterday (2026-04-10) on step 3
    findButton("Start again")?.click();
    await vi.runAllTimersAsync();
    flushSync();
    findButton(/Tomato/)?.click();
    await vi.runAllTimersAsync();
    flushSync();
    findButton("Next")?.click(); // step 3
    await vi.runAllTimersAsync();
    flushSync();
    findButton("Yesterday")?.click(); // explicitly picks 2026-04-10
    flushSync();
    findButton("Next")?.click(); // step 4
    await vi.runAllTimersAsync();
    flushSync();
    findButton(/Skip photos|Next/)?.click(); // step 5
    await vi.runAllTimersAsync();
    flushSync();
    findButton("Next")?.click(); // step 6
    await vi.runAllTimersAsync();
    flushSync();

    unmountLast();

    // Another day passes: 2026-04-12 -> explicitly picked 2026-04-10 is preserved!
    vi.setSystemTime(new Date("2026-04-12T09:00:00Z"));
    render(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await vi.runAllTimersAsync();
    flushSync();

    expect(host.textContent).toContain("10 Apr");
  });

  it("4. Purchases form says plainly when suppliers or plants fail to load and offers Try again", async () => {
    let suppliersOk = false;
    let plantsOk = false;
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/purchases") {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/settings/vat-rates") {
        return Promise.resolve({
          data: { standard: 20, reduced: 5, changes: [] },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return suppliersOk
          ? Promise.resolve({
              data: [sampleSupplier],
              response: new Response("[]", { status: 200 }),
            })
          : Promise.resolve({
              data: undefined,
              response: new Response("Server error", { status: 500 }),
            });
      }
      if (path === "/api/plants") {
        return plantsOk
          ? Promise.resolve({
              data: [samplePlant],
              response: new Response("[]", { status: 200 }),
            })
          : Promise.resolve({
              data: undefined,
              response: new Response("Server error", { status: 500 }),
            });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(Purchases, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier invoice/)?.click();
    await settle();

    // Step 1 shows supplier load error with Try again
    expect(host.textContent).toContain("Suppliers couldn't be loaded");
    const retrySuppliers = findButton("Try again");
    expect(retrySuppliers).toBeTruthy();

    // Recover suppliers and retry
    suppliersOk = true;
    retrySuppliers?.click();
    await settle();
    expect(host.textContent).not.toContain("Suppliers couldn't be loaded");
    const supSelect = host.querySelector<HTMLSelectElement>("select");
    expect(supSelect?.textContent).toContain("Hillside Seeds");
    supSelect!.value = "sup-1";
    supSelect!.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();

    // Move to Step 2 and mark line as Seed -> shows plants load error with Try again
    findButton("Next")?.click();
    await settle();
    findButton("Seed")?.click();
    await settle();

    expect(host.textContent).toContain("Plants couldn't be loaded");
    const retryPlants = findButton("Try again");
    expect(retryPlants).toBeTruthy();

    // Recover plants and retry -> dropdown now lists Tomato
    plantsOk = true;
    retryPlants?.click();
    await settle();
    expect(host.textContent).not.toContain("Plants couldn't be loaded");
    expect(host.textContent).toContain("Tomato");
  });
});
