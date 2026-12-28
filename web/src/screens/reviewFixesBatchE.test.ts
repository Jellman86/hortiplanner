// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { materialSentence } from "../lib/costs";
import { findTrays } from "../lib/findTray";
import { lifecycleBadges } from "../lib/lifecycles";
import { newItems } from "../lib/newItems";
import { search } from "../lib/search";
import { correctionValue, describeStep, originRows } from "../lib/trace";
import { describeHistory } from "../lib/tray";
import { describeRecent, groupRecentActions } from "../lib/work";
import { needs } from "../lib/needs.svelte";
import * as purchaseDraft from "../lib/purchaseDraft";
import DayPicker from "./DayPicker.svelte";
import Invite from "./Invite.svelte";
import Manage from "./Manage.svelte";
import PrintButton from "./PrintButton.svelte";
import Production from "./Production.svelte";
import Setup from "./Setup.svelte";
import ClearRecords from "./settings/ClearRecords.svelte";
import Climate from "./manage/Climate.svelte";
import Figures from "./manage/Figures.svelte";
import Invoices from "./manage/Invoices.svelte";
import Lifecycles from "./manage/Lifecycles.svelte";
import Money from "./manage/Money.svelte";
import PotSizes from "./manage/PotSizes.svelte";
import Purchases from "./manage/Purchases.svelte";
import ContainerView from "./work/ContainerView.svelte";
import EditBatch from "./work/EditBatch.svelte";
import FindTray from "./work/FindTray.svelte";
import JobsDue from "./work/JobsDue.svelte";
import LinkBatchWizard from "./work/LinkBatchWizard.svelte";
import ManyTrays from "./work/ManyTrays.svelte";
import MoveMany from "./work/MoveMany.svelte";
import NeedsALook from "./work/NeedsALook.svelte";
import ResolveQueue from "./work/ResolveQueue.svelte";
import StartBatch from "./work/StartBatch.svelte";
import StartSomethingNew from "./work/StartSomethingNew.svelte";
import Transfer from "./work/Transfer.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();
const submitMock = vi.fn();
const undoMock = vi.fn();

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
  anyOn: () => true,
}));

vi.mock("../lib/work", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/work")>();
  return {
    ...actual,
    submit: (...args: unknown[]) => submitMock(...args),
    undo: (...args: unknown[]) => undoMock(...args),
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
  commonName: "Foxglove",
  variety: "Dalmatian Peach",
  botanicalName: "Digitalis purpurea",
  archived: false,
  hasPhoto: false,
  prices: [],
  vatBand: "Zero",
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
    name: "Bench 1",
    kind: "Bench",
    parentId: "site-1",
    archived: false,
    code: "P0002",
  },
];

const sampleContainer = {
  id: "cont-1",
  labelCode: "C000015",
  kind: "Tray",
  locationId: "bench-1",
  locationName: "Main Nursery / Bench 1",
  potSizeId: null,
  potSizeName: null,
  stage: "Germinated",
  stageSince: "2026-04-01T10:00:00Z",
  contents: [
    {
      batchId: "batch-1",
      traceabilityCode: "B000015",
      plantId: "plant-1",
      commonName: "Foxglove",
      variety: "Dalmatian Peach",
      botanicalName: "Digitalis purpurea",
      quantity: 78,
      notCounted: false,
      rough: false,
      sown: null,
      purpose: "ForSale",
    },
  ],
};

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  submitMock.mockReset();
  undoMock.mockReset();
  submitMock.mockResolvedValue({
    kind: "stored",
    eventId: "ev-1",
    labelCode: "C000016",
    batchId: "batch-1",
  });
  undoMock.mockResolvedValue({ kind: "stored", eventId: "undo-1" });
  apiGetMock.mockResolvedValue({
    data: [],
    response: new Response("[]", { status: 200 }),
  });
  apiPostMock.mockResolvedValue({
    data: undefined,
    response: new Response(null, { status: 204 }),
  });
  needs.alerts = [];
  needs.loaded = true;
  needs.failed = false;
  needs.offline = false;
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

describe("Batch E findings reproduction & verification", () => {
  it("SEC-12 & H9 & J-05: Setup explains what Hortiplanner is, hints where Setup code comes from, and links to the guide when none is set", () => {
    render(Setup, { onDone: vi.fn(), setupCodeConfigured: false });
    const text = host.textContent ?? "";
    expect(text).toContain("records for a small plant nursery");
    expect(text).not.toContain("Setup__Token");
    expect(text).toContain("No setup code has been chosen yet");
    expect(text).toContain("Open the setup guide");
  });

  it("J-05: Invite shows who invited you and which nursery", async () => {
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/invites/details") {
        return Promise.resolve({
          data: {
            inviteeName: "Alex",
            nurseryName: "Meadowbrook Nursery",
            inviterName: "Sam",
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: undefined,
        response: new Response(null, { status: 204 }),
      });
    });

    render(Invite, {
      invite: { userId: "u-1", token: "tok-1" },
      onDone: vi.fn(),
    });
    await settle();

    const text = host.textContent ?? "";
    expect(text).toContain("Sam");
    expect(text).toContain("Meadowbrook Nursery");
    expect(text).toContain("say what you've done to a tray");
  });

  it("J-02 & U13: Purchases lets you add a supplier inline, keeps draft on navigation, and clarifies total line cost and unit price on check", async () => {
    let createdSupplier = false;
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/vat-rates") {
        return Promise.resolve({
          data: { standard: 20, reduced: 5, changes: [] },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: createdSupplier
            ? [
                {
                  id: "sup-new",
                  name: "Larkspur Seeds",
                  archived: false,
                  hasLogo: false,
                  purchaseCount: 0,
                },
              ]
            : [],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(Purchases, {
      userId: "owner-1",
      startNew: true,
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();

    // Inline add supplier button on step 1
    expect(findButton(/Add a new supplier/)).toBeTruthy();

    apiPostMock.mockImplementationOnce((path: string) => {
      if (path === "/api/suppliers") {
        createdSupplier = true;
        return Promise.resolve({
          data: { id: "sup-new" },
          response: new Response(JSON.stringify({ id: "sup-new" }), {
            status: 201,
          }),
        });
      }
      return Promise.resolve({
        data: undefined,
        response: new Response(null, { status: 204 }),
      });
    });

    findButton(/Add a new supplier/)?.click();
    await settle();
    const modalName = host.querySelector<HTMLInputElement>(
      "dialog input[required]",
    );
    expect(modalName).toBeTruthy();
    setInput(modalName!, "Larkspur Seeds");
    findButton("Add Larkspur Seeds")?.click();
    await settle();

    // Advance to step 2 -> check U13 total cost label and live per-item hint
    findButton("Next")?.click();
    await settle();
    expect(host.textContent).toContain("Cost of all of these, before VAT (£)");
    const desc = host.querySelector<HTMLInputElement>(
      '[data-field="description"]',
    )!;
    const qty = host.querySelector<HTMLInputElement>(
      '[data-field="quantity"]',
    )!;
    const net = host.querySelector<HTMLInputElement>('[data-field="net"]')!;
    setInput(desc, "Heuchera 'Marmalade'");
    setInput(qty, "40");
    setInput(net, "48.00");
    expect(host.textContent).toContain("That's £1.20 each before VAT.");

    // Advance to step 3 -> check U13 unit price confirmation
    findButton("Next")?.click();
    await settle();
    expect(host.textContent?.replace(/\s+/g, " ")).toContain(
      "40 Heuchera 'Marmalade', £48.00 altogether, which is £1.20 each",
    );

    // Leave and come back -> unfinished draft is restored
    unmountLast();
    render(Purchases, {
      userId: "owner-1",
      startNew: true,
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();
    expect(host.textContent).toContain(
      "Your unfinished supplier invoice was brought back.",
    );
    expect(host.textContent).toContain("Heuchera 'Marmalade'");
  });

  it("U5: StartBatch suggests matching packets from the Seed store when picking a plant by name", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [samplePlant],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/seed-stock") {
        return Promise.resolve({
          data: [
            {
              id: "stock-1",
              description: "Foxglove Dalmatian Peach packet",
              plantId: "plant-1",
              plantName: "Foxglove 'Dalmatian Peach'",
              unit: "Packets",
              initialAmount: 2,
              remainingAmount: 2,
              remainingUncertain: false,
              status: "Held",
              supplierId: "sup-1",
              supplierName: "Hillside Seeds",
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
      userId: "u-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    findButton(/Foxglove/)?.click();
    await settle();

    expect(host.textContent).toContain("in the Seed store");
    expect(findButton(/Yes, use/)).toBeTruthy();
  });

  it("J-06: + New includes Seed packet and Pot size, and New batch offers Plants I'm already growing", async () => {
    const items = newItems({ isOwner: true, atBench: false }, () => true);
    expect(items.some((i) => i.id === "seed-packet")).toBe(true);
    expect(items.some((i) => i.id === "pot-size")).toBe(true);

    render(StartBatch, {
      userId: "u-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    expect(findButton(/Plants I'm already growing/)).toBeTruthy();
  });

  it("J-07: JobsDue CropHealthCheckDue button opens health-check directly instead of register", () => {
    const onGo = vi.fn();
    needs.alerts = [
      {
        kind: "CropHealthCheckDue",
        title: "Crop health check due",
        why: "It's time to check your crops.",
        where: "register",
        count: 1,
        level: "Soon",
      },
    ];
    render(JobsDue, { onGo, owner: true });

    findButton(/Check plant health/)?.click();
    expect(onGo).toHaveBeenCalledWith("health-check");
  });

  it("U8: Staff empty states do not falsely say the whole nursery is up to date", async () => {
    render(JobsDue, { onGo: vi.fn(), owner: false });
    await settle();
    expect(host.textContent).not.toContain("You’re up to date");
    expect(host.textContent).toContain("There are no jobs due today.");
    unmountLast();

    render(NeedsALook, { alerts: [], isOwner: false, onGo: vi.fn() });
    await settle();
    expect(host.textContent).toContain(
      "The owner gets the ones about plant health and paperwork.",
    );
    unmountLast();

    apiGetMock.mockResolvedValueOnce({
      data: { items: [] },
      response: new Response(JSON.stringify({ items: [] }), { status: 200 }),
    });
    render(ResolveQueue, { isOwner: false });
    await settle();
    expect(host.textContent).not.toContain("Everything is filled in.");
    expect(host.textContent).toContain(
      "There are no missing details for you to fill in just now.",
    );
  });

  it("U9 & UD-09: Treatment mode has focused heading, collapsed single-line footer until Next, and clear hint under grey button", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/production") {
        return Promise.resolve({
          data: [
            {
              containerId: "cont-1",
              labelCode: "C000015",
              batchId: "batch-1",
              plantId: "plant-1",
              commonName: "Foxglove",
              variety: null,
              hasPhoto: false,
              quantity: 20,
              notCounted: false,
              stage: "Germinated",
              stageSince: "2026-04-01T10:00:00Z",
              locationId: "bench-1",
              locationName: "Bench 1",
              potSizeName: "",
              supplierName: "",
              purpose: "ForSale",
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: sampleLocations,
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(Production, {
      startWith: "treat",
      onOpen: vi.fn(),
      onBack: vi.fn(),
      onLabels: vi.fn(),
      onNewBatch: vi.fn(),
    });
    await settle();

    expect(host.querySelector("h1")?.textContent?.trim()).toBe(
      "Record a treatment",
    );
    expect(findButton(/Start a new batch/)).toBeFalsy();
    unmountLast();

    render(ManyTrays, {
      startWith: "treat",
      trays: [{ id: "cont-1", labelCode: "C000015", sown: false }],
      onDone: vi.fn(),
      onLabels: vi.fn(),
      onClear: vi.fn(),
      onKeepOnly: vi.fn(),
    });
    await settle();

    // Starts collapsed with Next button, NOT expanded with treatment form inputs
    expect(findButton("Next")).toBeTruthy();
    expect(host.querySelector('input[placeholder*="neem"]')).toBeFalsy();
    findButton("Next")?.click();
    flushSync();
    expect(host.textContent?.replace(/\s+/g, " ")).toContain(
      "Fill in the product, the dose and what you treated, and then you can record it.",
    );
  });

  it("U15: Money shows plain owed wording and buttons to see who we owe and who owes us", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/money/summary") {
        return Promise.resolve({
          data: {
            vatRegistered: false,
            owedToSuppliers: 120,
            unpaidPurchases: 2,
            owedByCustomers: 85,
            unpaidInvoices: 1,
            months: [],
            spendingMix: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const onOpenUnpaidPurchases = vi.fn();
    const onOpenUnpaidInvoices = vi.fn();
    render(Money, {
      onBack: vi.fn(),
      onOpenUnpaidPurchases,
      onOpenUnpaidInvoices,
    });
    await settle();

    const oweBtn = findButton(/See who we owe/);
    const owesUsBtn = findButton(/See who owes us/);
    expect(oweBtn).toBeTruthy();
    expect(owesUsBtn).toBeTruthy();
    oweBtn?.click();
    owesUsBtn?.click();
    expect(onOpenUnpaidPurchases).toHaveBeenCalledTimes(1);
    expect(onOpenUnpaidInvoices).toHaveBeenCalledTimes(1);
  });

  it("U16: FindTray matches botanical names, typos, and short codes; MoveMany accepts short codes", async () => {
    const foundBotanical = findTrays([sampleContainer as never], "Digitalis");
    expect(foundBotanical).toHaveLength(1);
    const foundShort = findTrays([sampleContainer as never], "tray 15");
    expect(foundShort).toHaveLength(1);
    const foundTypo = findTrays([sampleContainer as never], "Foxglve");
    expect(foundTypo).toHaveLength(1);

    render(FindTray, { onOpen: vi.fn() });
    const searchInput = host.querySelector<HTMLInputElement>(
      "input[type='search']",
    );
    setInput(searchInput!, "zzzzunknown");
    expect(host.textContent).toContain("magnifying glass");
    unmountLast();

    apiGetMock.mockImplementation(
      (path: string, opts?: { params?: { path?: { label?: string } } }) => {
        if (path === "/api/locations") {
          return Promise.resolve({
            data: sampleLocations,
            response: new Response("[]", { status: 200 }),
          });
        }
        if (path === "/api/containers/by-label/{label}") {
          const label = opts?.params?.path?.label;
          if (label === "C000015") {
            return Promise.resolve({
              data: { ...sampleContainer, locationId: "other-bench" },
              response: new Response("{}", { status: 200 }),
            });
          }
          return Promise.resolve({
            data: undefined,
            response: new Response("Not found", { status: 404 }),
          });
        }
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      },
    );

    render(MoveMany, { destination: "bench-1", onFinished: vi.fn() });
    await settle();

    const scanInput = host.querySelector<HTMLInputElement>("form input");
    setInput(scanInput!, "15");
    findButton("Move it")?.click();
    await settle();

    expect(submitMock).toHaveBeenCalledTimes(1);
  });

  it("U17: Search matches everyday words to their target pages and avoids 'sidebar' on phones", () => {
    const ctx = { isOwner: true, canAsk: false, isPhone: true } as never;
    const empty = { containers: [], plants: [], places: [] };

    const sprayHits = search("spray", empty, ctx).flatMap((g) => g.results);
    expect(
      sprayHits.some(
        (r) => r.target.kind === "action" && r.target.action === "treat",
      ),
    ).toBe(true);
    expect(
      sprayHits.some(
        (r) => r.target.kind === "page" && r.target.page === "production",
      ),
    ).toBe(true);

    const owedHits = search("owed", empty, ctx).flatMap((g) => g.results);
    expect(
      owedHits.some(
        (r) => r.target.kind === "page" && r.target.page === "money",
      ),
    ).toBe(true);

    const inspectorHits = search("inspector", empty, ctx).flatMap(
      (g) => g.results,
    );
    expect(
      inspectorHits.some(
        (r) => r.target.kind === "page" && r.target.page === "register",
      ),
    ).toBe(true);

    const plantsResults = search("plants", empty, ctx);
    const pageHit = plantsResults
      .flatMap((g) => g.results)
      .find((r) => r.group === "pages");
    expect(pageHit?.detail.toLowerCase()).not.toContain("sidebar");
  });

  it("U18: More page does not show the untrue bottom paragraph", () => {
    render(Manage, {
      section: null,
      isOwner: true,
      onSection: vi.fn(),
      onTrace: vi.fn(),
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
      onOpenTray: vi.fn(),
      onCheckHealth: vi.fn(),
      onMoveTraysHere: vi.fn(),
      onSeeSeed: vi.fn(),
      onSeeInProduction: vi.fn(),
    });
    expect(host.textContent).not.toContain(
      "Trace a batch is at the top of Production",
    );
  });

  it("J-12: Bought-in badge says Needs received passport, single batch with seed remaining does not claim Other batches, renewal DayPicker hides Today/Yesterday", () => {
    const badges = lifecycleBadges(
      {
        kind: "batch",
        id: "b-1",
        title: "Foxglove",
        source: "BoughtIn",
        stage: "Growing",
        batchCount: 1,
        needsSeedPassport: true,
      } as never,
      null,
      true,
    );
    expect(badges.some((b) => b.label === "Needs received passport")).toBe(
      true,
    );

    const sentence = materialSentence({
      source: "SeedLot",
      material: {
        state: "Purchase",
        purchase: {
          supplier: "Hillside Seeds",
          purchasedOn: "2026-04-01",
          shared: true,
          equally: false,
          otherBatches: false,
          seedRemaining: true,
        },
      },
    } as never);
    expect(sentence).not.toContain("Other batches were started");
    expect(sentence).toContain("still left in Seed store");

    render(DayPicker, {
      value: "2027-05-01",
      label: "Authorisation renews on",
      min: "2026-01-01",
      max: "2030-01-01",
      quickChoices: "none",
    });
    expect(findButton("Today")).toBeFalsy();
    expect(findButton("Yesterday")).toBeFalsy();
  });

  it("U23: Prick out uses 'Finish with this tray size' and reports remaining plants in confirmation", async () => {
    const onDone = vi.fn();
    render(Transfer, {
      container: sampleContainer as never,
      type: "PrickedOut",
      isOwner: true,
      onDone,
      onCancel: vi.fn(),
    });
    await settle();

    expect(findButton(/Finish with this tray size/)).toBeTruthy();
    expect(findButton(/Save this tray size/)).toBeFalsy();

    // Change count from 78 to 67, pick a 40-cell tray layout, and submit -> confirmation includes the 11 still left in C000015
    findButton("Type a number instead")?.click();
    flushSync();
    const qtyInput = host.querySelector<HTMLInputElement>(
      'input[inputmode="numeric"]',
    )!;
    setInput(qtyInput, "67");
    findButton("40")?.click();
    flushSync();
    submitMock.mockResolvedValueOnce({
      kind: "stored",
      eventId: "ev-transfer",
      labelCode: "C000016",
    });
    findButton("Done")?.click();
    await settle();

    expect(onDone).toHaveBeenCalledTimes(1);
    const doneMessage = String(onDone.mock.calls[0][0]);
    expect(doneMessage).toContain("Pricked out 67 Foxglove");
    expect(doneMessage).toContain("11 are still in C000015.");
    expect(doneMessage).toContain("New label: C000016.");
  });

  it("U24: PrintButton aria-label is grammatical, StartSomethingNew shows visible hints, ContainerView heads with plant name, LinkBatchWizard skips 1-option step 1", async () => {
    render(PrintButton, { href: "/api/labels/x", label: "Print the passport" });
    const select = host.querySelector("select");
    expect(select?.getAttribute("aria-label")).toBe(
      "How many copies of the passport",
    );
    unmountLast();

    const items = newItems({ isOwner: true, atBench: false }, () => true);
    render(StartSomethingNew, { items, onPick: vi.fn() });
    expect(host.querySelector(".shortcuts .visually-hidden")).toBeFalsy();
    unmountLast();

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/containers/by-label/{label}") {
        return Promise.resolve({
          data: sampleContainer,
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: sampleLocations,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/containers/{id}/events") {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(ContainerView, {
      label: "C000015",
      onDone: vi.fn(),
      onCancel: vi.fn(),
      onNotFound: vi.fn(),
    });
    await settle();
    const heading = host.querySelector("h1")?.textContent?.trim() ?? "";
    expect(heading.startsWith("Foxglove")).toBe(true);
    expect(heading).toContain("C000015");
    unmountLast();

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/batches/{id}") {
        return Promise.resolve({
          data: { id: "batch-1", supplierId: null },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(LinkBatchWizard, {
      batchId: "batch-1",
      traceabilityCode: "B000015",
      plantId: "plant-1",
      plantLabel: "Foxglove",
      source: "BoughtIn",
      isOwner: true,
      onLinked: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    // BoughtIn only has PurchaseLine -> should skip step 1 ("Choose source") directly to picking the invoice line
    expect(host.querySelector("h2, h3")?.textContent).not.toContain(
      "Choose source",
    );
  });

  it("J-11 & U19: empty screens explain what goes there with an action button, and recent bulk actions collapse into one group", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/lifecycles") {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/figures") {
        return Promise.resolve({
          data: {
            plants: [],
            suppliers: [],
            losses: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/figures/money") {
        return Promise.resolve({
          data: {
            vatRegistered: false,
            counts: "WithVat",
            plants: [],
            missingCosts: 0,
            missingPotSizes: 0,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/climate") {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: "Meadow Nursery",
            address: "1 Lane",
            vatRegistered: false,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/settings/vat-rates") {
        return Promise.resolve({
          data: { vatRegistered: false, standard: 20, reduced: 5 },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    const onStartBatch = vi.fn();
    render(Lifecycles, {
      isOwner: true,
      onBack: vi.fn(),
      onOpenTray: vi.fn(),
      onStartBatch,
    });
    await settle();
    expect(findButton(/Start a batch/)).toBeTruthy();
    unmountLast();

    render(Figures, { onBack: vi.fn(), onCosts: vi.fn(), onStartBatch });
    await settle();
    expect(findButton(/Start a batch/)).toBeTruthy();
    unmountLast();

    render(Invoices, { onBack: vi.fn(), onOpenCustomers: vi.fn() });
    await settle();
    expect(host.textContent?.replace(/\s+/g, " ")).toContain(
      "Write one when you sell plants to a business that pays you later.",
    );
    expect(findButton(/New trade invoice/)).toBeTruthy();
    unmountLast();

    const onOpenSensors = vi.fn();
    render(Climate, {
      isOwner: true,
      onBack: vi.fn(),
      onOpenSensors,
    });
    await settle();
    const sensorBtn = findButton(/Set up sensors/);
    expect(sensorBtn).toBeTruthy();
    sensorBtn?.click();
    expect(onOpenSensors).toHaveBeenCalledTimes(1);
    unmountLast();

    render(PotSizes, { onBack: vi.fn() });
    await settle();
    expect(host.textContent?.replace(/\s+/g, " ")).toContain(
      "Add the pots you use, such as 9cm or 2L.",
    );
    expect(findButton(/Add a pot size/)).toBeTruthy();
    unmountLast();

    const groups = groupRecentActions([
      {
        id: "e1",
        type: "Treated",
        occurredAt: "2026-04-10T10:00:05Z",
        labelCode: "C000001",
        recordedBy: "Alice",
        details: {
          product: "SB Plant Invigorator",
          dose: "2ml/L",
          area: "Bench 1",
        },
      } as never,
      {
        id: "e2",
        type: "Treated",
        occurredAt: "2026-04-10T10:00:01Z",
        labelCode: "C000002",
        recordedBy: "Alice",
        details: {
          product: "SB Plant Invigorator",
          dose: "2ml/L",
          area: "Bench 1",
        },
      } as never,
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].kind).toBe("group");
    if (groups[0].kind === "group") {
      expect(groups[0].actions).toHaveLength(2);
      expect(groups[0].summary).toContain(
        "Treated 2 trays with SB Plant Invigorator",
      );
    }
  });

  it("Review fix 2: Plants I'm already growing asks roughly when they started with no date chosen, offers I don't know, and formats unknown start dates honestly", async () => {
    const ok = () => new Response("[]", { status: 200 });
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          response: ok(),
          data: [
            {
              id: "p1",
              commonName: "Rosemary",
              variety: null,
              botanicalName: "Salvia rosmarinus",
              archived: false,
              hasPhoto: false,
              prices: [],
              vatBand: "Standard",
            },
          ],
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          response: ok(),
          data: [{ id: "s1", name: "Hillside Plants", archived: false }],
        });
      }
      if (path === "/api/pot-sizes") {
        return Promise.resolve({
          response: ok(),
          data: [{ id: "ps1", name: "9cm", archived: false }],
        });
      }
      return Promise.resolve({ response: ok(), data: [] });
    });
    submitMock.mockResolvedValue({
      kind: "stored",
      eventId: "e-existing",
      labelCode: "C000010",
      batchId: "b-existing",
      containerId: "c-existing",
    });

    render(StartBatch, {
      userId: "u-1",
      onDone: vi.fn(),
      onCancel: vi.fn(),
      isOwner: true,
      initialOrigin: "already-growing",
    });
    await settle();

    // Pick Rosemary on Step 1 -> Step 2
    findButton(/Rosemary/)!.click();
    await settle();
    // Step 2 -> Step 3
    findButton("Next")!.click();
    await settle();

    // Step 3: Cuttings asks roughly when, with no date pre-chosen and no Today button
    expect(host.textContent).toContain("Roughly when were the cuttings taken?");
    expect(findButton("Today")).toBeUndefined();
    expect(findButton("I don't know")).toBeTruthy();
    expect(findButton("Next")?.disabled).toBe(true);

    // Switching source updates the rough wording for Seed and Bought in
    findButton("Seed")!.click();
    await settle();
    expect(host.textContent).toContain("Roughly when were they sown?");
    findButton("Bought in")!.click();
    await settle();
    expect(host.textContent).toContain("Roughly when did they arrive?");
    findButton("Cuttings")!.click();
    await settle();

    // Choosing "I don't know" unlocks Next
    findButton("I don't know")!.click();
    await settle();
    expect(findButton("I don't know")?.getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(findButton("Next")?.disabled).toBe(false);

    // Step 3 -> Step 4 (Skip photos) -> Step 5 (Next) -> Step 6 (Check)
    findButton("Next")!.click();
    await settle();
    findButton(/Skip photos|Next/)!.click();
    await settle();
    findButton("Next")!.click();
    await settle();

    expect(host.textContent).toContain("Not known (put in today)");
    findButton("Start batch")!.click();
    await settle();

    expect(submitMock).toHaveBeenCalled();
    const sent = submitMock.mock.calls[0][0] as {
      body: Record<string, unknown>;
    };
    expect(sent.body.startingStage).toBe("PottedOn");
    expect(sent.body.startDateUnknown).toBe(true);

    // History, recent and trace formatting never claim cuttings were taken on the entry date
    expect(
      describeHistory({
        eventId: "e1",
        type: "CuttingsTaken",
        occurredAt: "2026-12-27T09:00:00Z",
        quantity: 12,
        details: { startingStage: "Ready", startDateUnknown: true },
        undone: false,
      } as never),
    ).toContain("start date not known");
    expect(
      describeRecent({
        id: "e1",
        type: "CuttingsTaken",
        occurredAt: "2026-12-27T09:00:00Z",
        details: { startingStage: "Ready", startDateUnknown: true },
        lines: [{ commonName: "Rosemary", variety: null, quantityChange: 12 }],
      } as never),
    ).toContain("start date not known");
    expect(
      describeStep({
        eventId: "e1",
        type: "CuttingsTaken",
        occurredAt: "2026-12-27T09:00:00Z",
        labelCode: "C000010",
        quantity: 12,
        details: { startingStage: "Ready", startDateUnknown: true },
        corrected: false,
      } as never),
    ).toContain("start date not known");
    const rows = originRows({
      source: "Cuttings",
      startedAt: null,
      originCountry: "GB",
    } as never);
    expect(rows.find((row) => row.label === "Started")?.value).toBe(
      "Not known",
    );
  });

  it("Lets the owner add the date and correct the number later when the start date wasn't known", async () => {
    const batch = {
      id: "b-1",
      traceabilityCode: "B000001",
      plantId: "p-1",
      source: "Cuttings",
      purpose: "ForSale",
      quantity: 20,
      sownAs: null,
      startCanChange: true,
      startedAt: null,
      startDateUnknown: true,
      originCountry: "GB",
      motherPlantId: null,
    };
    let current: Record<string, unknown> = batch;
    apiGetMock.mockImplementation((path: string) =>
      Promise.resolve({
        data:
          path === "/api/batches/{id}"
            ? current
            : path === "/api/plants"
              ? [{ id: "p-1", commonName: "Rosemary", variety: null }]
              : [],
        response: new Response("{}", { status: 200 }),
      }),
    );
    apiPutMock.mockResolvedValue({
      data: {},
      response: new Response("{}", { status: 200 }),
    });

    const instance = render(EditBatch, {
      batchId: "b-1",
      initialStep: 2,
      onSaved: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    expect(host.textContent).toContain("Roughly when were the cuttings taken?");
    expect(host.textContent).toContain("How many to start with");
    expect(findButton("I don't know")?.getAttribute("aria-pressed")).toBe(
      "true",
    );

    findButton("Choose a date")!.click();
    await settle();
    const day = [
      ...host.querySelectorAll<HTMLButtonElement>(".calendar-grid button"),
    ].find((button) => !button.disabled)!;
    day.click();
    await settle();
    findButton("Next")!.click();
    await settle();
    findButton("Check the changes")!.click();
    await settle();
    expect(host.textContent).toContain("Not known");
    findButton(/Save/)!.click();
    await settle();
    const sent = apiPutMock.mock.calls[0][1] as {
      body: Record<string, unknown>;
    };
    expect(sent.body.startedAt).toBeTruthy();
    expect(sent.body.quantity).toBeNull();
    unmount(instance);
    mounted.pop();
    host.innerHTML = "";

    // Once other work is recorded the number stays, but the date can still be added.
    current = { ...batch, startCanChange: false };
    render(EditBatch, {
      batchId: "b-1",
      initialStep: 2,
      onSaved: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    expect(host.textContent).toContain("Roughly when were the cuttings taken?");
    expect(host.textContent).not.toContain("How many to start with");
    expect(host.textContent).toContain("Use Count to correct the number.");

    expect(
      correctionValue(
        { field: "Started", before: null, after: null } as never,
        "before",
      ),
    ).toBe("not known");
  });

  it("Review fix 3: undoBulk drops succeeded and already-undone trays, keeps error after reload and says how many are left", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/production") {
        return Promise.resolve({
          data: [
            {
              containerId: "c1",
              labelCode: "C000001",
              batchId: "b1",
              traceabilityCode: "B000001",
              plantId: "p1",
              commonName: "Lavender",
              variety: "Hidcote",
              botanicalName: "Lavandula angustifolia",
              quantity: 20,
              stage: "Germinated",
              stageSince: "2026-04-01T10:00:00Z",
              locationName: "Bench 1",
              potSizeName: null,
              supplierName: null,
              hasPhoto: false,
              locationId: "loc-1",
              notCounted: false,
              purpose: "ForSale",
              containerKind: "Tray",
            },
            {
              containerId: "c2",
              labelCode: "C000002",
              batchId: "b2",
              traceabilityCode: "B000002",
              plantId: "p1",
              commonName: "Lavender",
              variety: "Hidcote",
              botanicalName: "Lavandula angustifolia",
              quantity: 20,
              stage: "Germinated",
              stageSince: "2026-04-01T10:00:00Z",
              locationName: "Bench 1",
              potSizeName: null,
              supplierName: null,
              hasPhoto: false,
              locationId: "loc-1",
              notCounted: false,
              purpose: "ForSale",
              containerKind: "Tray",
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/treatments/choices") {
        return Promise.resolve({
          data: { products: ["Neem"], doses: ["2ml/L"], areas: ["Bench 1"] },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    let seq = 0;
    submitMock.mockImplementation(() => {
      seq += 1;
      return Promise.resolve({ kind: "stored", eventId: `ev-${seq}` });
    });

    render(Production, {
      onBack: vi.fn(),
      onOpen: vi.fn(),
      onNewBatch: vi.fn(),
      startWith: "treat",
    });
    await settle();

    // Select both trays, advance to treatment form, record treatment on both
    findButton(/Choose all 2 shown/)!.click();
    await settle();
    findButton(/^Next$/)!.click();
    await settle();
    const fill = (label: string, val: string) => {
      const el = [...host.querySelectorAll("label")]
        .find((row) => row.textContent?.trim() === label)!
        .querySelector("input")!;
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    fill("Product", "Neem");
    fill("Dose", "2ml/L");
    fill("Area treated", "Bench 1");
    await settle();
    findButton(/Record treatment/)!.click();
    await settle();

    expect(findButton(/Undo on all 2 trays/)).toBeTruthy();

    // First undo attempt: first tray succeeds, second fails with PlantHealthHold
    const undoCalls: string[] = [];
    submitMock.mockImplementation((req: { url: string }) => {
      undoCalls.push(req.url);
      if (undoCalls.length === 1) {
        return Promise.resolve({ kind: "stored", eventId: "u1" });
      }
      if (undoCalls.length === 2) {
        return Promise.resolve({ kind: "refused", problem: "PlantHealthHold" });
      }
      return Promise.resolve({ kind: "refused", problem: "AlreadyCorrected" });
    });
    findButton(/Undo on all 2 trays/)!.click();
    await settle();

    // Error must survive reload and say 1 tray is left; Undo button now says Undo (not all 2)
    const alert = host.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("plant health hold");
    expect(alert?.textContent).toContain("1 tray");
    expect(findButton(/Undo on all 2 trays/)).toBeUndefined();
    expect(findButton(/^Undo$/)).toBeTruthy();
    // The number left is said once, beside why it's left.
    expect(
      host.textContent!.split("1 tray is still left to undo"),
    ).toHaveLength(2);

    // Retrying only submits the 1 remaining tray; AlreadyCorrected counts as done and clears the Undo button
    findButton(/^Undo$/)!.click();
    await settle();

    expect(undoCalls).toHaveLength(3);
    expect(findButton(/^Undo$/)).toBeUndefined();
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });

  it("Review fix 5: purchase draft and attached file stay separate per owner on one tab and clear on sign-out and Clear records", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [{ id: "sup-1", name: "Hillside Seeds", archived: false }],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/vat-rates") {
        return Promise.resolve({
          data: {
            standard: 20,
            reduced: 5,
            ratesKnown: true,
            changes: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    // Owner A starts an unfinished invoice and attaches a PDF on this tab
    render(Purchases, {
      userId: "owner-a",
      startNew: true,
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();
    const refInputA =
      host.querySelector<HTMLInputElement>('input[placeholder*="INV"]') ??
      host.querySelectorAll<HTMLInputElement>(
        "input[type='text'], input:not([type])",
      )[0];
    refInputA.value = "OWNER-A-REF";
    refInputA.dispatchEvent(new Event("input", { bubbles: true }));
    const fileA = new File(["pdf-a"], "owner-a.pdf", {
      type: "application/pdf",
    });
    (
      purchaseDraft.keepPendingInvoiceFile as unknown as (
        u: string,
        f: File | null,
      ) => void
    )("owner-a", fileA);
    await settle();
    unmountLast();

    // Owner B opens New purchase on the same tab: must NOT see Owner A's draft or attached file
    render(Purchases, {
      userId: "owner-b",
      startNew: true,
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();
    expect(host.textContent).not.toContain("unfinished purchase");
    expect(host.innerHTML).not.toContain("OWNER-A-REF");
    expect(
      (
        purchaseDraft.getKeptPendingInvoiceFile as unknown as (
          u: string,
        ) => File | null
      )("owner-b"),
    ).toBeNull();
    expect(
      (
        purchaseDraft.getKeptPendingInvoiceFile as unknown as (
          u: string,
        ) => File | null
      )("owner-a")?.name,
    ).toBe("owner-a.pdf");

    // Owner B enters their own draft + file
    const refInputB =
      host.querySelector<HTMLInputElement>('input[placeholder*="INV"]') ??
      host.querySelectorAll<HTMLInputElement>(
        "input[type='text'], input:not([type])",
      )[0];
    refInputB.value = "OWNER-B-REF";
    refInputB.dispatchEvent(new Event("input", { bubbles: true }));
    const fileB = new File(["pdf-b"], "owner-b.pdf", {
      type: "application/pdf",
    });
    (
      purchaseDraft.keepPendingInvoiceFile as unknown as (
        u: string,
        f: File | null,
      ) => void
    )("owner-b", fileB);
    await settle();
    unmountLast();

    const readFor = purchaseDraft.readPurchaseDraft as unknown as (
      u: string,
    ) => { reference: string } | null;
    expect(readFor("owner-a")?.reference).toBe("OWNER-A-REF");
    expect(readFor("owner-b")?.reference).toBe("OWNER-B-REF");

    // Also verify clearOtherPurchaseDrafts keeps owner-b and clears owner-a
    purchaseDraft.clearOtherPurchaseDrafts("owner-b");
    expect(purchaseDraft.readPurchaseDraft("owner-a")).toBeNull();
    expect(purchaseDraft.getKeptPendingInvoiceFile("owner-a")).toBeNull();
    expect(purchaseDraft.readPurchaseDraft("owner-b")?.reference).toBe(
      "OWNER-B-REF",
    );
    expect(purchaseDraft.getKeptPendingInvoiceFile("owner-b")?.name).toBe(
      "owner-b.pdf",
    );

    // Put Owner A file back and test Clear records clears everything
    purchaseDraft.keepPendingInvoiceFile("owner-a", fileA);
    apiPostMock.mockResolvedValueOnce({
      response: new Response(null, { status: 204 }),
    });
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    render(ClearRecords, {});
    await settle();
    const clearInput = host.querySelector<HTMLInputElement>("input")!;
    clearInput.value = "clear everything";
    clearInput.dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
    findButton(/Clear all records/)!.click();
    await settle();
    confirmSpy.mockRestore();

    expect(purchaseDraft.readPurchaseDraft("owner-a")).toBeNull();
    expect(purchaseDraft.readPurchaseDraft("owner-b")).toBeNull();
    expect(purchaseDraft.getKeptPendingInvoiceFile("owner-a")).toBeNull();
    expect(purchaseDraft.getKeptPendingInvoiceFile("owner-b")).toBeNull();
  });

  it("Review fix 6: editing and saving an existing purchase leaves an unrelated unfinished new-purchase draft and file intact", async () => {
    const existingPurchase = {
      id: "pur-1",
      supplierId: "sup-1",
      supplierName: "Hillside Seeds",
      purchasedOn: "2026-04-01",
      reference: "OLD-1",
      notes: null,
      paid: false,
      paidOn: null,
      voided: false,
      voidReason: null,
      netTotal: 10,
      vatTotal: 2,
      total: 12,
      receiptIds: [],
      receipts: [],
      lines: [
        {
          id: "line-1",
          description: "Old Compost",
          quantity: 1,
          netCost: 10,
          vat: 2,
          kind: "Sundries",
          notForNursery: false,
          batchCount: 0,
        },
      ],
    };

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/purchases") {
        return Promise.resolve({
          data: [existingPurchase],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/purchases/{id}") {
        return Promise.resolve({
          data: existingPurchase,
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [{ id: "sup-1", name: "Hillside Seeds", archived: false }],
          response: new Response("[]", { status: 200 }),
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

    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/purchases/{id}/correct") {
        return Promise.resolve({
          data: { id: "pur-2" },
          response: new Response(JSON.stringify({ id: "pur-2" }), {
            status: 201,
          }),
        });
      }
      return Promise.resolve({
        data: {},
        response: new Response("{}", { status: 200 }),
      });
    });

    // Seed an unrelated unfinished new-purchase draft + pending file for owner-1
    purchaseDraft.writePurchaseDraft("owner-1", {
      version: 2,
      userId: "owner-1",
      purchaseStep: 2,
      supplierId: "sup-1",
      purchasedOn: "2026-04-10",
      reference: "UNFINISHED-NEW",
      unmatchedSupplierName: "",
      filledFromInvoice: false,
      readOutcome: null,
      invoiceTotals: null,
      lines: [
        {
          key: "k1",
          replacesLineId: null,
          batchCount: 0,
          description: "Unrelated draft item",
          quantity: "2",
          net: "15.00",
          vatRate: 20,
          vat: "3.00",
          vatTyped: false,
          kind: "Seed",
          unsureReason: null,
        },
      ],
    });
    const unrelatedFile = new File(["pdf"], "new-draft.pdf", {
      type: "application/pdf",
    });
    purchaseDraft.keepPendingInvoiceFile("owner-1", unrelatedFile);

    render(Purchases, {
      userId: "owner-1",
      purchaseId: "pur-1",
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();

    // Open edit on the old purchase, advance to step 3 and save changes
    findButton(/Change|Edit/)!.click();
    await settle();
    findButton("Next")!.click();
    await settle();
    findButton("Next")!.click();
    await settle();
    findButton("Save changes")!.click();
    await settle();

    // The unrelated unfinished new-purchase draft and file must still be intact
    const kept = purchaseDraft.readPurchaseDraft("owner-1");
    expect(kept?.reference).toBe("UNFINISHED-NEW");
    expect(kept?.lines[0]?.description).toBe("Unrelated draft item");
    expect(purchaseDraft.getKeptPendingInvoiceFile("owner-1")?.name).toBe(
      "new-draft.pdf",
    );
  });

  it("Review fix 9: Money says plainly when nothing is owed and omits buttons that would open empty lists", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/money/summary") {
        return Promise.resolve({
          data: {
            vatRegistered: false,
            owedToSuppliers: 0,
            unpaidPurchases: 0,
            owedByCustomers: 0,
            unpaidInvoices: 0,
            months: [],
            spendingMix: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(Money, {
      onBack: vi.fn(),
      onOpenUnpaidPurchases: vi.fn(),
      onOpenUnpaidInvoices: vi.fn(),
    });
    await settle();

    const text = host.textContent?.replace(/\s+/g, " ") ?? "";
    expect(text).toContain("You don't owe suppliers anything.");
    expect(text).toContain("Customers don't owe you anything.");
    expect(text).not.toContain("on no unpaid");
    expect(findButton(/See who we owe/)).toBeUndefined();
    expect(findButton(/See who owes us/)).toBeUndefined();
  });

  it("Review fix 10: StartBatch and Transfer let the owner add a pot size inline, hide 'No pot size is chosen' when none exist, and keep staff wording", async () => {
    let addedPot = false;
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "p1",
              commonName: "Rosemary",
              variety: null,
              botanicalName: "Salvia rosmarinus",
              archived: false,
              hasPhoto: false,
              prices: [],
              vatBand: "Standard",
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/pot-sizes") {
        return Promise.resolve({
          data: addedPot
            ? [{ id: "pot-9cm", name: "9cm", archived: false }]
            : [],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/pot-sizes") {
        addedPot = true;
        return Promise.resolve({
          data: { id: "pot-9cm" },
          response: new Response(JSON.stringify({ id: "pot-9cm" }), {
            status: 201,
          }),
        });
      }
      return Promise.resolve({
        data: {},
        response: new Response("{}", { status: 200 }),
      });
    });

    // 1. StartBatch as owner with no pot sizes
    render(StartBatch, {
      userId: "u-1",
      isOwner: true,
      initialOrigin: "already-growing",
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    findButton(/Rosemary/)!.click();
    await settle();

    expect(host.textContent).not.toContain("No pot size is chosen");
    expect(host.textContent).not.toContain("Seed store, Pot sizes");
    findButton(/Add a pot size now/)!.click();
    await settle();
    const batchPotInput = host.querySelector<HTMLInputElement>(
      'input[placeholder*="9cm"]',
    )!;
    batchPotInput.value = "9cm";
    batchPotInput.dispatchEvent(new Event("input", { bubbles: true }));
    findButton(/^Add pot size$/)!.click();
    await settle();

    const batchSelects = Array.from(
      host.querySelectorAll<HTMLSelectElement>("select"),
    );
    expect(batchSelects.some((s) => s.value === "pot-9cm")).toBe(true);
    unmountLast();

    // 2. StartBatch as staff with no pot sizes
    addedPot = false;
    render(StartBatch, {
      userId: "u-2",
      isOwner: false,
      initialOrigin: "already-growing",
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    findButton(/Rosemary/)!.click();
    await settle();
    expect(host.textContent?.replace(/\s+/g, " ")).toContain(
      "Ask the owner to add the pot sizes.",
    );
    expect(host.textContent).not.toContain("No pot size is chosen");
    expect(findButton(/Add a pot size now/)).toBeUndefined();
    unmountLast();

    // 3. Transfer (Prick out -> Group of pots) as owner with no pot sizes
    addedPot = false;
    render(Transfer, {
      container: sampleContainer as never,
      type: "PrickedOut",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    const kindSelect = host.querySelector<HTMLSelectElement>("select")!;
    kindSelect.value = "PotGroup";
    kindSelect.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();

    expect(host.textContent).not.toContain("No pot size is chosen");
    expect(host.textContent).not.toContain("Seed store, Pot sizes");
    findButton(/Add a pot size now/)!.click();
    await settle();
    const transferPotInput = host.querySelector<HTMLInputElement>(
      'input[placeholder*="9cm"]',
    )!;
    transferPotInput.value = "9cm";
    transferPotInput.dispatchEvent(new Event("input", { bubbles: true }));
    findButton(/^Add pot size$/)!.click();
    await settle();

    const transferSelects = Array.from(
      host.querySelectorAll<HTMLSelectElement>("select"),
    );
    expect(transferSelects.some((s) => s.value === "pot-9cm")).toBe(true);
    unmountLast();

    // 4. Transfer as staff with no pot sizes
    addedPot = false;
    render(Transfer, {
      container: sampleContainer as never,
      type: "PottedOn",
      isOwner: false,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    expect(host.textContent?.replace(/\s+/g, " ")).toContain(
      "Ask the owner to add the pot sizes.",
    );
    expect(host.textContent).not.toContain("No pot size is chosen");
    expect(findButton(/Add a pot size now/)).toBeUndefined();
  });
});
