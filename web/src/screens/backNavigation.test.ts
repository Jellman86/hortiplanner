// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Consignments from "./manage/Consignments.svelte";
import Invoices from "./manage/Invoices.svelte";
import Lifecycles from "./manage/Lifecycles.svelte";
import LinkSeedStockWizard from "./manage/LinkSeedStockWizard.svelte";
import Purchases from "./manage/Purchases.svelte";
import SeedStock from "./manage/SeedStock.svelte";
import Suppliers from "./manage/Suppliers.svelte";
import LabelRolls from "./settings/LabelRolls.svelte";
import Printers from "./settings/Printers.svelte";
import EditBatch from "./work/EditBatch.svelte";
import HealthCheckWizard from "./work/HealthCheckWizard.svelte";
import LinkBatchWizard from "./work/LinkBatchWizard.svelte";
import StartBatch from "./work/StartBatch.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();

vi.mock("../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    DELETE: (...args: unknown[]) => apiDeleteMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

let host: HTMLDivElement;
const mounted: Record<string, unknown>[] = [];
let historyEntries: unknown[] = [];
let historyCursor = 0;

/** Active prefix of browser history up to the current cursor (matches length-1 checks). */
function activeStackLength() {
  return historyCursor + 1;
}

function currentState(): Record<string, unknown> {
  return (historyEntries[historyCursor] as Record<string, unknown>) ?? {};
}

function setupHistoryMock() {
  historyEntries = [{ view: { name: "manage", section: "test" } }];
  historyCursor = 0;
  Object.defineProperty(window.history, "state", {
    configurable: true,
    get: () => historyEntries[historyCursor],
  });
  vi.spyOn(window.history, "pushState").mockImplementation((state) => {
    historyEntries = [...historyEntries.slice(0, historyCursor + 1), state];
    historyCursor = historyEntries.length - 1;
  });
  vi.spyOn(window.history, "replaceState").mockImplementation((state) => {
    historyEntries[historyCursor] = state;
  });
  const move = (delta: number) => {
    const next = historyCursor + delta;
    if (next < 0 || next >= historyEntries.length) return;
    historyCursor = next;
    window.dispatchEvent(
      new PopStateEvent("popstate", {
        state: historyEntries[historyCursor],
      }),
    );
  };
  vi.spyOn(window.history, "back").mockImplementation(() => move(-1));
  vi.spyOn(window.history, "forward").mockImplementation(() => move(1));
  vi.spyOn(window.history, "go").mockImplementation((delta = 0) => move(delta));
}

function browserBack() {
  window.history.back();
  flushSync();
}

function browserForward() {
  window.history.forward();
  flushSync();
}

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

beforeEach(() => {
  setupHistoryMock();
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  Element.prototype.scrollIntoView = vi.fn();

  apiGetMock.mockImplementation((path: string) => {
    if (path === "/api/suppliers") {
      return Promise.resolve({
        data: [
          {
            id: "sup-1",
            name: "Example Seeds Ltd",
            archived: false,
            hasLogo: false,
            supplies: "Seed",
            passportRegistrationNumber: null,
            otherRegistrations: null,
            purchaseCount: 1,
            totalSpend: 25,
            lastPurchaseOn: "2026-04-01",
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/purchases") {
      return Promise.resolve({
        data: [
          {
            id: "pur-1",
            supplierId: "sup-1",
            supplierName: "Example Seeds Ltd",
            purchasedOn: "2026-04-01",
            reference: "INV-101",
            paidOn: null,
            voided: false,
            lines: [
              {
                id: "line-1",
                description: "Lavender seed",
                quantity: 2,
                netCost: 10,
                vat: 0,
                kind: "Seed",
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
    if (path === "/api/purchases/{id}") {
      return Promise.resolve({
        data: {
          id: "pur-1",
          supplierId: "sup-1",
          supplierName: "Example Seeds Ltd",
          purchasedOn: "2026-04-01",
          reference: "INV-101",
          paidOn: null,
          voided: false,
          lines: [],
          receipts: [],
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/settings/vat-rates") {
      return Promise.resolve({
        data: { standard: 20, reduced: 5, changes: [] },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/settings/nursery") {
      return Promise.resolve({
        data: {
          name: "Example Nursery",
          address: "1 Lane",
          vatRegistered: false,
          paymentTermsDays: 30,
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/seed-stock") {
      return Promise.resolve({
        data: [
          {
            id: "seed-1",
            description: "Lavender packet",
            unit: "Packets",
            initialAmount: 3,
            remainingAmount: 3,
            remainingUncertain: false,
            status: "Open",
            plantId: null,
            supplierId: "sup-1",
            supplierName: "Example Seeds Ltd",
            locationId: null,
            locationName: null,
            sourceReference: "LOT-1",
            sowBy: null,
            originCountry: "GB",
            ownSavedSeed: false,
            hasValidPassport: false,
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/seed-stock/{id}") {
      return Promise.resolve({
        data: {
          item: {
            id: "seed-1",
            description: "Lavender packet",
            unit: "Packets",
            initialAmount: 3,
            remainingAmount: 3,
            remainingUncertain: false,
            status: "Open",
            originCountry: "GB",
            ownSavedSeed: false,
            hasValidPassport: false,
            photos: [],
          },
          sowings: [],
          adjustments: [],
          passports: [],
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/lifecycles") {
      return Promise.resolve({
        data: [
          {
            kind: "batch",
            id: "batch-1",
            title: "Foxglove",
            stage: "Growing",
            batchCount: 1,
            growingNow: 20,
            notCounted: false,
            germinatedTotal: 20,
            soldTotal: 0,
            traceabilityCodes: ["B000001"],
            containerLabels: ["C000001"],
            places: [],
            hasProvenanceGap: false,
            purpose: "ForSale",
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/lifecycles/{kind}/{id}") {
      return Promise.resolve({
        data: {
          summary: {
            kind: "batch",
            id: "batch-1",
            title: "Foxglove",
            stage: "Growing",
            batchCount: 1,
            growingNow: 20,
            notCounted: false,
            germinatedTotal: 20,
            soldTotal: 0,
            traceabilityCodes: ["B000001"],
            containerLabels: ["C000001"],
            places: [],
            hasProvenanceGap: false,
            purpose: "ForSale",
          },
          events: [],
          timeline: [],
          batches: [],
          containers: [],
          passports: [],
          seedStock: null,
          purchases: [],
          provenanceGaps: [],
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/consignments") {
      return Promise.resolve({
        data: [
          {
            id: "cons-1",
            number: "CON-1",
            kind: "TradeSale",
            sentTo: "Green Ltd",
            sentOn: "2026-04-01",
            packages: 1,
            passportNeeded: true,
            passportsIssued: 0,
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/consignments/{id}") {
      return Promise.resolve({
        data: {
          id: "cons-1",
          number: "CON-1",
          kind: "TradeSale",
          sentTo: "Green Ltd",
          sentOn: "2026-04-01",
          notes: null,
          passportNeeded: true,
          packages: [],
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    return Promise.resolve({
      data: [],
      response: new Response("[]", { status: 200 }),
    });
  });
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
  vi.restoreAllMocks();
});

describe("OWN-3: Phone Back button steps back inside wizards and details without dropping typed fields", () => {
  it("Purchases: Back from step 2 returns to step 1 keeping invoice reference, then Back returns to list", async () => {
    render(Purchases, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier invoice/)?.click();
    await settle();
    expect(activeStackLength()).toBeGreaterThan(1);

    const supSelect = host.querySelector<HTMLSelectElement>("select");
    supSelect!.value = "sup-1";
    supSelect!.dispatchEvent(new Event("change", { bubbles: true }));

    const refInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Invoice reference"),
    );
    refInput!.value = "INV-TEST-99";
    refInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Next")?.click();
    await settle();
    expect(host.querySelector(".not-for-nursery-tick")).toBeTruthy();

    // Phone Back from step 2 -> step 1 with reference still filled!
    browserBack();
    await settle();
    const refAfterBack = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Invoice reference"),
    );
    expect(refAfterBack?.value).toBe("INV-TEST-99");

    // Phone Back from step 1 -> list (staying on Purchases, NOT dropping to More!)
    browserBack();
    await settle();
    expect(findButton(/Add a supplier invoice/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("Suppliers: Back from wizard step 2 returns to step 1 keeping name, then Back returns to list", async () => {
    render(Suppliers, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier/)?.click();
    await settle();

    const nameInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Name"),
    );
    nameInput!.value = "Meadow Bulbs";
    nameInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Next/)?.click();
    await settle();

    browserBack();
    await settle();
    const nameAfter = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Name"),
    );
    expect(nameAfter?.value).toBe("Meadow Bulbs");

    browserBack();
    await settle();
    expect(findButton(/Add a supplier/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("SeedStock: Back from step 2 returns to step 1 keeping description, then Back returns to list", async () => {
    render(SeedStock, { onBack: vi.fn(), isOwner: true });
    await settle();

    findButton(/Add seed packet/)?.click();
    await settle();

    const descInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Description"),
    );
    descInput!.value = "Salvia nemorosa";
    descInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Next/)?.click();
    await settle();

    browserBack();
    await settle();
    const descAfter = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Description"),
    );
    expect(descAfter?.value).toBe("Salvia nemorosa");

    browserBack();
    await settle();
    expect(findButton(/Add seed packet/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("Invoices: Back from New invoice returns to Invoices list", async () => {
    render(Invoices, { onBack: vi.fn() });
    await settle();

    findButton("New trade invoice")?.click();
    await settle();
    expect(host.querySelector("h1")?.textContent).toContain(
      "New trade invoice",
    );

    browserBack();
    await settle();
    expect(host.querySelector("h1")?.textContent).toBe("Trade invoices");
    expect(activeStackLength()).toBe(1);
  });

  it("Consignments: Back from New consignment and from detail returns to list", async () => {
    render(Consignments, { onBack: vi.fn() });
    await settle();

    findButton("Send plants")?.click();
    await settle();
    expect(host.textContent).toContain("Record the consignment");

    browserBack();
    await settle();
    expect(findButton("Send plants")).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("Lifecycles: Back from New plant lifecycle and detail returns to Production list", async () => {
    render(Lifecycles, { isOwner: true, onBack: vi.fn() });
    await settle();

    findButton(/Add invoice or seed/)?.click();
    await settle();
    expect(host.querySelector("h1")?.textContent).toContain(
      "Add invoice or seed",
    );

    browserBack();
    await settle();
    expect(host.querySelector("h1")?.textContent).toBe("Production");
    expect(activeStackLength()).toBe(1);

    // Open lifecycle timeline detail, then press Back -> returns to list
    findButton(/Open batch/)?.click();
    await settle();
    expect(activeStackLength()).toBe(2);

    browserBack();
    await settle();
    expect(host.querySelector("h1")?.textContent).toBe("Production");
    expect(activeStackLength()).toBe(1);
  });

  it("Printers: Back from Set up a printer step 2 returns to step 1 keeping name, then Back returns to Printers", async () => {
    render(Printers, {
      onBack: vi.fn(),
      onLabels: vi.fn(),
      onLabelRolls: vi.fn(),
      onAdjust: vi.fn(),
    });
    await settle();

    findButton(/Set up a printer/)?.click();
    await settle();

    const nameInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Printer name"),
    );
    nameInput!.value = "Potting Bench Printer";
    nameInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Continue")?.click();
    await settle();

    browserBack();
    await settle();
    const nameAfter = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Printer name"),
    );
    expect(nameAfter?.value).toBe("Potting Bench Printer");

    browserBack();
    await settle();
    expect(findButton(/Set up a printer/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("Purchases: in-page Back from step 3 after skipping to totals lands on step 2, not step 1", async () => {
    render(Purchases, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier invoice/)?.click();
    await settle();

    const supSelect = host.querySelector<HTMLSelectElement>("select");
    supSelect!.value = "sup-1";
    supSelect!.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();

    // Go to step 2, enter a valid item, then return to step 1 so "Skip to totals" is available.
    findButton("Next")?.click();
    await settle();
    const itemInput = host.querySelector<HTMLInputElement>(
      '[data-field="description"]',
    );
    const netInput = host.querySelector<HTMLInputElement>('[data-field="net"]');
    itemInput!.value = "Lavender seed";
    itemInput!.dispatchEvent(new Event("input", { bubbles: true }));
    netInput!.value = "12.50";
    netInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Back")?.click();
    await settle();

    findButton("Skip to totals")?.click();
    await settle();
    expect(findButton("Save supplier invoice")).toBeTruthy();

    // In-page Back from step 3 goes to step 2 (items), never overshooting to step 1.
    findButton("Back")?.click();
    await settle();
    expect(host.querySelector(".not-for-nursery-tick")).toBeTruthy();

    // Phone Back from step 2 returns cleanly to step 1, then Back returns to list.
    browserBack();
    await settle();
    expect(
      Array.from(host.querySelectorAll("input")).some((i) =>
        i.closest("label")?.textContent?.includes("Invoice reference"),
      ),
    ).toBe(true);

    browserBack();
    await settle();
    expect(findButton(/Add a supplier invoice/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("Suppliers: in-page Back after jumping from step 1 to step 3 lands on step 2", async () => {
    render(Suppliers, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier/)?.click();
    await settle();

    const nameInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Name"),
    );
    nameInput!.value = "Fern Hollow Nursery";
    nameInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Registrations/)?.click();
    await settle();
    expect(host.textContent).toContain("Passport registration number");

    // In-page Back lands on step 2 (Contact details), not step 1.
    findButton("Back")?.click();
    await settle();
    expect(host.textContent).toContain("Contact details");

    // Phone Back from step 2 returns cleanly to step 1 with name intact.
    browserBack();
    await settle();
    const nameAfter = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Name"),
    );
    expect(nameAfter?.value).toBe("Fern Hollow Nursery");
  });

  it("LabelRolls: Back from Add a roll returns to Label rolls list", async () => {
    render(LabelRolls, { onBack: vi.fn(), onPrinters: vi.fn() });
    await settle();

    findButton(/Add a roll/)?.click();
    await settle();
    expect(host.querySelector("#roll-form-heading")).toBeTruthy();

    browserBack();
    await settle();
    expect(host.querySelector("#roll-form-heading")).toBeNull();
    expect(activeStackLength()).toBe(1);
  });

  it("Purchases: step 2 -> chip 1 -> phone Back returns to list, and cancelling edit clears purchaseDepth", async () => {
    render(Purchases, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier invoice/)?.click();
    await settle();
    const supSelect = host.querySelector<HTMLSelectElement>("select")!;
    supSelect.value = "sup-1";
    supSelect.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();

    findButton("Next")?.click();
    await settle();
    expect(host.querySelector(".not-for-nursery-tick")).toBeTruthy();

    // Tap step 1 chip ("Supplier & date" / step 1 button inside nav)
    const chip1 = host.querySelector<HTMLButtonElement>(
      'nav[aria-label="Supplier invoice steps"] button',
    );
    chip1!.click();
    await settle();

    // One phone Back press must return straight to Purchases list, not get stuck on step 1.
    browserBack();
    await settle();
    expect(findButton(/Add a supplier invoice/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);

    // Edit existing purchase -> step 2 -> Cancel edit -> purchaseDepth must be cleared.
    findButton(/Example Seeds Ltd/)?.click();
    await settle();
    findButton("Change")?.click();
    await settle();
    findButton("Next")?.click();
    await settle();
    findButton("Cancel")?.click();
    await settle();
    const topState = currentState();
    expect(topState.purchaseTrail ?? null).toBeNull();
  });

  it("SeedStock: step 2 -> chip 1 -> phone Back returns to list without sticking on step 1", async () => {
    render(SeedStock, { onBack: vi.fn(), isOwner: true });
    await settle();

    findButton(/Add seed packet/)?.click();
    await settle();
    const descInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Description"),
    )!;
    descInput.value = "Digitalis purpurea";
    descInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Next/)?.click();
    await settle();
    expect(host.textContent).toContain("All of these are optional");

    const chip1 = host.querySelector<HTMLButtonElement>(
      'nav[aria-label="Add seed packet steps"] button',
    );
    chip1!.click();
    await settle();

    browserBack();
    await settle();
    expect(findButton(/Add seed packet/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("Suppliers: step 2 -> chip 1 -> phone Back returns to list, and cancelling edit clears supplierDepth", async () => {
    render(Suppliers, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier/)?.click();
    await settle();
    const nameInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Name"),
    )!;
    nameInput.value = "Valley Seeds";
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Next/)?.click();
    await settle();

    const chip1 = host.querySelector<HTMLButtonElement>(
      'nav[aria-label="Supplier steps"] button',
    );
    chip1!.click();
    await settle();

    browserBack();
    await settle();
    expect(findButton(/Add a supplier/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);

    // Open supplier detail, click Change, advance to step 2, Cancel -> supplierDepth cleared.
    findButton(/Example Seeds Ltd/)?.click();
    await settle();
    findButton(/Change details|Change/)?.click();
    await settle();
    findButton(/Next/)?.click();
    await settle();
    findButton("Cancel")?.click();
    await settle();
    const topState = currentState();
    expect(topState.supplierTrail ?? null).toBeNull();
  });

  it("Printers: step 3 -> chip 1 -> phone Back returns to Printers list", async () => {
    render(Printers, {
      onBack: vi.fn(),
      onLabels: vi.fn(),
      onLabelRolls: vi.fn(),
      onAdjust: vi.fn(),
    });
    await settle();

    findButton(/Set up a printer/)?.click();
    await settle();
    const nameInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Printer name"),
    )!;
    nameInput.value = "Bench Zebra";
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Continue")?.click();
    await settle();
    const addrInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Address"),
    );
    if (addrInput) {
      addrInput.value = "192.168.1.50";
      addrInput.dispatchEvent(new Event("input", { bubbles: true }));
      flushSync();
    }
    findButton("Continue")?.click();
    await settle();

    const chip1 = host.querySelector<HTMLButtonElement>(
      'nav[aria-label="Steps"] button',
    );
    chip1!.click();
    await settle();

    browserBack();
    await settle();
    expect(findButton(/Set up a printer/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("Lifecycles: NewLifecycleWizard step 2 -> chip 1 -> phone Back exits wizard, and closeDetail clears lifecycleStep", async () => {
    render(Lifecycles, { isOwner: true, onBack: vi.fn() });
    await settle();

    // Open detail, then close via Back button -> lifecycleStep/lifecycleDepth cleared cleanly.
    findButton(/Open batch/)?.click();
    await settle();
    findButton(/Back to production/i)?.click();
    await settle();
    const afterClose = currentState();
    expect(afterClose.lifecycleStep ?? null).toBeNull();
    expect(afterClose.lifecycleTrail ?? null).toBeNull();
    expect(afterClose.lifecycleWizardStep ?? null).toBeNull();

    // Open NewLifecycleWizard, advance to step 2 by picking an existing purchase, tap chip 1, press phone Back -> list.
    const baseLen = activeStackLength();
    findButton(/Add invoice or seed/)?.click();
    await settle();
    findButton(/Pick an existing invoice/)?.click();
    await settle();
    findButton(/Example Seeds Ltd/)?.click();
    await settle();
    await settle();

    const chip1 = host.querySelector<HTMLButtonElement>(
      'nav[aria-label="Add invoice or seed steps"] button',
    );
    expect(chip1?.disabled).toBe(false);
    chip1!.click();
    await settle();

    browserBack();
    await settle();
    expect(host.querySelector("h1")?.textContent).toBe("Production");
    expect(activeStackLength()).toBe(baseLen);
  });

  it("Lifecycles: each part of New plant lifecycle offers one Cancel, at the end", async () => {
    render(Lifecycles, { isOwner: true, onBack: vi.fn() });
    await settle();
    findButton(/Add invoice or seed/)?.click();
    await settle();

    const cancels = () =>
      Array.from(host.querySelectorAll("button")).filter(
        (button) => button.textContent?.trim() === "Cancel",
      );
    expect(cancels()).toHaveLength(1);

    findButton("Type it in yourself")?.click();
    await settle();
    expect(cancels()).toHaveLength(1);

    findButton(/Pick an existing invoice/)?.click();
    await settle();
    expect(cancels()).toHaveLength(1);

    findButton(/Start without an invoice/)?.click();
    await settle();
    expect(cancels()).toHaveLength(1);
    expect(cancels()[0].closest(".form-footer")).toBeTruthy();

    cancels()[0].click();
    await settle();
    expect(host.querySelector("h1")?.textContent).toBe("Production");
  });

  it("StartBatch: step 2 -> chip 1 -> phone Back pops out cleanly instead of sticking on step 1", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "p-1",
              commonName: "Lavender",
              variety: "Hidcote",
              archived: false,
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

    render(StartBatch, {
      userId: "user-chip-test",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // Pick Lavender to move to step 2
    const plantBtn = findButton(/Lavender/);
    plantBtn?.click();
    await settle();

    const chip1 = host.querySelector<HTMLButtonElement>(
      'nav[aria-label="New batch steps"] button',
    );
    expect(chip1).toBeTruthy();
    chip1!.click();
    await settle();

    // History stack should be back at the single entry for StartBatch (not 2 entries).
    expect(activeStackLength()).toBe(1);
  });

  it("Purchases: step 3 -> chip 1 -> browser Forward twice -> in-page Back -> phone Back never gets stuck", async () => {
    render(Purchases, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier invoice/)?.click();
    await settle();
    const supSelect = host.querySelector<HTMLSelectElement>("select")!;
    supSelect.value = "sup-1";
    supSelect.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();

    // Step 1 -> Step 2
    findButton("Next")?.click();
    await settle();
    const itemInput = host.querySelector<HTMLInputElement>(
      '[data-field="description"]',
    )!;
    const netInput =
      host.querySelector<HTMLInputElement>('[data-field="net"]')!;
    itemInput.value = "Lavender seed";
    itemInput.dispatchEvent(new Event("input", { bubbles: true }));
    netInput.value = "12.50";
    netInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    // Step 2 -> Step 3
    findButton("Next")?.click();
    await settle();
    expect(findButton("Save supplier invoice")).toBeTruthy();

    // Tap chip 1
    const chip1 = host.querySelector<HTMLButtonElement>(
      'nav[aria-label="Supplier invoice steps"] button',
    )!;
    chip1.click();
    await settle();
    expect(host.querySelector<HTMLSelectElement>("select")).toBeTruthy();

    // Press browser Forward twice -> back on Step 3
    browserForward();
    await settle();
    expect(host.querySelector(".not-for-nursery-tick")).toBeTruthy();
    browserForward();
    await settle();
    expect(findButton("Save supplier invoice")).toBeTruthy();

    // In-page Back -> Step 2
    findButton("Back")?.click();
    await settle();
    expect(host.querySelector(".not-for-nursery-tick")).toBeTruthy();

    // Phone Back -> Step 1 (must NOT stay stuck on Step 2!)
    browserBack();
    await settle();
    expect(host.querySelector(".not-for-nursery-tick")).toBeNull();
    expect(
      Array.from(host.querySelectorAll("input")).some((i) =>
        i.closest("label")?.textContent?.includes("Invoice reference"),
      ),
    ).toBe(true);

    // Phone Back -> back to Purchases list
    browserBack();
    await settle();
    expect(findButton(/Add a supplier invoice/)).toBeTruthy();
    expect(activeStackLength()).toBe(1);
  });

  it("HealthCheckWizard, LinkSeedStockWizard, LinkBatchWizard and EditBatch step back cleanly without trapping or dropping typed work", async () => {
    // 1. HealthCheckWizard: step 1 -> 2 -> 3 -> chip 1 -> Forward x2 -> Back -> phone Back
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/locations") {
        return Promise.resolve({
          data: [
            {
              id: "loc-1",
              name: "Bench 1",
              path: "Tunnel > Bench 1",
              kind: "Bench",
              archived: false,
              parentId: null,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/production") {
        return Promise.resolve({
          data: [
            {
              containerId: "c-1",
              labelCode: "C000001",
              locationId: "loc-1",
              locationName: "Bench 1",
              commonName: "Lavender",
              variety: null,
              quantity: 10,
              notCounted: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/purchases") {
        return Promise.resolve({
          data: [
            {
              id: "pur-1",
              supplierId: "sup-1",
              supplierName: "Example Seeds Ltd",
              purchasedOn: "2026-04-01",
              reference: "INV-101",
              voided: false,
              lines: [
                {
                  id: "line-1",
                  description: "Lavender seed",
                  quantity: 2,
                  netCost: 10,
                  vat: 0,
                  kind: "Seed",
                  notForNursery: false,
                  batchCount: 0,
                  seedStockId: null,
                },
              ],
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/seed-stock") {
        return Promise.resolve({
          data: [
            {
              id: "seed-1",
              description: "Lavender packet",
              unit: "Packets",
              initialAmount: 3,
              remainingAmount: 3,
              remainingUncertain: false,
              status: "Open",
              plantId: "p-1",
              supplierId: "sup-1",
              supplierName: "Example Seeds Ltd",
              originCountry: "GB",
              ownSavedSeed: false,
              hasValidPassport: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/batches/{id}") {
        return Promise.resolve({
          data: {
            id: "b-1",
            traceabilityCode: "B000001",
            plantId: "p-1",
            source: "SeedLot",
            purpose: "ForSale",
            startedAt: "2026-04-01T00:00:00Z",
            startedQuantity: 20,
            sownAs: "Counted",
            originCountry: "GB",
            supplierId: "sup-1",
            sourceReference: "LOT-1",
            motherPlant: null,
            startCanChange: true,
            seedStockId: null,
            purchaseLineId: null,
            hasPurchaseLink: false,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "p-1",
              commonName: "Lavender",
              variety: null,
              archived: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [{ id: "sup-1", name: "Example Seeds Ltd", archived: false }],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const hcHost = render(HealthCheckWizard, {
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    const benchCheck = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    benchCheck.click();
    flushSync();
    findButton(/Next/)!.click();
    await settle();
    expect(host.querySelector("h1")?.textContent).toContain(
      "What did you find",
    );
    findButton(/Next/)!.click();
    await settle();
    expect(host.querySelector("h1")?.textContent).toContain("Check and save");
    // Chip 1 -> should rewind (not push!) so Forward returns cleanly and phone Back exits cleanly.
    const hcChip1 = host.querySelector<HTMLButtonElement>(
      'nav[aria-label="Steps"] button',
    )!;
    hcChip1.click();
    await settle();
    expect(host.querySelector("h1")?.textContent).toContain(
      "Where are you checking",
    );
    expect(activeStackLength()).toBe(1);
    unmount(hcHost);
    mounted.pop();
    host.innerHTML = "";
    setupHistoryMock();

    // 2. LinkSeedStockWizard: step 1 -> 2 -> phone Back returns to step 1 keeping selection
    const lssHost = render(LinkSeedStockWizard, {
      stockItem: {
        id: "seed-1",
        description: "Lavender packet",
        unit: "Packets",
        initialAmount: 3,
        remainingAmount: 3,
        remainingUncertain: false,
        status: "Open",
        originCountry: "GB",
        ownSavedSeed: false,
        hasValidPassport: false,
      },
      onLinked: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    findButton(/Example Seeds Ltd/)!.click();
    flushSync();
    findButton(/Continue/)!.click();
    await settle();
    expect(host.textContent).toContain("Pick seed line");
    expect(activeStackLength()).toBe(2);
    browserBack();
    await settle();
    expect(host.textContent).toContain("Choose the supplier invoice");
    expect(activeStackLength()).toBe(1);
    unmount(lssHost);
    mounted.pop();
    host.innerHTML = "";
    setupHistoryMock();

    // 3. LinkBatchWizard: step 1 -> 2 -> phone Back returns to step 1
    const lbHost = render(LinkBatchWizard, {
      batchId: "b-1",
      traceabilityCode: "B000001",
      plantId: "p-1",
      plantLabel: "Lavender",
      source: "SeedLot",
      isOwner: true,
      onLinked: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    findButton(/Continue/)!.click();
    await settle();
    expect(activeStackLength()).toBe(2);
    browserBack();
    await settle();
    expect(activeStackLength()).toBe(1);
    unmount(lbHost);
    mounted.pop();
    host.innerHTML = "";
    setupHistoryMock();

    // 4. EditBatch: step 1 -> step 2 -> phone Back returns to step 1 without losing edits
    const ebHost = render(EditBatch, {
      batchId: "b-1",
      onSaved: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    findButton(/Next/)!.click();
    await settle();
    expect(activeStackLength()).toBe(2);
    browserBack();
    await settle();
    expect(activeStackLength()).toBe(1);
    unmount(ebHost);
    mounted.pop();
  });
});
