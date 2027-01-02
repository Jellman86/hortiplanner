// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import { rememberPlaces, rememberPotSizes } from "../lib/offline";
import { forgetPrinters } from "../lib/printing";
import Consignments from "./manage/Consignments.svelte";
import Jobs from "./manage/Jobs.svelte";
import Lifecycles from "./manage/Lifecycles.svelte";
import LifecycleTimeline from "./manage/LifecycleTimeline.svelte";
import LinkSeedStockWizard from "./manage/LinkSeedStockWizard.svelte";
import Locations from "./manage/Locations.svelte";
import MotherPlants from "./manage/MotherPlants.svelte";
import NewLifecycleWizard from "./manage/NewLifecycleWizard.svelte";
import Plants from "./manage/Plants.svelte";
import PotSizes from "./manage/PotSizes.svelte";
import PurchaseDetail from "./manage/PurchaseDetail.svelte";
import SeedStock from "./manage/SeedStock.svelte";
import SeedStockDetail from "./manage/SeedStockDetail.svelte";
import SupplierDetail from "./manage/SupplierDetail.svelte";
import Trace from "./manage/Trace.svelte";
import WhereWeStand from "./manage/WhereWeStand.svelte";
import Labels from "./settings/Labels.svelte";
import EditBatch from "./work/EditBatch.svelte";
import LinkBatchWizard from "./work/LinkBatchWizard.svelte";
import Move from "./work/Move.svelte";
import PlantCard from "./work/PlantCard.svelte";
import Sell from "./work/Sell.svelte";
import Transfer from "./work/Transfer.svelte";

const ok = <T>(data: T) => ({
  data,
  error: undefined,
  response: new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  }),
});

const fail500 = () => ({
  data: undefined,
  error: { title: "Server error" },
  response: new Response("error", { status: 500 }),
});

async function waitFor(check: () => void, tries = 40) {
  let lastError: unknown;
  for (let i = 0; i < tries; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
    flushSync();
    try {
      check();
      return;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const mounted: Array<ReturnType<typeof mount>> = [];

function show(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: any,
  props: Record<string, unknown>,
) {
  const target = document.createElement("div");
  document.body.appendChild(target);
  const instance = mount(component, { target, props });
  mounted.push(instance);
  return target;
}

afterEach(() => {
  while (mounted.length) unmount(mounted.pop()!);
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("Item 8b: Secondary lists and detail reads report partial failures", () => {
  it("PotSizes does not silently fall back to 20% VAT when vat-rates fails", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/pot-sizes") {
        return ok([
          {
            id: "pot-1",
            name: "9cm",
            quantityInStock: 100,
            archived: false,
            photoIds: [],
            estimated: false,
            needsCount: false,
          },
        ]);
      }
      if (url === "/api/pot-sizes/allowances") {
        return ok([
          {
            potSizeId: "pot-1",
            costEach: null,
            includesVat: true,
            set: false,
            each: null,
          },
        ]);
      }
      if (url === "/api/settings/vat-rates") return fail500();
      return ok([]);
    }) as never);

    const host = show(PotSizes, { onBack: vi.fn() });
    await waitFor(() => expect(host.textContent).toContain("9cm"));

    await waitFor(() => {
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /VAT rate|couldn't be loaded/i,
      );
    });

    // The cost is under the size's More.
    host
      .querySelector<HTMLElement>('[aria-label="More options for 9cm"]')!
      .click();
    flushSync();
    const setBtn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Set the cost of potting"),
    )!;
    setBtn.click();
    flushSync();

    const input = host.querySelector(
      'form input[inputmode="decimal"]',
    ) as HTMLInputElement;
    input.value = "0.50";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    // Must not silently calculate using 20%.
    expect(host.textContent).not.toContain("at 20%");
  });

  it("SupplierDetail shows load error and retry instead of claiming no purchases on 500", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/purchases") return fail500();
      return ok([]);
    }) as never);

    const host = show(SupplierDetail, {
      supplier: {
        id: "sup-1",
        name: "Oak Seeds",
        archived: false,
        hasLogo: false,
        purchaseCount: 2,
        totalSpend: 50,
      },
      onBack: vi.fn(),
      onEdit: vi.fn(),
      onArchive: vi.fn(),
    });

    await waitFor(() => {
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't be loaded|try again/i,
      );
      expect(
        Array.from(host.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Try again"),
        ),
      ).toBe(true);
    });
    expect(host.textContent).not.toContain(
      "No purchases have been recorded from this supplier yet.",
    );
  });

  it("Sell reports unreadable price when /api/plants fails instead of saying no price is listed", async () => {
    vi.spyOn(api, "GET").mockResolvedValue(fail500() as never);

    const host = show(Sell, {
      container: {
        id: "c-1",
        labelCode: "T001",
        potSizeId: "pot-1",
        potSizeName: "9cm",
        contents: [
          {
            batchId: "b-1",
            plantId: "p-1",
            commonName: "Lavender",
            variety: "Hidcote",
            quantity: 10,
            notCounted: false,
            purpose: "ForSale",
          },
        ],
      },
      owner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
      onCount: vi.fn(),
    });

    await waitFor(() => {
      expect(host.textContent).toMatch(/couldn't be read/i);
    });
    expect(host.textContent).not.toContain("no price on the plant list");
  });

  it("Trace distinguishes a 500 server error from 404 not found and offers Try again", async () => {
    vi.spyOn(api, "GET").mockResolvedValue(fail500() as never);

    const host = show(Trace, {
      batchId: "b-1",
      onChoose: vi.fn(),
      onBack: vi.fn(),
      onOpenTray: vi.fn(),
    });

    await waitFor(() => {
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't be loaded|try again/i,
      );
      expect(
        Array.from(host.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Try again"),
        ),
      ).toBe(true);
    });
    expect(host.textContent).not.toContain("That batch couldn't be found.");
  });

  it("Lifecycles warns on locations failure and distinguishes 500 from 404 when opening a lifecycle", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/lifecycles") {
        return ok([
          {
            kind: "batch",
            id: "b-1",
            title: "Foxglove",
            stage: "Growing",
            growingNow: 10,
            germinatedTotal: 10,
            soldTotal: 0,
            lostTotal: 0,
            batchCount: 1,
            containerCount: 1,
            notCounted: false,
            containerLabels: ["T001"],
            traceabilityCodes: ["B00001"],
            places: [],
            hasProvenanceGap: false,
          },
        ]);
      }
      if (url === "/api/locations") return fail500();
      if (url === "/api/lifecycles/{kind}/{id}") return fail500();
      return ok([]);
    }) as never);

    const host = show(Lifecycles, {
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
      onOpenTray: vi.fn(),
    });

    await waitFor(() => {
      expect(host.textContent).toContain("Foxglove");
      expect(host.textContent).toMatch(/places couldn't be loaded/i);
    });

    const openBtn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Open batch"),
    )!;
    openBtn.click();

    await waitFor(() => {
      const alerts = Array.from(host.querySelectorAll('[role="alert"]')).map(
        (el) => el.textContent ?? "",
      );
      expect(alerts.join(" ")).toMatch(/couldn't be loaded/i);
    });
    expect(host.textContent).not.toContain(
      "That plant lifecycle could not be found.",
    );
  });

  it("EditBatch distinguishes 500 on batch detail and warns when plants or suppliers fail", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/batches/{id}") return fail500();
      return ok([]);
    }) as never);

    const host = show(EditBatch, {
      batchId: "b-1",
      onSaved: vi.fn(),
      onCancel: vi.fn(),
    });

    await waitFor(() => {
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't be loaded|try again/i,
      );
      expect(
        Array.from(host.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Try again"),
        ),
      ).toBe(true);
    });
    expect(host.textContent).not.toContain("That batch couldn't be found.");
  });

  it("LinkBatchWizard shows LoadError instead of No matching seed stock entries when seed-stock fails", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/batches/{id}") {
        return ok({ id: "b-1", supplierId: null, plantId: "p-1" });
      }
      if (url === "/api/seed-stock") return fail500();
      return ok([]);
    }) as never);

    const host = show(LinkBatchWizard, {
      batchId: "b-1",
      traceabilityCode: "B00001",
      plantId: "p-1",
      plantLabel: "Lavender",
      source: "SeedLot",
      isOwner: true,
      onLinked: vi.fn(),
      onCancel: vi.fn(),
    });

    await waitFor(() =>
      expect(host.textContent).toContain("Where did this batch come from?"),
    );
    Array.from(host.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Continue"))!
      .click();

    await waitFor(() => {
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /seed store couldn't be loaded/i,
      );
    });
    expect(host.textContent).not.toContain(
      "No matching packets in Seed store were found",
    );
  });

  it("PlantCard warns when seed-stock fails instead of hiding seed stock silently", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/plants/{id}/card") {
        return ok({
          id: "p-1",
          commonName: "Lavender",
          variety: "Hidcote",
          botanicalName: "Lavandula angustifolia",
          hasPhoto: false,
          linkedToSpecies: false,
          lookupUnavailable: false,
          prices: [],
          notes: [],
          relatives: [],
        });
      }
      if (url === "/api/seed-stock") return fail500();
      return ok([]);
    }) as never);

    const host = show(PlantCard, {
      plantId: "p-1",
      onBack: vi.fn(),
    });

    await waitFor(() => {
      expect(host.textContent).toContain("Lavender");
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /seed stock|couldn't be loaded/i,
      );
    });
  });

  it("Jobs, MotherPlants, SeedStock, Locations, Plants and Labels report failed secondary lookups", async () => {
    // 1. Jobs: /api/locations fails
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/jobs") return ok([]);
      if (url === "/api/locations") return fail500();
      return ok([]);
    }) as never);
    const jobsHost = show(Jobs, { onBack: vi.fn() });
    await waitFor(() => {
      expect(jobsHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /places couldn't be loaded/i,
      );
    });
    unmount(mounted.pop()!);

    // 2. MotherPlants: /api/plants fails
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/mother-plants") return ok([]);
      if (url === "/api/plants") return fail500();
      return ok([]);
    }) as never);
    const motherHost = show(MotherPlants, {
      onBack: vi.fn(),
      onTrace: vi.fn(),
    });
    await waitFor(() => {
      expect(motherHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /plants couldn't be loaded/i,
      );
    });
    unmount(mounted.pop()!);

    // 3. SeedStock: /api/suppliers fails
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/seed-stock") return ok([]);
      if (url === "/api/suppliers") return fail500();
      return ok([]);
    }) as never);
    const seedHost = show(SeedStock, { onBack: vi.fn(), isOwner: true });
    await waitFor(() => {
      expect(seedHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /suppliers|couldn't be loaded/i,
      );
    });
    unmount(mounted.pop()!);

    // 4. Locations: /api/production fails
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/locations") {
        return ok([
          {
            id: "loc-1",
            name: "Glasshouse",
            kind: "Greenhouse",
            archived: false,
            parentId: null,
            photoIds: [],
          },
        ]);
      }
      if (url === "/api/production") return fail500();
      return ok([]);
    }) as never);
    const locHost = show(Locations, { onBack: vi.fn(), onOpen: vi.fn() });
    await waitFor(() => {
      expect(locHost.textContent).toContain("Glasshouse");
      expect(locHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /plant counts|couldn't be loaded/i,
      );
    });
    unmount(mounted.pop()!);

    // 5. Plants: /api/pot-sizes fails
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/plants") return ok([]);
      if (url === "/api/pot-sizes") return fail500();
      return ok([]);
    }) as never);
    const plantsHost = show(Plants, { onBack: vi.fn(), canManage: true });
    await waitFor(() => {
      expect(plantsHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /pot sizes couldn't be loaded/i,
      );
    });
    unmount(mounted.pop()!);

    // 6. Labels: fail printers, rolls, and settings/labels ONE endpoint at a time (Item 14)
    const sampleStyle = {
      PlantLabel: {
        widthMm: 50,
        heightMm: 25,
        orientation: "Landscape",
        unprintableLeftMm: 0,
        unprintableRightMm: 0,
        unprintableTopMm: 0,
        unprintableBottomMm: 0,
        fields: {},
        fieldOrder: [],
      },
    };
    for (const failingPath of [
      "/api/printers",
      "/api/label-stocks",
      "/api/settings/labels",
    ]) {
      forgetPrinters();
      vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
        if (url === failingPath) return fail500();
        if (url === "/api/settings/nursery") return ok({ name: "Oakleaf" });
        if (url === "/api/settings/labels") return ok(sampleStyle);
        return ok([]);
      }) as never);
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response("<svg></svg>", { status: 200 }),
      );
      const labelsHost = show(Labels, { onBack: vi.fn() });
      await waitFor(() => {
        expect(labelsHost.querySelector('[role="alert"]')?.textContent).toMatch(
          /couldn't be loaded|rolls|printers|label/i,
        );
      });
      unmount(mounted.pop()!);
      labelsHost.remove();
    }
  });

  it("Item 8: LinkSeedStockWizard and NewLifecycleWizard show LoadError on 500 instead of empty/silent states", async () => {
    vi.spyOn(api, "GET").mockResolvedValue(fail500() as never);

    const linkHost = show(LinkSeedStockWizard, {
      stockItem: {
        id: "seed-1",
        description: "Lavender seed",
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
    await waitFor(() => {
      expect(linkHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /supplier invoices couldn't be loaded/i,
      );
      expect(linkHost.textContent).not.toContain(
        "No purchases with seed lines were found",
      );
    });
    unmount(mounted.pop()!);

    // NewLifecycleWizard: fail suppliers, plants, locations, purchases one at a time
    for (const [failPath, label] of [
      ["/api/suppliers", /suppliers/i],
      ["/api/plants", /plants/i],
      ["/api/locations", /places/i],
      ["/api/purchases", /supplier invoices/i],
    ] as const) {
      vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
        if (url === failPath) return fail500();
        if (url === "/api/settings/vat-rates")
          return ok({ standard: 20, reduced: 5, changes: [] });
        return ok([]);
      }) as never);
      const wizHost = show(NewLifecycleWizard, {
        isOwner: true,
        onComplete: vi.fn(),
        onCancel: vi.fn(),
      });
      await waitFor(() => {
        expect(wizHost.querySelector('[role="alert"]')?.textContent).toMatch(
          label,
        );
      });
      unmount(mounted.pop()!);
      wizHost.remove();
    }
  });

  it("Item 8: PurchaseDetail clears purchase A seed stock when purchase B fails and offers Try again", async () => {
    let failSeed = false;
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/seed-stock") {
        if (failSeed) return fail500();
        return ok([
          {
            id: "seed-A",
            purchaseLineId: "line-A",
            description: "Purchase A Foxglove Seed",
            unit: "Packets",
            initialAmount: 2,
            remainingAmount: 2,
            remainingUncertain: false,
            status: "Open",
            originCountry: "GB",
            ownSavedSeed: false,
            hasValidPassport: false,
          },
        ]);
      }
      return ok([]);
    }) as never);

    const makePurchase = (id: string, lineId: string, desc: string) => ({
      id,
      supplierId: "sup-1",
      supplierName: "Seed Co",
      purchasedOn: "2026-04-01",
      reference: id,
      paidOn: null,
      voided: false,
      lines: [
        {
          id: lineId,
          description: desc,
          quantity: 1,
          netCost: 10,
          vat: 0,
          kind: "Seed",
          notForNursery: false,
          batchCount: 0,
          seedStockId: null,
        },
      ],
      receipts: [],
      receiptIds: [],
    });

    const target = document.createElement("div");
    document.body.appendChild(target);
    const props = {
      purchase: makePurchase("pur-A", "line-A", "Purchase A Foxglove Seed"),
      busy: false,
      problem: "",
      savedNotice: "",
      checkNewSeed: true,
      onBack: vi.fn(),
      onPurchaseChanged: vi.fn(),
      onEdit: vi.fn(),
      onSetPaid: vi.fn(),
      onAddReceipt: vi.fn(),
      onReadReceipt: vi.fn(),
      onRemoveReceipt: vi.fn(),
      onVoid: vi.fn(),
      onStartBatch: vi.fn(),
    };
    const hostA = show(PurchaseDetail, props);
    await waitFor(() =>
      expect(hostA.textContent).toContain("Purchase A Foxglove Seed"),
    );

    // Switch to Purchase B while /api/seed-stock returns 500
    failSeed = true;
    unmount(mounted.pop()!);
    hostA.remove();
    const hostB = show(PurchaseDetail, {
      ...props,
      purchase: makePurchase("pur-B", "line-B", "Purchase B Basil Seed"),
    });
    await waitFor(() => {
      expect(hostB.querySelector('[role="alert"]')?.textContent).toMatch(
        /seed store/i,
      );
      expect(hostB.textContent).not.toContain("Purchase A Foxglove Seed");
      expect(
        Array.from(hostB.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Try again"),
        ),
      ).toBe(true);
    });
  });

  it("Item 8 & 14: LifecycleTimeline, EditBatch single-endpoint failures, SeedStockDetail passport draft, Where we stand email settings, Move/Transfer saved places, and multi-list messages", async () => {
    // 1. LifecycleTimeline warns when lookup lists fail
    vi.spyOn(api, "GET").mockResolvedValue(fail500() as never);
    const tlHost = show(LifecycleTimeline, {
      detail: {
        summary: {
          kind: "batch",
          id: "b-1",
          title: "Lavender",
          stage: "Growing",
          batchCount: 1,
          growingNow: 10,
          notCounted: false,
          germinatedTotal: 10,
          soldTotal: 0,
          traceabilityCodes: ["B00001"],
          containerLabels: ["C00001"],
          places: [],
          hasProvenanceGap: false,
          purpose: "ForSale",
        },
        events: [],
        timeline: [],
        batches: [],
        containers: [],
        certificateChanges: [],
        passports: [],
        seedStock: null,
        purchases: [],
        provenanceGaps: [],
      },
      isOwner: true,
      onBack: vi.fn(),
      onRefresh: vi.fn(),
      onStartBatch: vi.fn(),
      onOpenTray: vi.fn(),
    });
    await waitFor(() => {
      expect(tlHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /plants|places|suppliers/i,
      );
    });
    unmount(mounted.pop()!);

    // 2. EditBatch: fail /api/plants alone, then /api/suppliers alone (Item 14)
    const sampleBatch = {
      id: "b-1",
      traceabilityCode: "B00001",
      plantId: "p-1",
      source: "SeedLot",
      purpose: "ForSale",
      startedAt: "2026-04-01T00:00:00Z",
      quantity: 20,
      sownAs: "Counted",
      originCountry: "GB",
      supplierId: "sup-1",
      sourceReference: "LOT-1",
      motherPlant: null,
      startCanChange: true,
      seedStockId: null,
      purchaseLineId: null,
      hasPurchaseLink: false,
    };
    for (const [failPath, expected] of [
      ["/api/plants", /plants/i],
      ["/api/suppliers", /suppliers/i],
    ] as const) {
      vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
        if (url === "/api/batches/{id}") return ok(sampleBatch);
        if (url === failPath) return fail500();
        return ok([]);
      }) as never);
      const ebHost = show(EditBatch, {
        batchId: "b-1",
        onSaved: vi.fn(),
        onCancel: vi.fn(),
      });
      await waitFor(() => {
        expect(ebHost.querySelector('[role="alert"]')?.textContent).toMatch(
          expected,
        );
      });
      unmount(mounted.pop()!);
      ebHost.remove();
    }

    // 3. SeedStockDetail received-passport-draft 500 alerts instead of silently opening blank defaults
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/seed-stock/{id}/received-passport-draft")
        return fail500();
      return ok([]);
    }) as never);
    const ssdHost = show(SeedStockDetail, {
      detail: {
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
        batches: [],
        sowings: [],
        adjustments: [],
        certificateChanges: [],
        passports: [],
      },
      isOwner: true,
      plants: [],
      suppliers: [],
      locations: [],
      parentBatches: [],
      onBack: vi.fn(),
      onRefresh: vi.fn(),
      onStartBatch: vi.fn(),
    });
    const recPpBtn = Array.from(ssdHost.querySelectorAll("button")).find((b) =>
      /record.*passport/i.test(b.textContent ?? ""),
    );
    if (recPpBtn) {
      recPpBtn.click();
      await waitFor(() => {
        expect(ssdHost.querySelector('[role="alert"]')?.textContent).toMatch(
          /passport|couldn't/i,
        );
      });
    }
    unmount(mounted.pop()!);

    // 4. Where we stand says so when the email settings fail, instead of staying silent
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/settings/email") return fail500();
      return ok({
        checkedAt: "2026-04-01T10:00:00Z",
        needsDoingToday: [],
        comingUp: [],
        goodPractice: [],
        declarations: [],
        pastGaps: [],
        activeHolds: [],
      });
    }) as never);
    const standHost = show(WhereWeStand, { onBack: vi.fn() });
    const emailButton = () =>
      Array.from(standHost.querySelectorAll("button")).find((button) =>
        /email this checklist/i.test(button.textContent ?? ""),
      );
    await waitFor(() => expect(emailButton()).toBeTruthy());
    emailButton()!.click();
    await waitFor(() => {
      expect(standHost.textContent).toMatch(
        /email settings couldn't be loaded/i,
      );
    });
    unmount(mounted.pop()!);

    // 5. Move & Transfer use saved places on 500 and say so plainly
    rememberPlaces([
      {
        id: "loc-saved",
        name: "Bench Saved",
        path: "Tunnel > Bench Saved",
        kind: "Bench",
        archived: false,
        parentId: null,
        code: "P001",
      } as never,
    ]);
    rememberPotSizes([
      { id: "pot-saved", name: "9cm", archived: false } as never,
    ]);
    vi.spyOn(api, "GET").mockResolvedValue(fail500() as never);
    const sampleTray = {
      id: "c-1",
      labelCode: "C00001",
      kind: "Tray",
      locationId: "loc-other",
      locationName: "Other",
      potSizeId: null,
      contents: [
        {
          batchId: "b-1",
          commonName: "Lavender",
          variety: null,
          quantity: 10,
          notCounted: false,
          rough: false,
        },
      ],
    };
    const moveHost = show(Move, {
      container: sampleTray,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await waitFor(() => {
      expect(moveHost.textContent).toContain("Bench Saved");
      expect(moveHost.textContent).toMatch(/last saved on this device/i);
    });
    unmount(mounted.pop()!);

    const transferHost = show(Transfer, {
      container: sampleTray,
      type: "PottedOn",
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await waitFor(() => {
      expect(transferHost.textContent).toMatch(/last saved on this device/i);
    });
    unmount(mounted.pop()!);

    // 6. Plants names BOTH pot sizes and VAT settings when both fail
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/plants") return ok([]);
      if (url === "/api/pot-sizes" || url === "/api/settings/nursery")
        return fail500();
      return ok([]);
    }) as never);
    const bothPlantsHost = show(Plants, { onBack: vi.fn(), canManage: true });
    await waitFor(() => {
      const txt =
        bothPlantsHost.querySelector('[role="alert"]')?.textContent ?? "";
      expect(txt).toMatch(/pot sizes/i);
      expect(txt).toMatch(/VAT/i);
    });
    unmount(mounted.pop()!);

    // 7. Consignments names BOTH trays and already-invoiced plants when both fail
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/consignments") return ok([]);
      if (url === "/api/customers") return ok([]);
      if (url === "/api/production" || url === "/api/consignments/invoiced")
        return fail500();
      return ok([]);
    }) as never);
    const consHost = show(Consignments, { onBack: vi.fn() });
    await waitFor(() => expect(consHost.textContent).toContain("Send plants"));
    Array.from(consHost.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Send plants")!
      .click();
    await waitFor(() => {
      const alerts = Array.from(
        consHost.querySelectorAll('[role="alert"]'),
      ).map((el) => el.textContent ?? "");
      const joined = alerts.join(" ");
      expect(joined).toMatch(/trays/i);
      expect(joined).toMatch(/invoiced/i);
    });
  });
});
