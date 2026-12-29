// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { apiGetMock, apiPostMock } = vi.hoisted(() => ({
  apiGetMock: vi.fn(),
  apiPostMock: vi.fn(),
}));

vi.mock("../api/client", () => ({
  api: {
    GET: apiGetMock,
    POST: apiPostMock,
    PUT: vi.fn(),
    PATCH: vi.fn(),
    DELETE: vi.fn(),
  },
}));

import { phoneBackTarget, type Crumb } from "../lib/crumbs.svelte";
import { hubNavKey } from "../lib/hubNav";
import { buildManageCrumbs, type ManageSection } from "../lib/sections";
import HubNav from "./HubNav.svelte";
import Consignments from "./manage/Consignments.svelte";
import Customers from "./manage/Customers.svelte";
import Invoices from "./manage/Invoices.svelte";
import Jobs from "./manage/Jobs.svelte";
import Money from "./manage/Money.svelte";
import MotherPlants from "./manage/MotherPlants.svelte";
import Purchases from "./manage/Purchases.svelte";
import PlantCard from "./work/PlantCard.svelte";
import StartBatch from "./work/StartBatch.svelte";

const mounted: Record<string, unknown>[] = [];
let host: HTMLDivElement;

function makeHost() {
  host = document.createElement("div");
  document.body.appendChild(host);
  return host;
}

async function settle() {
  for (let i = 0; i < 6; i++) {
    await new Promise((r) => setTimeout(r, 0));
    flushSync();
  }
}

beforeEach(() => {
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
});

afterEach(() => {
  while (mounted.length > 0) unmount(mounted.pop()!);
  host?.remove();
  vi.restoreAllMocks();
});

describe("Batch G screen & code review fixes (points 2, 3, 14, 25–30)", () => {
  it("point 2: HubNav scrolls chosen tab into view horizontally without scrolling the page and sets edge fades", () => {
    const scrollToSpy = vi
      .spyOn(window, "scrollTo")
      .mockImplementation(() => {});
    const target = makeHost();

    // Stub layout geometry on HTMLElement prototypes before mount so the mount effect sees an overflowing strip.
    let stripScrollLeft = 0;
    const origGetRect = Element.prototype.getBoundingClientRect;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
      function (this: Element) {
        if (this.classList.contains("hub-nav")) {
          return {
            left: 0,
            right: 375,
            top: 80,
            bottom: 120,
            width: 375,
            height: 40,
            x: 0,
            y: 80,
            toJSON: () => ({}),
          } as DOMRect;
        }
        if (this.parentElement?.classList.contains("hub-nav")) {
          const idx = Array.from(this.parentElement.children).indexOf(this);
          const spans = [
            [0, 150],
            [165, 365],
            [389, 533],
          ];
          const [l, r] = spans[idx] ?? [0, 100];
          const left = l - stripScrollLeft;
          const right = r - stripScrollLeft;
          return {
            left,
            right,
            top: 80,
            bottom: 120,
            width: right - left,
            height: 40,
            x: left,
            y: 80,
            toJSON: () => ({}),
          } as DOMRect;
        }
        return origGetRect.call(this);
      },
    );

    const origDescScrollW = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      "scrollWidth",
    );
    const origDescClientW = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      "clientWidth",
    );
    const origDescScrollL = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      "scrollLeft",
    );
    Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
      configurable: true,
      get() {
        return this.classList.contains("hub-nav") ? 533 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get() {
        return this.classList.contains("hub-nav") ? 375 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, "scrollLeft", {
      configurable: true,
      get() {
        return this.classList.contains("hub-nav") ? stripScrollLeft : 0;
      },
      set(v: number) {
        if (this.classList.contains("hub-nav")) stripScrollLeft = v;
      },
    });

    try {
      mounted.push(
        mount(HubNav, {
          target,
          props: { page: "consignments" },
          context: new Map([
            [hubNavKey, { open: vi.fn(), isOwner: true, atBench: false }],
          ]),
        }),
      );
      flushSync();

      const shell = target.querySelector<HTMLElement>(".hub-nav-shell");
      expect(stripScrollLeft).toBe(158);
      expect(scrollToSpy).not.toHaveBeenCalled();
      expect(shell?.classList.contains("can-scroll-left")).toBe(true);
      expect(shell?.classList.contains("can-scroll-right")).toBe(false);

      // Opening the first tab ("where-we-stand") keeps scrollLeft at 0 and fades the right edge so Consignments is hinted.
      unmount(mounted.pop()!);
      stripScrollLeft = 100;
      mounted.push(
        mount(HubNav, {
          target,
          props: { page: "where-we-stand" },
          context: new Map([
            [hubNavKey, { open: vi.fn(), isOwner: true, atBench: false }],
          ]),
        }),
      );
      flushSync();

      const shell2 = target.querySelector<HTMLElement>(".hub-nav-shell");
      expect(stripScrollLeft).toBe(0);
      expect(shell2?.classList.contains("can-scroll-left")).toBe(false);
      expect(shell2?.classList.contains("can-scroll-right")).toBe(true);
    } finally {
      if (origDescScrollW)
        Object.defineProperty(
          HTMLElement.prototype,
          "scrollWidth",
          origDescScrollW,
        );
      if (origDescClientW)
        Object.defineProperty(
          HTMLElement.prototype,
          "clientWidth",
          origDescClientW,
        );
      if (origDescScrollL)
        Object.defineProperty(
          HTMLElement.prototype,
          "scrollLeft",
          origDescScrollL,
        );
    }
  });

  it("point 3: opening Add a customer hides the header button and Cancel closes and restores focus", async () => {
    apiGetMock.mockResolvedValue({
      data: [],
      response: new Response("[]", { status: 200 }),
    });
    const target = makeHost();
    mounted.push(
      mount(Customers, {
        target,
        props: { onBack: vi.fn() },
      }),
    );
    await settle();

    const headerBtn = target.querySelector<HTMLButtonElement>(
      "button.page-header-primary",
    )!;
    expect(headerBtn.textContent).toContain("Add a customer");
    expect(headerBtn.classList.contains("action-hidden")).toBe(false);

    headerBtn.click();
    await settle();

    // Header button stays in the DOM to preserve layout height, but is hidden and excluded from focus/clicks.
    expect(headerBtn.classList.contains("action-hidden")).toBe(true);
    expect(headerBtn.getAttribute("aria-hidden")).toBe("true");
    expect(headerBtn.tabIndex).toBe(-1);

    const nameInput = target.querySelector<HTMLInputElement>(
      "form input[required]",
    )!;
    // The cursor is in the first box, so the words can be typed straight away.
    expect(document.activeElement).toBe(nameInput);
    nameInput.value = "Typed words";
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    // Even if its handler were somehow invoked while open, typed text stays intact.
    headerBtn.click();
    flushSync();
    expect(nameInput.value).toBe("Typed words");

    const cancelBtn = target.querySelector<HTMLButtonElement>(
      "button.form-footer-cancel",
    )!;
    cancelBtn.click();
    await settle();

    expect(target.querySelector("form.customer-form")).toBeNull();
    expect(headerBtn.classList.contains("action-hidden")).toBe(false);
    expect(headerBtn.getAttribute("aria-hidden")).toBeNull();
    expect(document.activeElement).toBe(headerBtn);
  });

  it("point 14: sibling hub tabs go back to More (owner) or Record work (staff), while child pages keep their parent", () => {
    const goRecord = vi.fn();
    const goMore = vi.fn();
    const openSection = vi.fn();
    const openHubPage = vi.fn();
    const recordWorkCrumb: Crumb = { label: "Record work", go: goRecord };
    const moreCrumb: Crumb = { label: "More", go: goMore };

    const siblingTabs: ManageSection[] = [
      "customers",
      "suppliers",
      "figures",
      "register",
      "consignments",
      "climate",
      "mothers",
      "potSizes",
      "consumables",
    ];

    for (const section of siblingTabs) {
      const ownerTrail = buildManageCrumbs(section, {
        isOwner: true,
        recordWorkCrumb,
        openSection,
        openHubPage,
      });
      const ownerBack = phoneBackTarget(ownerTrail, moreCrumb);
      expect(ownerBack?.label, `owner phone back on ${section}`).toBe("More");

      const staffTrail = buildManageCrumbs(section, {
        isOwner: false,
        recordWorkCrumb,
        openSection,
        openHubPage,
      });
      const staffBack = phoneBackTarget(staffTrail, recordWorkCrumb);
      expect(staffBack?.label, `staff phone back on ${section}`).toBe(
        "Record work",
      );
    }

    // Child pages keep their real parent page.
    const treatmentsBack = phoneBackTarget(
      buildManageCrumbs("treatments", {
        isOwner: true,
        recordWorkCrumb,
        openSection,
        openHubPage,
      }),
      moreCrumb,
    );
    expect(treatmentsBack?.label).toBe("Plant health register");

    const costsBack = phoneBackTarget(
      buildManageCrumbs("costs", {
        isOwner: true,
        recordWorkCrumb,
        openSection,
        openHubPage,
      }),
      moreCrumb,
    );
    expect(costsBack?.label).toBe("Figures");

    const traceBack = phoneBackTarget(
      buildManageCrumbs("trace", {
        isOwner: true,
        recordWorkCrumb,
        openSection,
        openHubPage,
      }),
      moreCrumb,
    );
    expect(traceBack?.label).toBe("Production");

    const jobsBack = phoneBackTarget(
      buildManageCrumbs("jobs", {
        isOwner: true,
        recordWorkCrumb,
        openSection,
        openHubPage,
      }),
      moreCrumb,
    );
    expect(jobsBack?.label).toBe("Record work");
  });

  it("point 25: Purchases phone sort keeps the chosen option and reorders the list", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/purchases") {
        return Promise.resolve({
          data: [
            {
              id: "pur-1",
              supplierId: "s-1",
              supplierName: "Alder Seeds",
              purchasedOn: "2026-10-01",
              reference: "INV-1",
              netTotal: 50,
              vatTotal: 0,
              paidOn: "2026-10-02",
              voidedAt: null,
              hasSeed: false,
              lineCount: 1,
              receiptCount: 0,
              lineSummary: "Compost",
              lines: [{ id: "l-1", kind: "Sundries", description: "Compost" }],
            },
            {
              id: "pur-2",
              supplierId: "s-2",
              supplierName: "Zinnia Wholesale",
              purchasedOn: "2026-12-15",
              reference: "INV-2",
              netTotal: 20,
              vatTotal: 0,
              paidOn: null,
              voidedAt: null,
              hasSeed: true,
              lineCount: 1,
              receiptCount: 0,
              lineSummary: "Seeds",
              lines: [{ id: "l-2", kind: "Seed", description: "Seeds" }],
            },
            {
              id: "pur-3",
              supplierId: "s-3",
              supplierName: "Birch Pots",
              purchasedOn: "2026-11-10",
              reference: "INV-3",
              netTotal: 300,
              vatTotal: 0,
              paidOn: null,
              voidedAt: null,
              hasSeed: false,
              lineCount: 1,
              receiptCount: 0,
              lineSummary: "9cm pots",
              lines: [{ id: "l-3", kind: "Sundries", description: "9cm pots" }],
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

    const target = makeHost();
    mounted.push(
      mount(Purchases, {
        target,
        props: {
          onBack: vi.fn(),
          onStartBatch: vi.fn(),
          onOpenSupplier: vi.fn(),
          onOpenTray: vi.fn(),
          onOpenSeedStock: vi.fn(),
          onAsk: vi.fn(),
        },
      }),
    );
    await settle();

    // Point 16: sort lives inside Filters on phones.
    const filtersBtn = target.querySelector<HTMLButtonElement>(
      "button.list-filters-toggle",
    )!;
    filtersBtn.click();
    flushSync();

    const select = target.querySelector<HTMLSelectElement>(
      'select[aria-label="Sort supplier invoices"]',
    )!;
    expect(select).toBeTruthy();
    const firstCard = () =>
      target.querySelector(".purchase-card")?.textContent ?? "";

    expect(select.value).toBe("date:desc");
    expect(firstCard()).toContain("Zinnia Wholesale");

    select.value = "date:asc";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    expect(select.value).toBe("date:asc");
    expect(firstCard()).toContain("Alder Seeds");

    select.value = "total:desc";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    expect(select.value).toBe("total:desc");
    expect(firstCard()).toContain("Birch Pots");

    select.value = "supplier:desc";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    expect(select.value).toBe("supplier:desc");
    expect(firstCard()).toContain("Zinnia Wholesale");
  });

  it("point 26: Jobs, MotherPlants, Invoices and Money tables sort all rows before slicing to 25", async () => {
    // 1. Jobs: 30 jobs where the 4 alphabetically earliest ("Aa ...") sit at indices 26-29.
    const jobs = [
      ...Array.from({ length: 26 }, (_, i) => ({
        id: `j-${i}`,
        title: `Zz job ${String(i + 1).padStart(2, "0")}`,
        everyDays: 7,
        nextDue: "2027-01-10",
        due: false,
        ownerOnly: false,
        locationName: null,
        lastDoneOn: null,
        lastDoneBy: null,
      })),
      ...["Aa alpha", "Aa bravo", "Aa charlie", "Aa delta"].map((title, i) => ({
        id: `j-early-${i}`,
        title,
        everyDays: 7,
        nextDue: "2027-01-10",
        due: false,
        ownerOnly: false,
        locationName: null,
        lastDoneOn: null,
        lastDoneBy: null,
      })),
    ];
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/jobs") {
        return Promise.resolve({
          data: jobs,
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const jobsHost = makeHost();
    mounted.push(mount(Jobs, { target: jobsHost, props: { onBack: vi.fn() } }));
    await settle();

    const jobSortBtn = jobsHost.querySelector<HTMLButtonElement>(
      ".data-table thead th:first-child button",
    )!;
    jobSortBtn.click();
    flushSync();

    const jobRows = Array.from(
      jobsHost.querySelectorAll(".data-table tbody tr"),
    ).map((tr) => tr.querySelector("td")?.textContent?.trim() ?? "");
    expect(jobRows).toHaveLength(25);
    expect(jobRows.slice(0, 4)).toEqual([
      "Aa alpha",
      "Aa bravo",
      "Aa charlie",
      "Aa delta",
    ]);
    unmount(mounted.pop()!);
    jobsHost.remove();

    // 2. MotherPlants: 30 rows with "Aa mother" at index 29.
    const mothers = [
      ...Array.from({ length: 29 }, (_, i) => ({
        id: `m-${i}`,
        name: `Zz mother ${String(i + 1).padStart(2, "0")}`,
        plantId: "p-1",
        plantName: "Lavender",
        locationId: null,
        locationName: null,
        notes: null,
        cuttingsTaken: 0,
      })),
      {
        id: "m-early",
        name: "Aa mother",
        plantId: "p-1",
        plantName: "Lavender",
        locationId: null,
        locationName: null,
        notes: null,
        cuttingsTaken: 0,
      },
    ];
    apiGetMock.mockImplementation((path: string) =>
      Promise.resolve({
        data: path === "/api/mother-plants" ? mothers : [],
        response: new Response("[]", { status: 200 }),
      }),
    );
    const mothersHost = makeHost();
    mounted.push(
      mount(MotherPlants, {
        target: mothersHost,
        props: { onBack: vi.fn(), onTrace: vi.fn() },
      }),
    );
    await settle();
    mothersHost
      .querySelector<HTMLButtonElement>(
        ".data-table thead th:first-child button",
      )!
      .click();
    flushSync();
    expect(
      mothersHost.querySelector(".data-table tbody tr td")?.textContent?.trim(),
    ).toBe("Aa mother");
    unmount(mounted.pop()!);
    mothersHost.remove();

    // 3. Invoices: 30 rows with "Aa Customer" at index 29.
    const invoices = [
      ...Array.from({ length: 29 }, (_, i) => ({
        id: `inv-${i}`,
        number: 100 + i,
        kind: "Invoice",
        customerId: `c-${i}`,
        customerName: `Zz Customer ${i}`,
        issuedOn: "2026-12-01",
        total: 10,
        paid: false,
        credited: false,
        cancels: null,
      })),
      {
        id: "inv-early",
        number: 999,
        kind: "Invoice",
        customerId: "c-early",
        customerName: "Aa Customer",
        issuedOn: "2026-12-01",
        total: 10,
        paid: false,
        credited: false,
        cancels: null,
      },
    ];
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/invoices") {
        return Promise.resolve({
          data: invoices,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/nursery") {
        return Promise.resolve({
          data: { name: "Test Nursery", vatRegistered: false },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });
    const invHost = makeHost();
    mounted.push(
      mount(Invoices, {
        target: invHost,
        props: {
          onBack: vi.fn(),
          onCustomers: vi.fn(),
          onNurseryDetails: vi.fn(),
          onConsignment: vi.fn(),
        },
      }),
    );
    await settle();
    // Sort by Customer column ascending.
    const customerSortBtn = Array.from(
      invHost.querySelectorAll<HTMLButtonElement>(
        ".data-table thead th button",
      ),
    ).find((b) => b.textContent?.includes("Customer"))!;
    customerSortBtn.click();
    flushSync();
    expect(
      invHost.querySelector(".data-table tbody tr")?.textContent,
    ).toContain("Aa Customer");
    unmount(mounted.pop()!);
    invHost.remove();

    // 4. Money recent takings: 30 rows with earliest day at index 29.
    const takings = [
      ...Array.from({ length: 29 }, (_, i) => ({
        id: `t-${i}`,
        takenOn: `2026-12-${String(29 - i).padStart(2, "0")}`,
        amount: 50,
        notes: `Day ${i}`,
      })),
      {
        id: "t-early",
        takenOn: "2025-01-02",
        amount: 99,
        notes: "Earliest day",
      },
    ];
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/money/takings") {
        return Promise.resolve({
          data: takings,
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: {
          vatRegistered: false,
          rolling12MonthsIncome: 0,
          vatThresholdLevel: "None",
          unpaidPurchases: 0,
          unpaidInvoices: 0,
          months: [],
        },
        response: new Response("{}", { status: 200 }),
      });
    });
    const moneyHost = makeHost();
    mounted.push(
      mount(Money, {
        target: moneyHost,
        props: { onBack: vi.fn() },
      }),
    );
    await settle();
    moneyHost
      .querySelector<HTMLButtonElement>(
        ".recent-takings .data-table thead th:first-child button",
      )!
      .click();
    flushSync();
    expect(
      moneyHost.querySelector(".recent-takings .data-table tbody tr")
        ?.textContent,
    ).toContain("Earliest day");
  });

  it("point 27: MotherPlants scrolls Cuttings taken panel into view and focuses its heading", async () => {
    const mothers = Array.from({ length: 14 }, (_, i) => ({
      id: `m-${i + 1}`,
      name: `Zz mother ${i + 1}`,
      plantId: "p-1",
      plantName: "Lavender",
      locationId: null,
      locationName: null,
      notes: null,
      cuttingsTaken: 1,
    }));
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/mother-plants") {
        return Promise.resolve({
          data: mothers,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/mother-plants/{id}") {
        return Promise.resolve({
          data: {
            id: "m-14",
            name: "Zz mother 14",
            plantName: "Lavender",
            batches: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const scrollIntoViewSpy = vi
      .spyOn(Element.prototype, "scrollIntoView")
      .mockImplementation(() => {});

    const target = makeHost();
    mounted.push(
      mount(MotherPlants, {
        target,
        props: { onBack: vi.fn(), onTrace: vi.fn() },
      }),
    );
    await settle();

    const buttons = Array.from(target.querySelectorAll("button")).filter(
      (b) => b.textContent?.trim() === "Cuttings taken",
    );
    const lastBtn = buttons[buttons.length - 1]!;
    lastBtn.focus();
    lastBtn.click();
    await settle();

    const panel = target.querySelector<HTMLElement>(
      'section[aria-label="Cuttings taken"]',
    );
    expect(panel).toBeTruthy();
    expect(scrollIntoViewSpy).toHaveBeenCalled();
    expect(document.activeElement?.tagName).toBe("H2");
    expect(document.activeElement?.textContent).toContain(
      "Cuttings taken from Zz mother 14",
    );
  });

  it("point 28: Consignments search filters active, Past gaps and Plants that never went together", async () => {
    const mk = (
      id: string,
      number: number,
      sentTo: string,
      extra: Record<string, unknown> = {},
    ) => ({
      id,
      number,
      kind: "Trade",
      sentTo,
      sentOn: "2026-01-10",
      packages: 1,
      passportNeeded: false,
      packagesPassported: 0,
      overTenMiles: false,
      latePassportActionDate: null,
      notSentAt: null,
      ...extra,
    });

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/consignments") {
        return Promise.resolve({
          data: [
            mk("c-1", 1, "Alder Nursery"),
            mk("c-2", 2, "Cedar Past Gap", {
              latePassportActionDate: "2026-01-12",
            }),
            mk("c-3", 3, "Birch Never Sent", {
              notSentAt: "2026-01-11T10:00:00Z",
            }),
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const target = makeHost();
    mounted.push(mount(Consignments, { target, props: { onBack: vi.fn() } }));
    await settle();

    const search = target.querySelector<HTMLInputElement>(
      'input[aria-label="Search consignments"]',
    )!;

    // Searching for a not-sent consignment shows only it, hides Past gaps, and shows no empty-search message.
    search.value = "birch";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(target.textContent).toContain("Birch Never Sent");
    expect(target.textContent).not.toContain("Alder Nursery");
    expect(target.textContent).not.toContain("Cedar Past Gap");
    expect(target.querySelector("#past-gaps-heading")).toBeNull();
    expect(target.querySelector("#not-sent-heading")).toBeTruthy();
    expect(target.textContent).not.toContain(
      "No consignments match that search.",
    );

    // Searching for a past-gap consignment shows only Past gaps.
    search.value = "cedar";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(target.textContent).toContain("Cedar Past Gap");
    expect(target.querySelector("#past-gaps-heading")).toBeTruthy();
    expect(target.querySelector("#not-sent-heading")).toBeNull();
    expect(target.textContent).not.toContain(
      "No consignments match that search.",
    );

    // Searching for something absent from all three lists hides all headings and shows the empty message.
    search.value = "zzzz";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(target.querySelector("#past-gaps-heading")).toBeNull();
    expect(target.querySelector("#not-sent-heading")).toBeNull();
    expect(target.textContent).toContain("No consignments match that search.");
  });

  it("point 29: PlantCard renders before /api/production finishes and shows LoadError when /api/production fails", async () => {
    let resolveProduction!: (v: unknown) => void;
    const pendingProduction = new Promise((r) => {
      resolveProduction = r;
    });

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants/{id}/card") {
        return Promise.resolve({
          data: {
            id: "p-1",
            commonName: "Lavender",
            variety: "Hidcote",
            botanicalName: "Lavandula angustifolia",
            category: "Perennial",
            hasPhoto: false,
            usingSpeciesPhoto: false,
            speciesPhotoHidden: false,
            linkedToSpecies: true,
            notes: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/production") {
        return pendingProduction;
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const target = makeHost();
    mounted.push(
      mount(PlantCard, {
        target,
        props: { plantId: "p-1", onBack: vi.fn() },
      }),
    );
    await settle();

    // Plant card is already visible while /api/production is still pending.
    expect(target.querySelector("h1")?.textContent).toContain("Lavender");

    // Once /api/production resolves, Growing now fills in.
    resolveProduction({
      data: [
        {
          containerId: "c-1",
          batchId: "b-1",
          plantId: "p-1",
          labelCode: "C000001",
          stage: "Growing",
          quantity: 24,
          notCounted: false,
          rough: false,
          locationName: "Greenhouse 1",
        },
      ],
      response: new Response("[]", { status: 200 }),
    });
    await settle();
    expect(target.textContent).toMatch(/Growing now\s*\(1\s+tray\)/);

    unmount(mounted.pop()!);
    target.remove();

    // When /api/production fails (HTTP 500), PlantCard shows a LoadError instead of silently pretending nothing is growing.
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants/{id}/card") {
        return Promise.resolve({
          data: {
            id: "p-1",
            commonName: "Lavender",
            variety: "Hidcote",
            botanicalName: "Lavandula angustifolia",
            category: "Perennial",
            hasPhoto: false,
            usingSpeciesPhoto: false,
            speciesPhotoHidden: false,
            linkedToSpecies: true,
            notes: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/production") {
        return Promise.resolve({
          data: undefined,
          response: new Response("{}", { status: 500 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const failHost = makeHost();
    mounted.push(
      mount(PlantCard, {
        target: failHost,
        props: { plantId: "p-1", onBack: vi.fn() },
      }),
    );
    await settle();
    expect(failHost.textContent).toContain(
      "Trays currently growing this plant couldn't be loaded just now.",
    );
    expect(
      Array.from(failHost.querySelectorAll("button")).some((b) =>
        b.textContent?.includes("Try again"),
      ),
    ).toBe(true);
  });

  it("point 30: StartBatch omits From purchase banner for plant-page prefills and keeps it for real purchase lines", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "p-1",
              commonName: "Lavender",
              variety: "Hidcote",
              botanicalName: "Lavandula angustifolia",
              hasPhoto: false,
              archived: false,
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

    // Plant-page prefill (no purchaseLineId, empty supplierId): must NOT show "From purchase:".
    const plantHost = makeHost();
    mounted.push(
      mount(StartBatch, {
        target: plantHost,
        props: {
          prefill: {
            plantId: "p-1",
            supplierId: "",
            quantity: 0,
            description: "Lavender 'Hidcote'",
            source: "SeedLot",
          },
          onDone: vi.fn(),
          onCancel: vi.fn(),
        },
      }),
    );
    await settle();
    expect(plantHost.textContent).not.toContain("From supplier invoice:");
    unmount(mounted.pop()!);
    plantHost.remove();

    // Real purchase-line prefill: MUST keep "From supplier invoice:".
    const purchaseHost = makeHost();
    mounted.push(
      mount(StartBatch, {
        target: purchaseHost,
        props: {
          prefill: {
            supplierId: "sup-1",
            purchaseLineId: "line-1",
            quantity: 10,
            description: "Lavender plugs",
            source: "BoughtIn",
          },
          onDone: vi.fn(),
          onCancel: vi.fn(),
        },
      }),
    );
    await settle();
    expect(purchaseHost.textContent).toContain(
      "From supplier invoice: Lavender plugs",
    );
  });
});
