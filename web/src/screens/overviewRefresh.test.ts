// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./Home.svelte";
import Overview from "./Overview.svelte";
import type { ProductionRow } from "../lib/production";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();

vi.mock("../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: vi.fn(),
    DELETE: vi.fn(),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

const ok = <T>(data: T) => ({
  data,
  error: undefined,
  response: new Response(JSON.stringify(data), { status: 200 }),
});

const err500 = {
  data: undefined,
  error: "Internal Server Error",
  response: new Response("error", { status: 500 }),
};

function makeProductionRow(stage: "Growing" | "Ready"): ProductionRow {
  return {
    containerId: "11111111-1111-1111-1111-111111111111",
    labelCode: "C000001",
    containerKind: "Tray",
    batchId: "22222222-2222-2222-2222-222222222222",
    batchCode: "B000001",
    plantName: "Lavender",
    variety: "Hidcote",
    quantity: 12,
    stage,
    stageSince: new Date().toISOString(),
    locationName: "Glasshouse 1",
    purpose: "ForSale",
  } as unknown as ProductionRow;
}

function setWide(isWide: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      matches: query.includes("min-width: 900px") ? isWide : false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

describe("Nursery overview refresh and retry (fixes 9 & 10)", () => {
  let host: HTMLDivElement;
  const mounted: Record<string, unknown>[] = [];

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    apiGetMock.mockReset();
    apiPostMock.mockReset();
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    for (const instance of mounted.splice(0)) {
      unmount(instance);
    }
    host.remove();
    vi.restoreAllMocks();
  });

  async function settle(ms = 20) {
    await Promise.resolve();
    await new Promise((r) => setTimeout(r, ms));
    flushSync();
  }

  function mockHomeApis(opts: {
    getProduction: () => unknown;
    getContainers?: () => unknown;
    getLocations?: () => unknown;
  }) {
    apiGetMock.mockImplementation((path: string) => {
      switch (path) {
        case "/api/settings/features":
          return Promise.resolve(
            ok([
              { feature: "Purchases", on: true },
              { feature: "Passports", on: true },
            ]),
          );
        case "/api/assistant/status":
          return Promise.resolve(ok({ available: false, canAsk: false }));
        case "/api/alerts":
          return Promise.resolve(ok([]));
        case "/api/production/bench-counts":
          return Promise.resolve(
            ok({
              buyingWaitingCount: 0,
              loggedInvoiceCount: 0,
              seedStoreCount: 1,
              uncertainSeedCount: 0,
              growingTrayCount: 1,
              readyTrayCount: 0,
            }),
          );
        case "/api/getting-started":
          return Promise.resolve(ok({ steps: [], dismissed: true }));
        case "/api/events/recent":
          return Promise.resolve(ok([]));
        case "/api/backups/status":
          return Promise.resolve(ok({ known: true, healthy: true }));
        case "/api/containers/active":
          return Promise.resolve(
            opts.getContainers ? opts.getContainers() : ok([]),
          );
        case "/api/locations":
          return Promise.resolve(
            opts.getLocations ? opts.getLocations() : ok([]),
          );
        case "/api/production":
          return Promise.resolve(opts.getProduction());
        case "/api/money/summary":
          return Promise.resolve(ok({ owed: 0 }));
        case "/api/staff-home-health":
          return Promise.resolve(ok({ dueCount: 0, places: [] }));
        case "/api/jobs":
          return Promise.resolve(ok([]));
        default:
          return Promise.resolve(ok([]));
      }
    });
  }

  const ownerMe = {
    id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    name: "Sam Fielding",
    isOwner: true,
    isTeam: false,
    atBench: false,
    passkeyCount: 1,
    hasPassword: true,
  };

  const staffMe = {
    ...ownerMe,
    id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Alex Green",
    isOwner: false,
  };

  it("refreshes /api/production on desktop owner Record work after a return/save without refetching other heavy lists, and skips it on phones and for staff (fix 9)", async () => {
    setWide(true);
    let stage: "Growing" | "Ready" = "Growing";
    mockHomeApis({ getProduction: () => ok([makeProductionRow(stage)]) });

    mounted.push(
      mount(Home, {
        target: host,
        props: { me: ownerMe, atBench: false, onSignedOut: vi.fn() },
      }),
    );
    await settle(60);

    expect(host.textContent).toContain("Nursery overview");
    expect(host.textContent).toContain("0ready");

    // Record work changes the tray to Ready and returns to Record work (within 5 minutes).
    stage = "Ready";
    apiGetMock.mockClear();
    const recordBtn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Record work"),
    );
    expect(recordBtn).toBeTruthy();
    recordBtn!.click();
    await settle(60);

    const calledPaths = apiGetMock.mock.calls.map((c) => c[0] as string);
    expect(calledPaths).toContain("/api/production");
    expect(calledPaths).not.toContain("/api/containers/active");
    expect(calledPaths).not.toContain("/api/locations");
    expect(calledPaths).not.toContain("/api/purchases");
    expect(calledPaths).not.toContain("/api/seed-stock");
    expect(host.textContent).toContain("1ready");

    // Phone owner does NOT show Overview and must NOT refetch /api/production within 5 minutes.
    unmount(mounted.pop()!);
    setWide(false);
    apiGetMock.mockClear();
    mounted.push(
      mount(Home, {
        target: host,
        props: { me: ownerMe, atBench: false, onSignedOut: vi.fn() },
      }),
    );
    await settle(60);
    apiGetMock.mockClear();
    const phoneRecordBtn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Record",
    );
    expect(phoneRecordBtn).toBeTruthy();
    phoneRecordBtn!.click();
    await settle(60);
    expect(apiGetMock.mock.calls.map((c) => c[0])).not.toContain(
      "/api/production",
    );

    // Desktop staff does NOT show Overview and must NOT refetch /api/production within 5 minutes.
    unmount(mounted.pop()!);
    setWide(true);
    apiGetMock.mockClear();
    mounted.push(
      mount(Home, {
        target: host,
        props: { me: staffMe, atBench: false, onSignedOut: vi.fn() },
      }),
    );
    await settle(60);
    apiGetMock.mockClear();
    const staffRecordBtn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.includes("Record work"),
    );
    expect(staffRecordBtn).toBeTruthy();
    staffRecordBtn!.click();
    await settle(60);
    expect(apiGetMock.mock.calls.map((c) => c[0])).not.toContain(
      "/api/production",
    );
  });

  it("retries a failed refresh immediately on the next open instead of waiting five minutes, and Overview Try again refetches even with old rows on screen (fix 10)", async () => {
    // 1. Failed stock/production refresh on phone must NOT start the 5-minute cooldown.
    setWide(false);
    let failInitial = true;
    mockHomeApis({
      getProduction: () =>
        failInitial ? err500 : ok([makeProductionRow("Ready")]),
      getContainers: () => (failInitial ? err500 : ok([])),
    });

    mounted.push(
      mount(Home, {
        target: host,
        props: { me: ownerMe, atBench: false, onSignedOut: vi.fn() },
      }),
    );
    await settle(60);

    // Server recovers 1 second later; returning to Record work retries immediately.
    failInitial = false;
    apiGetMock.mockClear();
    const phoneRecordBtn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Record",
    );
    phoneRecordBtn!.click();
    await settle(60);

    const retryPaths = apiGetMock.mock.calls.map((c) => c[0] as string);
    expect(retryPaths).toContain("/api/containers/active");
    expect(retryPaths).toContain("/api/production");

    // 2. Overview's own Try again refetches /api/production even when old non-null rows were passed in.
    unmount(mounted.pop()!);
    let moneyFails = true;
    let prodStage: "Growing" | "Ready" = "Ready";
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/money/summary") {
        return Promise.resolve(moneyFails ? err500 : ok({ owed: 0 }));
      }
      if (path === "/api/events/recent") {
        return Promise.resolve(ok([]));
      }
      if (path === "/api/production") {
        return Promise.resolve(ok([makeProductionRow(prodStage)]));
      }
      return Promise.resolve(ok([]));
    });

    mounted.push(
      mount(Overview, {
        target: host,
        props: {
          // Old stale rows already passed by parent while another request fails -> shows Try again.
          production: [makeProductionRow("Growing")],
          onOpen: vi.fn(),
        },
      }),
    );
    await settle(40);
    const tryAgain = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Try again"),
    );
    expect(tryAgain).toBeTruthy();

    moneyFails = false;
    prodStage = "Ready";
    apiGetMock.mockClear();
    tryAgain!.click();
    await settle(40);

    expect(apiGetMock.mock.calls.map((c) => c[0])).toContain("/api/production");
    expect(host.textContent).toContain("1ready");
  });
});
