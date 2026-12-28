// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Invoices from "./Invoices.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

let host: HTMLDivElement;
const mounted: Record<string, unknown>[] = [];

function render(props: Record<string, unknown> = {}) {
  const instance = mount(Invoices, {
    target: host,
    props: { onBack: vi.fn(), ...props },
  });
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

function mockInvoicesEndpoints(
  failPaths: Set<string>,
  options: { vatRegistered?: boolean } = {},
) {
  const { vatRegistered = true } = options;
  apiGetMock.mockImplementation((path: string) => {
    if (failPaths.has(path)) {
      return Promise.resolve({
        data: undefined,
        error: "Server error",
        response: new Response("Server error", { status: 500 }),
      });
    }
    if (path === "/api/invoices") {
      return Promise.resolve({
        data: [
          {
            id: "inv-1",
            number: 42,
            kind: "Invoice",
            issuedOn: "2026-04-01",
            dueOn: "2026-05-01",
            customerName: "Oaklands Garden Centre",
            total: 120,
            paidOn: null,
            credited: false,
            creditsInvoiceId: null,
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/customers") {
      return Promise.resolve({
        data: [{ id: "cust-1", name: "Oaklands Garden Centre" }],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/plants") {
      return Promise.resolve({
        data: [
          {
            id: "plant-1",
            commonName: "Lavender",
            variety: "Hidcote",
            vatBand: "Standard",
            prices: [{ potSizeId: "pot-1", price: 3.5 }],
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/pot-sizes") {
      return Promise.resolve({
        data: [{ id: "pot-1", name: "9cm" }],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/production") {
      return Promise.resolve({
        data: [
          {
            containerId: "c-1",
            batchId: "b-1",
            plantId: "plant-1",
            labelCode: "C000001",
            potSizeName: "9cm",
            quantity: 20,
            notCounted: false,
            purpose: "ForSale",
            locationName: "Bench 1",
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/settings/nursery") {
      return Promise.resolve({
        data: {
          name: "Croft View Nursery",
          address: "1 Meadow Lane",
          vatRegistered,
          vatNumber: vatRegistered ? "GB123456789" : null,
          paymentTermsDays: 30,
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
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
  vi.restoreAllMocks();
});

describe("Invoices partial load failures (one endpoint failing at a time)", () => {
  it("when only /api/settings/nursery fails, existing invoices still show, New invoice cannot open or claim not VAT registered, and Try again recovers", async () => {
    const failed = new Set(["/api/settings/nursery"]);
    mockInvoicesEndpoints(failed);

    render();
    await settle();

    // Existing invoice list still shows
    expect(host.textContent).toContain("Oaklands Garden Centre");
    // Explains nursery details couldn't be loaded with Try again, and blocks New invoice
    expect(host.textContent).toContain("Nursery details couldn't be loaded");
    expect(findButton("Try again")).toBeTruthy();
    expect(findButton("New trade invoice")?.disabled).toBe(true);
    expect(host.textContent).not.toContain("isn't registered for VAT");

    // Opening directly with startNew=true also refuses to show a VAT-free form
    unmount(mounted.pop()!);
    host.innerHTML = "";
    render({ startNew: true });
    await settle();
    expect(host.textContent).not.toContain("isn't registered for VAT");
    expect(findButton("Issue invoice")).toBeFalsy();

    // Recover nursery details via Try again
    failed.clear();
    findButton("Try again")?.click();
    await settle();
    expect(findButton("New trade invoice")?.disabled).toBe(false);
  });

  it("when only /api/customers fails, does not claim there are no customers, blocks writing, and offers Try again", async () => {
    const failed = new Set(["/api/customers"]);
    mockInvoicesEndpoints(failed);

    render({ startNew: true });
    await settle();

    expect(host.textContent).toContain("Customers couldn't be loaded");
    expect(host.textContent).not.toContain("there are none yet");
    expect(findButton("Try again")).toBeTruthy();
    expect(findButton("Issue invoice")).toBeFalsy();
  });

  it("when only /api/settings/vat-rates fails for a VAT-registered nursery, refuses to fall back to 20 and 5 and offers Try again", async () => {
    const failed = new Set(["/api/settings/vat-rates"]);
    mockInvoicesEndpoints(failed, { vatRegistered: true });

    render({ startNew: true });
    await settle();

    expect(host.textContent).toContain("VAT rates couldn't be loaded");
    expect(findButton("Try again")).toBeTruthy();
    expect(findButton("Issue invoice")).toBeFalsy();
  });

  it("when plants, pot sizes or stock fail, warns plainly with Try again instead of looking empty", async () => {
    const failed = new Set([
      "/api/plants",
      "/api/pot-sizes",
      "/api/production",
    ]);
    mockInvoicesEndpoints(failed, { vatRegistered: false });

    render({ startNew: true });
    await settle();

    expect(host.textContent).toContain("couldn't be loaded");
    expect(findButton("Try again")).toBeTruthy();
    // Can still type a line by hand and issue, or retry to load catalogues
    expect(findButton("Issue invoice")?.disabled).toBe(false);

    failed.clear();
    findButton("Try again")?.click();
    await settle();
    expect(host.textContent).toContain("Lavender 'Hidcote', 9cm");
  });

  it("explains why Issue invoice is disabled when no customer is chosen", async () => {
    mockInvoicesEndpoints(new Set(), { vatRegistered: false });

    render({ startNew: true });
    await settle();

    const select = Array.from(host.querySelectorAll("select")).find((s) =>
      s.closest("label")?.textContent?.includes("Customer"),
    )!;
    select.selectedIndex = 0;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();

    expect(findButton("Issue invoice")?.disabled).toBe(true);
    expect(host.textContent).toContain("Choose a customer");
  });

  it("keeps a draft invoice's VAT intact when returning while /api/settings/nursery fails, then updates rates once after Try again", async () => {
    const failed = new Set<string>();
    let missingVatNumber = true;
    let currentStandardRate = 20;

    apiGetMock.mockImplementation((path: string) => {
      if (failed.has(path)) {
        return Promise.resolve({
          data: undefined,
          error: "Server error",
          response: new Response("Server error", { status: 500 }),
        });
      }
      if (path === "/api/invoices") {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/customers") {
        return Promise.resolve({
          data: [{ id: "cust-1", name: "Oaklands Garden Centre" }],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (
        path === "/api/plants" ||
        path === "/api/pot-sizes" ||
        path === "/api/production"
      ) {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: "Croft View Nursery",
            address: "1 Meadow Lane",
            vatRegistered: true,
            vatNumber: missingVatNumber ? null : "GB123456789",
            paymentTermsDays: 30,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/settings/vat-rates") {
        return Promise.resolve({
          data: { standard: currentStandardRate, reduced: 5, changes: [] },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const openNursery = vi.fn();
    render({ startNew: true, onOpenNurseryDetails: openNursery });
    await settle();

    // Fill a VAT-rated line (20%) on the draft invoice.
    const descInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Description"),
    )!;
    descInput.value = "Lavender Hidcote 9cm";
    descInput.dispatchEvent(new Event("input", { bubbles: true }));
    const priceInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Price each"),
    )!;
    priceInput.value = "10";
    priceInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    // Leave for Nursery details (saves draft to `kept`).
    findButton(/Go to Nursery details/)!.click();
    flushSync();
    expect(openNursery).toHaveBeenCalledTimes(1);

    // Unmount Invoices, then return while /api/settings/nursery fails with 500.
    unmount(mounted.pop()!);
    host.innerHTML = "";
    failed.add("/api/settings/nursery");
    missingVatNumber = false;
    currentStandardRate = 20;

    render({ onOpenNurseryDetails: openNursery });
    await settle();

    // Blocked while nursery details failed.
    expect(host.textContent).toContain("Nursery details couldn't be loaded");
    expect(findButton("Issue invoice")).toBeFalsy();

    // Now /api/settings/nursery recovers and user taps Try again.
    failed.clear();
    findButton("Try again")!.click();
    await settle();

    // The kept line must still have 20% VAT (not wiped to 0%).
    const vatSelect = Array.from(host.querySelectorAll("select")).find((s) =>
      s.closest("label")?.textContent?.includes("VAT"),
    ) as HTMLSelectElement | undefined;
    expect(vatSelect).toBeTruthy();
    expect(vatSelect?.value).toBe("20");
    expect(host.textContent).toContain("£2.00");
    expect(host.textContent).toContain("£12.00");

    // Also verify migrating from draft's original rate when rates changed while away:
    // Leave again, return while /api/settings/vat-rates fails, then recover at 18%.
    // First confirm issuing with unchanged 20% sends vatRate: 20.
    apiPostMock.mockResolvedValue({
      data: { id: "inv-new", number: 43 },
      response: new Response("{}", { status: 201 }),
    });
    findButton("Issue invoice")!.click();
    await settle();
    expect(host.textContent).toContain("Issue this invoice for");
    findButton("Issue invoice")!.click();
    await settle();
    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/invoices",
      expect.objectContaining({
        body: expect.objectContaining({
          lines: [
            expect.objectContaining({
              description: "Lavender Hidcote 9cm",
              vatRate: 20,
            }),
          ],
        }),
      }),
    );

    // Second scenario: draft written at 20%, returns while /api/settings/vat-rates fails,
    // then recovers with standard rate changed to 18% -> migrates once from 20% to 18%.
    unmount(mounted.pop()!);
    host.innerHTML = "";
    missingVatNumber = true;
    currentStandardRate = 20;
    render({ startNew: true, onOpenNurseryDetails: openNursery });
    await settle();

    const desc2 = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Description"),
    )!;
    desc2.value = "Rosemary 1L";
    desc2.dispatchEvent(new Event("input", { bubbles: true }));
    const price2 = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Price each"),
    )!;
    price2.value = "10";
    price2.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Go to Nursery details/)!.click();
    flushSync();
    unmount(mounted.pop()!);
    host.innerHTML = "";

    missingVatNumber = false;
    failed.add("/api/settings/vat-rates");
    currentStandardRate = 18;
    render({ onOpenNurseryDetails: openNursery });
    await settle();
    expect(host.textContent).toContain("VAT rates couldn't be loaded");

    failed.clear();
    findButton("Try again")!.click();
    await settle();

    const vatSelect2 = Array.from(host.querySelectorAll("select")).find((s) =>
      s.closest("label")?.textContent?.includes("VAT"),
    ) as HTMLSelectElement | undefined;
    expect(vatSelect2?.value).toBe("18");
    expect(host.textContent).toContain("£1.80");
  });
});
