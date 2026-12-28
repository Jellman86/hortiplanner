// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { containerKindLabel } from "../lib/batchPurpose";
import { helpCopy } from "../lib/helpCopy";
import { standing } from "../lib/invoices";
import {
  lifecycleBadges,
  milestoneStops,
  provenanceGapMessage,
  type LifecycleSummary,
} from "../lib/lifecycles";
import { newItems } from "../lib/newItems";
import { printMethodLabels } from "../lib/printing";
import { purchaseItemSummary } from "../lib/purchases";
import { receivedStatus } from "../lib/register";
import { resolveCategoryMeta } from "../lib/resolve";
import { hubs } from "../lib/sections";
import { settingsGroups } from "../lib/settings";
import { passportStatusLabels } from "../lib/trace";
import { actionLabels } from "../lib/tray";

const { apiGetMock, apiPostMock, apiPutMock, apiDeleteMock } = vi.hoisted(
  () => ({
    apiGetMock: vi.fn(),
    apiPostMock: vi.fn(),
    apiPutMock: vi.fn(),
    apiDeleteMock: vi.fn(),
  }),
);

vi.mock("../api/client", () => ({
  api: {
    GET: apiGetMock,
    POST: apiPostMock,
    PUT: apiPutMock,
    PATCH: vi.fn(),
    DELETE: apiDeleteMock,
  },
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../lib/features.svelte", () => ({
  isOn: () => true,
  anyOn: () => true,
}));

import Consignments from "./manage/Consignments.svelte";
import Figures from "./manage/Figures.svelte";
import Invoices from "./manage/Invoices.svelte";
import Lifecycles from "./manage/Lifecycles.svelte";
import Money from "./manage/Money.svelte";
import MoneyFigures from "./manage/MoneyFigures.svelte";
import NewLifecycleWizard from "./manage/NewLifecycleWizard.svelte";
import Purchases from "./manage/Purchases.svelte";
import Register from "./manage/Register.svelte";
import SeedStock from "./manage/SeedStock.svelte";
import SeedStockDetail from "./manage/SeedStockDetail.svelte";
import Suppliers from "./manage/Suppliers.svelte";
import WhereWeStand from "./manage/WhereWeStand.svelte";
import LabelRolls from "./settings/LabelRolls.svelte";
import Stations from "./settings/Stations.svelte";
import BenchHealthList from "./work/BenchHealthList.svelte";
import MoveMany from "./work/MoveMany.svelte";
import PlantCard from "./work/PlantCard.svelte";
import ResolveQueue from "./work/ResolveQueue.svelte";
import StartBatch from "./work/StartBatch.svelte";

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

async function settle() {
  for (let i = 0; i < 6; i++) {
    await new Promise((r) => setTimeout(r, 0));
    flushSync();
  }
}

function findButton(pattern: RegExp | string): HTMLButtonElement | undefined {
  return [...host.querySelectorAll("button")].find((btn) =>
    typeof pattern === "string"
      ? btn.textContent?.trim() === pattern
      : pattern.test(btn.textContent?.trim() ?? ""),
  );
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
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

describe("Batch F plain wording and help", () => {
  it("U10/U21/U22/H2/H6/H8: uses one plain name per concept across shared helpers", () => {
    const ownerNew = newItems({ isOwner: true, atBench: false }, () => true);
    expect(ownerNew.find((i) => i.id === "sale")?.label).toBe("Trade invoice");
    expect(ownerNew.find((i) => i.id === "move-trays")?.label).toBe(
      "Move trays",
    );

    const sellingHub = hubs.find((h) => h.hub === "selling");
    expect(sellingHub?.items.find((i) => i.page === "invoices")?.label).toBe(
      "Trade invoices",
    );
    const buyingHub = hubs.find((h) => h.hub === "buying");
    expect(buyingHub?.items.find((i) => i.page === "purchases")?.label).toBe(
      "Supplier invoices",
    );

    const peopleSettings = settingsGroups(true).find(
      (g) => g.heading === "People",
    );
    expect(
      peopleSettings?.items.find((i) => i.page === "stations")?.label,
    ).toBe("Shared devices");

    expect(receivedStatus("Held")).toBe("Kept on file");
    expect(passportStatusLabels.Held).toBe("Kept on file");
    expect(containerKindLabel("BenchLot")).toBe("Loose group on a bench");
    expect(actionLabels.plantHealth).toBe("Plant health check");
    expect(purchaseItemSummary([{ kind: "Plants" }])).toBe("1 item · plants");
    expect(
      standing(
        {
          id: "inv-1",
          number: 1,
          kind: "Invoice",
          customerName: "Hilltop",
          issuedOn: "2026-10-01",
          dueOn: "2026-10-31",
          paidOn: null,
          total: 10,
          credited: false,
          creditsInvoiceId: null,
        },
        "2026-10-15",
      ),
    ).toBe("Not paid");

    const sample = {
      kind: "seed-stock",
      id: "1",
      title: "Lavender",
      variety: "Hidcote",
      botanicalName: "Lavandula angustifolia",
      plantId: "p1",
      hasPhoto: false,
      stage: "Germinated",
      source: "SeedLot",
      supplierId: "s1",
      supplierName: "Hillside Seeds",
      purchaseId: "pu1",
      purchaseReference: "INV-1",
      purchasedOn: "2026-10-01",
      sourceReference: "LOT-1",
      originCountry: "GB",
      sowBy: null,
      hasPurchaseLink: true,
      hasProvenanceGap: false,
      provenanceGapReason: null,
      passportReady: true,
      provenanceComplete: true,
      isFinished: false,
      seedInitialAmount: 2,
      seedRemainingAmount: 1,
      seedUnit: "Packets",
      seedsPerPacket: 100,
      batchCount: 1,
      containerCount: 1,
      growingNow: 35,
      germinatedTotal: 35,
      lostTotal: 0,
      soldTotal: 0,
      notCounted: false,
      totalCost: 4,
      unitCost: 0.11,
      traceabilityCodes: ["B000001"],
      containerLabels: ["C000001"],
      startedAt: "2026-10-01T00:00:00Z",
      latestActivityAt: "2026-10-02T00:00:00Z",
      seedRemainingUncertain: false,
      needsSeedPassport: false,
      ownSavedSeed: false,
      onPlantHealthHold: false,
      startDateUnknown: false,
    } as LifecycleSummary;

    expect(lifecycleBadges(sample, null, true)).toContainEqual({
      label: "Details complete for a passport",
      tone: "ok",
    });
    expect(
      lifecycleBadges({ ...sample, passportReady: false }, null, true),
    ).toContainEqual({
      label: "We know where it came from",
      tone: "ok",
    });
    expect(milestoneStops(sample).map((s) => s.label)).toContain("Germinated");
    expect(milestoneStops(sample).map((s) => s.label)).not.toContain("Emerged");
    expect(
      provenanceGapMessage(
        "MissingInvoice",
        { kind: "batch", source: "SeedLot" },
        false,
      ),
    ).not.toMatch(/invoice/i);
    expect(helpCopy.money.cashCurve).not.toContain("Recovery");
    expect(helpCopy.terms.stageFilter.germinated).not.toContain(
      "ready to prick out",
    );
  });

  it("WhereWeStand: shows load failure once and uses clear England and Wales line", async () => {
    apiGetMock.mockResolvedValue({
      data: undefined,
      response: new Response(null, { status: 500 }),
    });
    render(WhereWeStand, { onBack: vi.fn() });
    await settle();

    const text = host.textContent ?? "";
    const repeats = text.match(/We couldn't check where we stand just now\./g);
    expect(repeats?.length ?? 0).toBe(1);
    expect(text).toContain("England and Wales");
  });

  it("NewLifecycleWizard: drops 1-3 numbering inside step 1, shortens save button and replaces Close wizard", async () => {
    apiGetMock.mockImplementation((url: string) => {
      if (url === "/api/settings/vat-rates") {
        return Promise.resolve({
          data: { standard: 20, reduced: 5 },
          response: new Response("{}"),
        });
      }
      return Promise.resolve({ data: [], response: new Response("[]") });
    });
    render(NewLifecycleWizard, {
      isOwner: true,
      onCancel: vi.fn(),
      onComplete: vi.fn(),
    });
    await settle();

    const text = host.textContent ?? "";
    expect(text).not.toContain("1. Upload supplier invoice");
    expect(text).not.toContain("2. Pick an existing invoice");
    expect(text).not.toContain("3. Start without an invoice");
    expect(text).not.toContain("Match & store");
    expect(text).not.toContain("Live timeline");
    expect(text).not.toContain("Close wizard");

    findButton(/Type it in yourself/)?.click();
    flushSync();
    expect(host.textContent).not.toContain("Save invoice & continue to Step 2");
    expect(findButton("Save and continue")).toBeTruthy();

    // Staff see Add seed or batch and no supplier invoice wording in the wizard (U11).
    unmount(mounted.pop()!);
    host.innerHTML = "";
    render(NewLifecycleWizard, {
      isOwner: false,
      onCancel: vi.fn(),
      onComplete: vi.fn(),
    });
    await settle();
    expect(host.querySelector("h1")?.textContent?.trim()).toBe(
      "Add seed or batch",
    );
    expect(host.textContent ?? "").not.toMatch(/\binvoice\b/i);
    // With only one way to start, there's no choice to make before the form.
    expect(host.querySelector(".origin-option")).toBeNull();
    expect(findButton("Add seed to Seed store")).toBeTruthy();
  });

  it("SeedStockDetail: distinguishes seed not needing a passport and shows Kept on file", () => {
    const baseItem = {
      id: "ss-1",
      plantId: "p-1",
      plantName: "Lavender 'Hidcote'",
      botanicalName: "Lavandula angustifolia",
      description: "Lavender Hidcote",
      purchaseId: null,
      purchaseLineId: null,
      supplierId: null,
      supplierName: null,
      locationId: null,
      locationName: null,
      unit: "Packets",
      initialAmount: 2,
      remainingAmount: 2,
      usedAmount: 0,
      remainingUncertain: false,
      status: "Held",
      batchCount: 0,
      unitLocked: false,
      seedsPerPacket: 100,
      packetSays: null,
      sourceReference: "LOT-1",
      sowBy: null,
      originCountry: "GB",
      supplierDocumentRef: null,
      notes: null,
      financialVoided: false,
      passportRequirement: "NotRequired",
      hasValidPassport: false,
      netCost: null,
      vat: null,
      costAnswer: null,
      acquiredOn: null,
      createdAt: "2026-10-01T00:00:00Z",
      isClosed: false,
      balanceConfirmed: false,
      ownSavedSeed: false,
      setAside: false,
    };

    render(SeedStockDetail, {
      detail: {
        item: baseItem,
        batches: [],
        adjustments: [],
        certificateChanges: [],
        passports: [],
        photos: [],
      },
      isOwner: true,
      plants: [],
      suppliers: [],
      locations: [],
      onBack: vi.fn(),
      onRefresh: vi.fn(),
      onStartBatch: vi.fn(),
    });

    expect(host.textContent).toContain("Not normally needed");
    expect(host.textContent).toContain(
      "This seed doesn't normally need a UK Plant Passport.",
    );
    expect(host.textContent).not.toContain("Not normally required");
    expect(host.textContent).not.toContain(
      "No received plant passport has been recorded for this seed yet.",
    );

    unmount(mounted.pop()!);
    host.innerHTML = "";

    render(SeedStockDetail, {
      detail: {
        item: { ...baseItem, passportRequirement: "Required" },
        batches: [],
        adjustments: [],
        certificateChanges: [],
        passports: [
          {
            id: "pp-1",
            supplierId: "s-1",
            supplierName: "Hillside",
            receivedOn: "2026-10-01",
            partA: "Solanum lycopersicum",
            partB: "123456",
            partC: "LOT-1",
            partD: "GB",
            partE: null,
            status: "Held",
          },
        ],
        photos: [],
      },
      isOwner: true,
      plants: [],
      suppliers: [],
      locations: [],
      onBack: vi.fn(),
      onRefresh: vi.fn(),
      onStartBatch: vi.fn(),
    });

    expect(host.textContent).toContain("Kept on file");
  });

  it("Money: explains takings inside its form and accountant export visibly on the page", async () => {
    apiGetMock.mockImplementation((url: string) => {
      if (url === "/api/money/summary") {
        return Promise.resolve({
          data: {
            vatRegistered: false,
            owedToSuppliers: 0,
            owedByCustomers: 0,
            unpaidPurchases: 0,
            unpaidInvoices: 0,
            countsNotForNursery: false,
            notForNurseryLeftOut: 0,
            notForNurseryLeftOutNet: 0,
            monthly: [],
            spendingMix: [],
          },
          response: new Response("{}"),
        });
      }
      return Promise.resolve({ data: [], response: new Response("[]") });
    });

    render(Money, { onBack: vi.fn() });
    await settle();

    expect(host.textContent).toContain("spreadsheet");
    findButton("Add a day's takings")?.click();
    flushSync();
    expect(host.textContent).toContain("shop or market till");
  });

  it("Register: empty issued passports mentions trays and consignments", async () => {
    apiGetMock.mockResolvedValue({
      data: {
        from: "2024-01-01",
        to: "2026-12-27",
        operator: {
          nurseryName: "Meadowbrook",
          registrationNumber: "123456",
          authorisationRenewsOn: "2027-04-01",
          passportAuthorisationStatus: "Yes",
        },
        issued: [],
        received: [],
        examinations: [],
        certificateChanges: [],
        phytosanitaryCertificates: [],
      },
      response: new Response("{}"),
    });

    render(Register, { onBack: vi.fn(), onTrace: vi.fn() });
    await settle();

    expect(host.textContent).toContain("from a tray or for a consignment");
  });

  it("Figures and MoneyFigures: explain metrics once instead of repeating ? on every phone plant card", async () => {
    apiGetMock.mockImplementation((url: string) => {
      if (url === "/api/figures") {
        return Promise.resolve({
          data: {
            plants: [
              {
                plantId: "p1",
                commonName: "Lavender",
                variety: "Hidcote",
                started: 50,
                germinationRate: 0.8,
                germinationApproximate: false,
                survivalRate: 0.9,
                lost: 5,
                adjusted: 0,
                sold: 10,
                growingNow: 35,
              },
              {
                plantId: "p2",
                commonName: "Rosemary",
                variety: null,
                started: 40,
                germinationRate: 0.75,
                germinationApproximate: false,
                survivalRate: 0.85,
                lost: 6,
                adjusted: 0,
                sold: 4,
                growingNow: 30,
              },
            ],
            losses: [],
            bySupplier: [],
            byPlace: [],
            bySeason: [],
          },
          response: new Response("{}"),
        });
      }
      return Promise.resolve({
        data: {
          vatRegistered: false,
          counts: "WithVat",
          unanswered: 0,
          notKnown: 0,
          till: { taken: 0, days: 0 },
          totals: {
            taken: { withVat: 100, beforeVat: 100 },
            spent: { withVat: 40, beforeVat: 40 },
            made: { withVat: 60, beforeVat: 60 },
            lost: { withVat: 5, beforeVat: 5 },
            complete: true,
          },
          plants: [
            {
              plantId: "p1",
              commonName: "Lavender",
              variety: "Hidcote",
              batches: 1,
              sold: 10,
              takings: { withVat: 50, beforeVat: 50 },
              cost: { withVat: 20, beforeVat: 20 },
              complete: true,
              profit: { withVat: 30, beforeVat: 30 },
              each: { withVat: 2, beforeVat: 2 },
              lost: { withVat: 2, beforeVat: 2 },
              unbatched: null,
            },
            {
              plantId: "p2",
              commonName: "Rosemary",
              variety: null,
              batches: 1,
              sold: 10,
              takings: { withVat: 50, beforeVat: 50 },
              cost: { withVat: 20, beforeVat: 20 },
              complete: true,
              profit: { withVat: 30, beforeVat: 30 },
              each: { withVat: 2, beforeVat: 2 },
              lost: { withVat: 3, beforeVat: 3 },
              unbatched: null,
            },
          ],
          byYear: [],
          bySupplier: [],
        },
        response: new Response("{}"),
      });
    });

    render(Figures, { onBack: vi.fn(), onCosts: vi.fn() });
    await settle();

    const cardHelpButtons = host.querySelectorAll(
      ".narrow-only .card-grid button.help-tip",
    );
    expect(cardHelpButtons.length).toBe(0);

    unmount(mounted.pop()!);
    host.innerHTML = "";

    render(MoneyFigures, { onCosts: vi.fn() });
    await settle();
    expect(
      host.querySelectorAll(".narrow-only .card-grid button.help-tip").length,
    ).toBe(0);
  });

  it("PlantCard and BenchHealthList: use plain UK English for passport rule, hardiness and serious pests", async () => {
    apiGetMock.mockImplementation((url: string) => {
      if (url === "/api/plants/{id}/card") {
        return Promise.resolve({
          data: {
            id: "p1",
            commonName: "Lavender",
            variety: "Hidcote",
            botanicalName: "Lavandula angustifolia",
            hardiness: "H7",
            xylellaHost: true,
            protectedVariety: false,
            hasPhoto: false,
            usingSpeciesPhoto: false,
            speciesPhotoHidden: false,
            linkedToSpecies: true,
            notes: [],
            photos: [],
          },
          response: new Response("{}"),
        });
      }
      return Promise.resolve({ data: [], response: new Response("[]") });
    });

    render(PlantCard, { plantId: "p1", onBack: vi.fn() });
    await settle();

    expect(host.textContent).not.toContain("seed exempt");
    expect(host.textContent).toContain("below -20°C");

    unmount(mounted.pop()!);
    host.innerHTML = "";

    render(BenchHealthList, {
      checks: [
        {
          id: "c1",
          labelCode: "C000001",
          placeName: "Bench A",
          plants: ["Lavender"],
          outcome: "Clear",
          findings: "",
          problem: "",
        },
      ],
    });
    expect(host.textContent).not.toContain("notifiable");
    expect(host.textContent).toContain("serious pest or disease");
  });

  it("MoveMany, Stations, SeedStock, Purchases, Suppliers, Lifecycles: consistent names and short search hints", async () => {
    apiGetMock.mockResolvedValue({ data: [], response: new Response("[]") });

    render(MoveMany, { onDone: vi.fn(), onCancel: vi.fn() });
    await settle();
    expect(host.querySelector("h1")?.textContent?.trim()).toBe("Move trays");

    unmount(mounted.pop()!);
    host.innerHTML = "";

    render(Stations, { onBack: vi.fn(), onBecameStation: vi.fn() });
    await settle();
    expect(host.querySelector("h1")?.textContent?.trim()).toBe(
      "Shared devices",
    );

    unmount(mounted.pop()!);
    host.innerHTML = "";

    render(SeedStock, {
      isOwner: true,
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();
    expect(host.querySelector("h1")?.textContent?.trim()).toBe("Seed store");
    const seedSearch = host.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    expect((seedSearch?.placeholder ?? "").length).toBeLessThanOrEqual(26);

    unmount(mounted.pop()!);
    host.innerHTML = "";

    render(Lifecycles, {
      isOwner: true,
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
      onOpenTray: vi.fn(),
    });
    await settle();
    expect(host.textContent).not.toContain("Provenance gaps");
    expect(host.textContent).not.toContain("Emerged");
    const prodSearch = host.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    expect((prodSearch?.placeholder ?? "").length).toBeLessThanOrEqual(26);

    unmount(mounted.pop()!);
    host.innerHTML = "";

    apiGetMock.mockResolvedValue({
      data: [
        {
          id: "s1",
          name: "Hillside Seeds",
          supplies: "Seeds",
          passportRegistrationNumber: null,
          otherRegistrations: null,
          hasLogo: false,
        },
      ],
      response: new Response("[]"),
    });
    render(Suppliers, { onBack: vi.fn() });
    await settle();
    const supSearch = host.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    expect((supSearch?.placeholder ?? "").length).toBeLessThanOrEqual(26);
  });

  it("Invoices, Consignments, Purchases, LabelRolls and StartBatch: explain tray impact, kinds and optional fields", async () => {
    apiGetMock.mockImplementation((url: string) => {
      if (url === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: "Meadowbrook",
            address: "1 Lane",
            vatRegistered: false,
          },
          response: new Response("{}"),
        });
      }
      if (url === "/api/customers") {
        return Promise.resolve({
          data: [{ id: "cu1", name: "Hilltop Garden Centre" }],
          response: new Response("[]"),
        });
      }
      if (url === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "p1",
              commonName: "Lavender",
              variety: "Hidcote",
              vatBand: "Standard",
              prices: [],
            },
          ],
          response: new Response("[]"),
        });
      }
      if (url === "/api/production") {
        return Promise.resolve({
          data: [
            {
              containerId: "c1",
              batchId: "b1",
              plantId: "p1",
              labelCode: "C000001",
              quantity: 20,
              purpose: "ForSale",
              stage: "Ready",
            },
          ],
          response: new Response("[]"),
        });
      }
      return Promise.resolve({ data: [], response: new Response("[]") });
    });

    render(Invoices, { startNew: true, onBack: vi.fn() });
    await settle();
    expect(host.querySelector("h1")?.textContent?.trim()).toBe(
      "New trade invoice",
    );
    // Choose a plant so the tray selector appears
    const plantSelect = [...host.querySelectorAll("select")].find((select) =>
      select.closest("label")?.textContent?.includes("From the plant list"),
    );
    expect(plantSelect).toBeTruthy();
    plantSelect!.value = "p1|";
    plantSelect!.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();
    expect(host.textContent).toContain("Which tray are these from?");
    expect(host.textContent).toContain("Choose a tray");
    expect(host.textContent).toContain("Don't change any tray's count");
    expect(host.textContent).toContain(
      "When you issue the invoice, the plants come off the tray you choose.",
    );

    unmount(mounted.pop()!);
    host.innerHTML = "";

    render(Consignments, { onBack: vi.fn() });
    await settle();
    findButton("Send plants")?.click();
    await settle();
    expect(host.textContent).toContain("press Sold on the tray");

    unmount(mounted.pop()!);
    host.innerHTML = "";

    apiGetMock.mockResolvedValue({ data: [], response: new Response("[]") });
    render(LabelRolls, { onBack: vi.fn() });
    await settle();
    findButton("Add a roll")?.click();
    flushSync();
    expect(host.textContent).toContain("Adjust and test");
    expect(host.textContent).toContain("leave");

    unmount(mounted.pop()!);
    host.innerHTML = "";

    render(Purchases, { startNew: true, onBack: vi.fn() });
    await settle();
    expect(host.querySelector("h1")?.textContent?.trim()).toBe(
      "Add a supplier invoice",
    );

    unmount(mounted.pop()!);
    host.innerHTML = "";

    // Verify StartBatch mentions "Plants standing loose on a bench" and explains Lot + Country of origin
    apiGetMock.mockImplementation((url: string) => {
      if (url === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "p1",
              commonName: "Lavender",
              variety: "Hidcote",
              botanicalName: "Lavandula angustifolia",
              category: "Perennial",
            },
          ],
          response: new Response("[]"),
        });
      }
      if (url === "/api/pot-sizes") {
        return Promise.resolve({
          data: [{ id: "ps1", name: "9cm" }],
          response: new Response("[]"),
        });
      }
      return Promise.resolve({ data: [], response: new Response("[]") });
    });
    render(StartBatch, {
      prefill: {
        plantId: "p1",
        supplierId: "",
        quantity: 12,
        description: "Lavender 'Hidcote'",
        source: "SeedLot",
      },
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    if (!host.querySelector('option[value="BenchLot"]')) {
      (findButton(/Lavender/) ?? findButton("Next"))?.click();
      await settle();
    }
    expect(
      host.querySelector('option[value="BenchLot"]')?.textContent?.trim(),
    ).toBe("Loose group on a bench");
    // Choose PotGroup and advance to step 3 (Where from?)
    const kindSelect = [...host.querySelectorAll("select")].find((select) =>
      select.closest("label")?.textContent?.includes("Going into"),
    );
    expect(kindSelect).toBeTruthy();
    kindSelect!.value = "PotGroup";
    kindSelect!.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();
    findButton("Next")?.click();
    await settle();
    expect(host.textContent).toContain("Copy the lot or batch number");
    expect(host.textContent).toContain("where the seed or plants were grown");
  });

  it("Review fixes (points 1–20): truthful help, consistent names, phone-fit labels and nought balances", async () => {
    // 1, 3: trayLayout true in all three screens; germination matches FigureEndpoints.
    expect(helpCopy.terms.trayLayout).not.toContain("Add another tray size");
    expect(helpCopy.terms.trayLayout).not.toContain("Done");
    expect(helpCopy.terms.germination).toContain("failed to germinate");
    expect(helpCopy.terms.germination).toContain("approximate");

    // 4: Stations includes phone.
    apiGetMock.mockResolvedValue({ data: [], response: new Response("[]") });
    render(Stations, { onBack: vi.fn(), onBecameStation: vi.fn() });
    await settle();
    expect(host.textContent).toContain(
      "A shared device is a phone, tablet or computer kept in the nursery.",
    );
    unmount(mounted.pop()!);
    host.innerHTML = "";

    // 7: ResolveQueue uses Missing details and Where from chip.
    expect(resolveCategoryMeta.BatchProvenanceGap.shortLabel).toBe(
      "Where from",
    );
    render(ResolveQueue, {
      isOwner: true,
      items: [],
      onResolved: vi.fn(),
    });
    await settle();
    expect(host.querySelector("h2")?.textContent?.trim()).toBe(
      "Missing details",
    );
    unmount(mounted.pop()!);
    host.innerHTML = "";

    // 17: Register uses "How it stands" instead of "State".
    apiGetMock.mockResolvedValue({
      data: {
        from: "2024-01-01",
        to: "2026-12-27",
        operator: {
          nurseryName: "Meadowbrook",
          registrationNumber: "123456",
          authorisationRenewsOn: "2027-04-01",
          passportAuthorisationStatus: "Yes",
        },
        issued: [],
        received: [
          {
            id: "r1",
            receivedOn: "2026-10-01",
            supplierName: "Hillside",
            partA: "Lavandula angustifolia",
            partB: "123456",
            partC: "LOT-1",
            partD: "GB",
            partE: null,
            status: "Held",
          },
        ],
        examinations: [],
        certificateChanges: [],
        phytosanitaryCertificates: [],
      },
      response: new Response("{}"),
    });
    render(Register, { onBack: vi.fn(), onTrace: vi.fn() });
    await settle();
    expect(host.textContent).toContain("How it stands");
    unmount(mounted.pop()!);
    host.innerHTML = "";

    // 19: Printing select labels and LabelRolls ribbon placeholder fit a phone.
    expect(printMethodLabels.ThermalTransfer).toBe(
      "Thermal transfer (resin ribbon)",
    );
    apiGetMock.mockResolvedValue({ data: [], response: new Response("[]") });
    render(LabelRolls, { onBack: vi.fn() });
    await settle();
    findButton("Add a roll")?.click();
    flushSync();
    const ribbonInput = [...host.querySelectorAll("input")].find((input) =>
      input.closest("label")?.textContent?.includes("Ribbon to use"),
    );
    expect(ribbonInput).toBeTruthy();
    expect(ribbonInput!.placeholder.length).toBeLessThan(28);
    unmount(mounted.pop()!);
    host.innerHTML = "";

    // 20: Money handles nought balances cleanly without "on no supplier invoices".
    apiGetMock.mockImplementation((url: string) => {
      if (url === "/api/money/summary") {
        return Promise.resolve({
          data: {
            vatRegistered: false,
            owedToSuppliers: 0,
            owedByCustomers: 0,
            unpaidPurchases: 0,
            unpaidInvoices: 0,
            countsNotForNursery: false,
            notForNurseryLeftOut: 0,
            notForNurseryLeftOutNet: 0,
            monthly: [],
            spendingMix: [],
          },
          response: new Response("{}"),
        });
      }
      return Promise.resolve({ data: [], response: new Response("[]") });
    });
    render(Money, { onBack: vi.fn() });
    await settle();
    expect(host.textContent).not.toContain("on no supplier invoices");
    expect(host.textContent).not.toContain("on no trade invoices");
  });
});
