// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Lifecycles from "./Lifecycles.svelte";

const apiGetMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

function makeCrop(index: number) {
  const num = String(index + 1).padStart(3, "0");
  return {
    kind: "batch",
    id: `batch-${num}`,
    title: `Plant ${num}`,
    variety: `Variety ${num}`,
    botanicalName: `Genus species${num}`,
    plantId: `plant-${num}`,
    hasPhoto: false,
    stage: index < 40 ? "Ready" : "Growing",
    source: "SeedLot",
    purpose: "ForSale",
    supplierId: null,
    supplierName: "Meadow Seeds",
    purchaseId: null,
    purchaseReference: null,
    purchasedOn: null,
    sourceReference: null,
    originCountry: "GB",
    sowBy: null,
    hasPurchaseLink: false,
    hasProvenanceGap: false,
    provenanceGapReason: null,
    passportReady: false,
    provenanceComplete: true,
    isFinished: false,
    seedInitialAmount: null,
    seedRemainingAmount: null,
    seedRemainingUncertain: false,
    seedUnit: null,
    seedsPerPacket: null,
    batchCount: 1,
    containerCount: 1,
    growingNow: 20,
    germinatedTotal: 20,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: false,
    hasHealthHold: false,
    totalCost: null,
    unitCost: null,
    traceabilityCodes: [`B00${num}`],
    containerLabels: [`C00${num}`],
    places: [],
    startedAt: "2026-03-01T09:00:00Z",
    latestActivityAt: "2026-03-02T09:00:00Z",
    startDateUnknown: false,
  };
}

let host: HTMLDivElement;
const mounted: Record<string, unknown>[] = [];

async function settle() {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  flushSync();
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  const crops = Array.from({ length: 120 }, (_, i) => makeCrop(i));
  apiGetMock.mockImplementation(async (path: string) => {
    if (path === "/api/lifecycles") {
      return { data: crops, response: new Response("[]", { status: 200 }) };
    }
    if (path === "/api/locations") {
      return { data: [], response: new Response("[]", { status: 200 }) };
    }
    return { data: [], response: new Response("[]", { status: 200 }) };
  });
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("SW-17: Production paginates long crop lists while keeping exact counts and full search", () => {
  it("renders 50 crops initially, keeps exact stage counts for all 120, expands on Show more, and searches across all 120", async () => {
    const instance = mount(Lifecycles, {
      target: host,
      props: {
        isOwner: true,
        onBack: vi.fn(),
        onStartBatch: vi.fn(),
        onOpenTray: vi.fn(),
      },
    });
    mounted.push(instance);
    flushSync();
    await settle();

    // Only 50 rendered at first, not all 120.
    expect(host.querySelectorAll(".lifecycles-list > li")).toHaveLength(50);
    expect(host.textContent).toContain("Showing 50 of 120 crops.");

    // Stage pill counts cover all 120 crops, not just the rendered 50.
    const stageButtons = Array.from(
      host.querySelectorAll<HTMLButtonElement>(".stage-pill"),
    );
    const allPill = stageButtons.find((b) => b.textContent?.includes("All"));
    const readyPill = stageButtons.find((b) =>
      b.textContent?.includes("Ready"),
    );
    const growingPill = stageButtons.find((b) =>
      b.textContent?.includes("Growing"),
    );
    expect(allPill?.textContent).toContain("120");
    expect(readyPill?.textContent).toContain("40");
    expect(growingPill?.textContent).toContain("80");

    // Clicking Show more reveals the next 50 (100 total), then the remaining 20 (120 total).
    const showMore = () =>
      Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find(
        (b) => b.textContent?.trim() === "Show more",
      );
    expect(showMore()).toBeTruthy();
    showMore()!.click();
    flushSync();
    expect(host.querySelectorAll(".lifecycles-list > li")).toHaveLength(100);
    expect(host.textContent).toContain("Showing 100 of 120 crops.");

    showMore()!.click();
    flushSync();
    expect(host.querySelectorAll(".lifecycles-list > li")).toHaveLength(120);
    expect(showMore()).toBeUndefined();

    // Searching still matches crop 120 beyond the first 50, and clearing resets back to 50.
    const search = host.querySelector<HTMLInputElement>(
      "input[type='search']",
    )!;
    search.value = "Plant 120";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(host.querySelectorAll(".lifecycles-list > li")).toHaveLength(1);
    expect(host.textContent).toContain("Plant 120");

    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(host.querySelectorAll(".lifecycles-list > li")).toHaveLength(50);
    // Drawing 120 crops several times over can pass the usual 5 seconds on a busy machine.
  }, 20_000);
});
