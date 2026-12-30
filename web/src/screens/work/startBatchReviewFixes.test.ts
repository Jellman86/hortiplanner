// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readStartBatchDraft } from "../../lib/startBatchDraft";
import StartBatch from "./StartBatch.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const submitMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../../lib/features.svelte", () => ({
  isOn: () => true,
}));

vi.mock("../../lib/work", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/work")>();
  return {
    ...actual,
    submit: (...args: unknown[]) => submitMock(...args),
  };
});

let host: HTMLDivElement;
const mounted: Record<string, unknown>[] = [];

function render(props: Record<string, unknown> = {}) {
  const instance = mount(StartBatch, {
    target: host,
    props: {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
      ...props,
    },
  });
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

function choose(label: string, value: string) {
  const select = Array.from(host.querySelectorAll("select")).find((item) =>
    item.closest("label")?.textContent?.includes(label),
  )!;
  select.value = value;
  select.dispatchEvent(new Event("change", { bubbles: true }));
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
    path: "Main Nursery",
    kind: "Site",
    parentId: null,
    archived: false,
    code: "P0001",
  },
  {
    id: "bench-1",
    name: "Bench A",
    path: "Main Nursery / Bench A",
    kind: "Bench",
    parentId: "site-1",
    archived: false,
    code: "P0002",
  },
];

const samplePotSizes = [
  { id: "pot-1", name: "9cm", archived: false, sortOrder: 1 },
];

const sampleStock = {
  id: "stock-1",
  description: "Tomato Moneymaker packet",
  plantId: "plant-1",
  plantName: "Tomato 'Moneymaker'",
  unit: "Packets",
  initialAmount: 3,
  remainingAmount: 3,
  remainingUncertain: false,
  status: "Held",
  supplierId: "sup-1",
  supplierName: "Hillside Seeds",
  sourceReference: "LOT-9",
  sowBy: "2027-06",
  originCountry: "GB",
  hasValidPassport: true,
  ownSavedSeed: false,
};

const samplePurchase = {
  id: "pur-1",
  supplierId: "sup-1",
  supplierName: "Hillside Seeds",
  purchasedOn: "2026-04-02",
  reference: "INV-44",
  voided: false,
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
};

function setupEndpoints(failPaths: Set<string>, locations = sampleLocations) {
  apiGetMock.mockImplementation((path: string) => {
    if (failPaths.has(path)) {
      return Promise.resolve({
        data: undefined,
        error: "Server error",
        response: new Response("Server error", { status: 500 }),
      });
    }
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
        data: locations,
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
        data: [sampleStock],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/seed-stock/{id}") {
      return Promise.resolve({
        data: { item: sampleStock },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/purchases") {
      return Promise.resolve({
        data: [samplePurchase],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/mother-plants") {
      return Promise.resolve({
        data: [{ id: "m-1", name: "Mother 1", locationName: "Bench A" }],
        response: new Response("[]", { status: 200 }),
      });
    }
    return Promise.resolve({
      data: [],
      response: new Response("[]", { status: 200 }),
    });
  });
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  submitMock.mockReset();
  sessionStorage.clear();
  localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
  vi.restoreAllMocks();
});

describe("StartBatch review fixes (items 2, 3, 9, 12, 13)", () => {
  it("item 2a: a 500 on seed stock or locations does NOT wipe the kept draft in storage, does not say 'no longer available', and recovers on Try again", async () => {
    const failed = new Set<string>();
    setupEndpoints(failed);

    render();
    await settle();

    // Pick seed stock packet -> step 2 -> step 4 -> step 5 (Bench A)
    findButton(/Sow from Seed store/)?.click();
    await settle();
    findButton(/Tomato/)?.click();
    await settle();
    choose("Going into", "PotGroup");
    await settle();
    choose("Pot size", "pot-1");
    await settle();
    findButton("Next")?.click();
    await settle();
    findButton(/Skip photos|Next/)?.click();
    await settle();
    findButton(/Bench A/)?.click();
    await settle();

    const storedBefore = readStartBatchDraft("user-1");
    expect(storedBefore?.chosenStock?.id).toBe("stock-1");
    expect(storedBefore?.locationId).toBe("bench-1");
    expect(storedBefore?.potSizeId).toBe("pot-1");

    // Leave, then /api/seed-stock and /api/seed-stock/{id} fail with 500
    unmountLast();
    failed.add("/api/seed-stock");
    failed.add("/api/seed-stock/{id}");
    failed.add("/api/locations");

    render();
    await settle();

    // Must NOT say "no longer available" and must NOT overwrite the kept draft in storage!
    expect(host.textContent).not.toContain("no longer available");
    expect(host.textContent).toContain("couldn't be loaded");
    expect(findButton("Try again")).toBeTruthy();

    const storedDuringFailure = readStartBatchDraft("user-1");
    expect(storedDuringFailure?.chosenStock?.id).toBe("stock-1");
    expect(storedDuringFailure?.locationId).toBe("bench-1");

    // Recover and click Try again -> draft restores cleanly with chosenStock and Bench A intact!
    failed.clear();
    findButton("Try again")?.click();
    await settle();
    expect(host.textContent).toContain("From Seed store:");
    expect(host.textContent).toContain("Tomato Moneymaker packet");
    expect(host.textContent).toContain("brought back");
  });

  it("item 2b: without a draft, 500 on places, pot sizes or seed stock never claims empty lists or hides Sow from Seed store", async () => {
    const failed = new Set([
      "/api/locations",
      "/api/pot-sizes",
      "/api/seed-stock",
    ]);
    setupEndpoints(failed);

    render();
    await settle();

    // Seed store failed: must NOT hide Sow from Seed store or claim no seed packets!
    expect(host.textContent).toContain("Seed store");
    expect(host.textContent).toContain("couldn't be loaded");
    expect(findButton("Try again")).toBeTruthy();

    // Pick Tomato -> step 2: must NOT say "You haven't added any pot sizes yet"
    findButton(/Tomato/)?.click();
    await settle();
    choose("Going into", "PotGroup");
    await settle();
    expect(host.textContent).not.toContain("haven't added any pot sizes yet");
    expect(host.textContent).toContain("Pot sizes couldn't be loaded");

    // Step 2 -> 3 -> 4 -> 5: must NOT say "You haven't added any places yet"
    findButton("Next")?.click();
    await settle();
    findButton("Next")?.click();
    await settle();
    findButton(/Skip photos|Next/)?.click();
    await settle();
    expect(host.textContent).not.toContain("haven't added any places yet");
    expect(host.textContent).toContain("Places couldn't be loaded");
  });

  it("item 3: kept draft with an invoice line preserves a user-chosen day and typed cost fields instead of resetting them", async () => {
    const failed = new Set<string>();
    setupEndpoints(failed);

    // Seed a draft where user chose a specific day and had cost/costNothing set alongside an invoice line
    sessionStorage.setItem(
      "hortiplanner.startBatch.draft:user-1",
      JSON.stringify({
        version: 2,
        userId: "user-1",
        stage: 6,
        picked: {
          kind: "plant",
          id: "plant-1",
          commonName: "Tomato",
          variety: "Moneymaker",
          botanicalName: "Solanum lycopersicum",
          photoUrl: null,
        },
        variety: "",
        plantId: "plant-1",
        plantMadeFor: "",
        quantity: 24,
        sownAs: "Counted",
        packetShare: "Whole",
        packetCount: 1,
        aboutSeeds: 200,
        grams: "",
        packetSays: "",
        purpose: "ForSale",
        containerKind: "Tray",
        trays: 1,
        traysChosen: false,
        moduleTrays: false,
        customCellSize: null,
        cellsPerTray: null,
        potSizeId: "pot-1",
        source: "BoughtIn",
        startedOn: "2026-04-05",
        startedOnChosen: true,
        supplierId: "sup-1",
        newSupplier: "",
        newPassport: "",
        newOther: "",
        sourceReference: "",
        sowBy: "",
        originCountry: "GB",
        otherCountry: false,
        cost: "14.50",
        costNothing: true,
        locationId: "bench-1",
        cuttingsMode: false,
        motherId: "",
        newMother: "",
        chosenStock: null,
        chosenInvoiceLine: {
          purchaseLineId: "line-1",
          description: "Tomato plugs",
          supplierName: "Hillside Seeds",
        },
        seedPassport: null,
        packet: null,
        fromPhoto: {},
        madeSeed: false,
        photoKinds: [],
      }),
    );

    render();
    await settle();

    // Keeps user's chosen day (5 Apr), NOT invoice date (2 Apr), and keeps cost/costNothing in storage
    expect(host.textContent).toContain("5 Apr");
    expect(host.textContent).not.toContain("2 Apr");
    const afterRestore = readStartBatchDraft("user-1");
    expect(afterRestore?.startedOn).toBe("2026-04-05");
    expect(afterRestore?.cost).toBe("14.50");
    expect(afterRestore?.costNothing).toBe(true);
  });

  it("item 9: StartBatch Add a place now moves on to adding a greenhouse or bench inside the newly created site", async () => {
    const locations: {
      id: string;
      name: string;
      path: string;
      kind: string;
      parentId: string | null;
      archived: boolean;
      code: string;
    }[] = [];
    setupEndpoints(new Set(), locations);
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/locations") {
        const site = {
          id: "new-site-1",
          name: "Meadow Site",
          path: "Meadow Site",
          kind: "Site",
          parentId: null,
          archived: false,
          code: "P0010",
        };
        locations.push(site);
        return Promise.resolve({
          data: { id: site.id },
          response: new Response(JSON.stringify({ id: site.id }), {
            status: 201,
          }),
        });
      }
      return Promise.resolve({
        data: {},
        response: new Response("{}", { status: 200 }),
      });
    });

    render();
    await settle();

    findButton(/Tomato/)?.click();
    await settle();
    findButton("Next")?.click();
    await settle();
    findButton("Next")?.click();
    await settle();
    findButton(/Skip photos|Next/)?.click();
    await settle();

    // Open Add a place now -> starts on Site
    findButton("Add a place now")?.click();
    flushSync();

    const nameInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Name"),
    )!;
    setInput(nameInput, "Meadow Site");
    findButton("Add this place")?.click();
    await settle();

    // After adding the Site, must NOT still say "You haven't added any places yet" or stay on Site!
    expect(host.textContent).not.toContain("You haven't added any places yet");
    expect(host.textContent).toContain("Meadow Site");
    const typeSelect = Array.from(host.querySelectorAll("select")).find((s) =>
      s.closest("label")?.textContent?.includes("Type"),
    )!;
    expect(typeSelect.value).not.toBe("Site");
  });

  it("item 12 & 13: disabled Next/Start batch buttons show clear reasons, and draft warnings have clean sentences without step-title punctuation", async () => {
    setupEndpoints(new Set());

    render();
    await settle();

    // Pick Tomato -> step 2 -> switch to By weight with empty grams -> Next disabled WITH visible reason
    findButton(/Tomato/)?.click();
    await settle();
    findButton("By weight")?.click();
    flushSync();
    expect(findButton("Next")?.disabled).toBe(true);
    expect(host.textContent).toContain("weight in grams");

    // Enter weight, move to step 3, switch to Bought in (originCountry becomes "") -> Next disabled WITH visible reason
    const gramsInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Grams"),
    )!;
    setInput(gramsInput, "1");
    findButton("Next")?.click();
    await settle();
    findButton("Bought in")?.click();
    flushSync();
    expect(findButton("Next")?.disabled).toBe(true);
    expect(host.textContent).toContain("country of origin");

    // Test clean warning wording when a kept place and pot size are removed
    unmountLast();
    sessionStorage.setItem(
      "hortiplanner.startBatch.draft:user-1",
      JSON.stringify({
        version: 2,
        userId: "user-1",
        stage: 2,
        picked: {
          kind: "plant",
          id: "plant-1",
          commonName: "Tomato",
          variety: "Moneymaker",
          botanicalName: "Solanum lycopersicum",
          photoUrl: null,
        },
        variety: "",
        plantId: "plant-1",
        plantMadeFor: "",
        quantity: 10,
        sownAs: "Counted",
        packetShare: "Whole",
        packetCount: 1,
        aboutSeeds: 200,
        grams: "",
        packetSays: "",
        purpose: "ForSale",
        containerKind: "Tray",
        trays: 1,
        traysChosen: false,
        moduleTrays: false,
        customCellSize: null,
        cellsPerTray: null,
        potSizeId: "deleted-pot",
        source: "SeedLot",
        startedOn: null,
        startedOnChosen: false,
        supplierId: "deleted-sup",
        newSupplier: "",
        newPassport: "",
        newOther: "",
        sourceReference: "",
        sowBy: "",
        originCountry: "GB",
        otherCountry: false,
        cost: "",
        costNothing: false,
        locationId: "deleted-place",
        cuttingsMode: false,
        motherId: "",
        newMother: "",
        chosenStock: null,
        chosenInvoiceLine: null,
        seedPassport: null,
        packet: null,
        fromPhoto: {},
        madeSeed: false,
        photoKinds: [],
      }),
    );

    render();
    await settle();
    expect(host.textContent).not.toContain("Where is it going?.");
    expect(host.textContent).not.toContain("Where from?.");
    expect(host.textContent).not.toContain("How many? if needed.");
    expect(host.textContent).not.toContain("before starting");
    expect(host.textContent).not.toContain("valid number");
  });

  it("Item 6 & Item 14: keeps cuttings draft motherId when /api/mother-plants fails or is slow, and keeps draft untouched when plants, suppliers, or purchases fail individually", async () => {
    const baseDraft = {
      version: 2,
      userId: "user-1",
      stage: 3,
      picked: {
        kind: "plant",
        id: "plant-1",
        commonName: "Tomato",
        variety: "Moneymaker",
        botanicalName: "Solanum lycopersicum",
        photoUrl: null,
      },
      variety: "",
      plantId: "plant-1",
      plantMadeFor: "",
      quantity: 12,
      sownAs: "Counted",
      packetShare: "Whole",
      packetCount: 1,
      aboutSeeds: 200,
      grams: "",
      packetSays: "",
      purpose: "ForSale",
      containerKind: "Tray",
      trays: 1,
      traysChosen: false,
      moduleTrays: false,
      customCellSize: null,
      cellsPerTray: null,
      potSizeId: "pot-1",
      source: "Cuttings",
      startedOn: null,
      startedOnChosen: false,
      supplierId: "",
      newSupplier: "",
      newPassport: "",
      newOther: "",
      sourceReference: "",
      sowBy: "",
      originCountry: "GB",
      otherCountry: false,
      cost: "",
      costNothing: false,
      locationId: "bench-1",
      cuttingsMode: true,
      motherId: "mother-1",
      newMother: "",
      chosenStock: null,
      chosenInvoiceLine: null,
      seedPassport: null,
      packet: null,
      fromPhoto: {},
      madeSeed: false,
      photoKinds: [],
    };

    const draftKey = "hortiplanner.startBatch.draft:user-1";

    // 1. Cuttings draft when /api/mother-plants returns 500 -> motherId stays "mother-1" in storage!
    const failed = new Set(["/api/mother-plants"]);
    setupEndpoints(failed);
    const rawCuttings = JSON.stringify(baseDraft);
    sessionStorage.setItem(draftKey, rawCuttings);
    render();
    await settle();

    expect(JSON.parse(sessionStorage.getItem(draftKey)!).motherId).toBe(
      "mother-1",
    );
    expect(host.textContent).toContain("mother plants");
    expect(findButton("Try again")).toBeTruthy();

    // Recover mother plants via Try again -> motherId is kept and restored!
    failed.clear();
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/mother-plants") {
        return Promise.resolve({
          data: [{ id: "mother-1", name: "Stock Bush A", archived: false }],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "plant-1",
              commonName: "Tomato",
              variety: "Moneymaker",
              botanicalName: "Solanum lycopersicum",
              archived: false,
              hasPhoto: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: [
            {
              id: "loc-1",
              name: "Bench 1",
              kind: "Bench",
              archived: false,
              parentId: null,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/pot-sizes") {
        return Promise.resolve({
          data: [{ id: "pot-1", name: "9cm", archived: false }],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });
    findButton("Try again")!.click();
    await settle();
    expect(JSON.parse(sessionStorage.getItem(draftKey)!).motherId).toBe(
      "mother-1",
    );
    expect(host.textContent).not.toContain("no longer on your list");
    unmountLast();

    // 2. Slow /api/mother-plants response (never resolves immediately) must NEVER overwrite motherId with ""!
    let resolveMothers!: (val: unknown) => void;
    const slowMothers = new Promise((res) => {
      resolveMothers = res;
    });
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/mother-plants") return slowMothers;
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "plant-1",
              commonName: "Tomato",
              variety: "Moneymaker",
              botanicalName: "Solanum lycopersicum",
              archived: false,
              hasPhoto: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: [
            {
              id: "loc-1",
              name: "Bench 1",
              kind: "Bench",
              archived: false,
              parentId: null,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/pot-sizes") {
        return Promise.resolve({
          data: [{ id: "pot-1", name: "9cm", archived: false }],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });
    sessionStorage.setItem(draftKey, rawCuttings);
    render();
    await settle();
    expect(JSON.parse(sessionStorage.getItem(draftKey)!).motherId).toBe(
      "mother-1",
    );
    resolveMothers({
      data: [{ id: "mother-1", name: "Stock Bush A", archived: false }],
      response: new Response("[]", { status: 200 }),
    });
    await settle();
    expect(JSON.parse(sessionStorage.getItem(draftKey)!).motherId).toBe(
      "mother-1",
    );
    unmountLast();

    // 3. Individual 500 failures for /api/plants, /api/suppliers, and /api/purchases each keep draft untouched!
    const singleFailureCases: Array<{
      failPath: string;
      draft: Record<string, unknown>;
      expectedText: RegExp;
    }> = [
      {
        failPath: "/api/plants",
        draft: {
          ...baseDraft,
          source: "SeedLot",
          cuttingsMode: false,
          motherId: "",
        },
        expectedText: /plants couldn't be loaded/i,
      },
      {
        failPath: "/api/suppliers",
        draft: {
          ...baseDraft,
          source: "BoughtIn",
          cuttingsMode: false,
          motherId: "",
          supplierId: "sup-1",
        },
        expectedText: /suppliers/i,
      },
      {
        failPath: "/api/purchases",
        draft: {
          ...baseDraft,
          source: "BoughtIn",
          cuttingsMode: false,
          motherId: "",
          chosenInvoiceLine: {
            purchaseLineId: "line-1",
            description: "Tomato plugs",
            supplierName: "Seed Co",
          },
        },
        expectedText: /supplier invoices/i,
      },
    ];

    for (const testCase of singleFailureCases) {
      setupEndpoints(new Set([testCase.failPath]));
      const raw = JSON.stringify(testCase.draft);
      sessionStorage.setItem(draftKey, raw);
      render();
      await settle();

      expect(sessionStorage.getItem(draftKey)).toBe(raw);
      expect(host.textContent).toMatch(testCase.expectedText);
      expect(findButton("Try again")).toBeTruthy();
      unmountLast();
    }
  });
});
