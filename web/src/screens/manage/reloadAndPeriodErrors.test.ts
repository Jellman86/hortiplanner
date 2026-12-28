// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../../api/client";
import Climate from "./Climate.svelte";
import Lifecycles from "./Lifecycles.svelte";
import Money from "./Money.svelte";
import MoneyFigures from "./MoneyFigures.svelte";
import Register from "./Register.svelte";
import DataAndBackups from "../settings/DataAndBackups.svelte";

/** jsdom has no ResizeObserver, and nothing changes size in these tests. */
class StillResizeObserver implements ResizeObserver {
  constructor(readonly callback: ResizeObserverCallback) {}
  observe() {}
  unobserve() {}
  disconnect() {}
}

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

const sampleRegister = (from: string, to: string, count: number) => ({
  from,
  to,
  operator: {
    nurseryName: "Oakleaf Nursery",
    registrationNumber: "UK-12345",
    authorised: true,
    authorisedUntil: "2027-06-01",
    lastInspectionOn: "2026-01-10",
  },
  issued: Array.from({ length: count }, (_, i) => ({
    id: `iss-${i}`,
    issuedOn: from,
    issuedTo: `Customer ${i + 1}`,
    quantity: 10,
    plantName: "Lavender Hidcote",
    partA: "Lavandula angustifolia",
    partB: "GB-12345",
    partC: "B00001",
    partD: "GB",
    originRule: "Grown in GB",
    activeGrowthConfirmed: true,
    batchId: "batch-1",
    batchCode: "B00001",
  })),
  received: [],
  examinations: [],
  certificateChanges: [],
});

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

describe("Period, filter and reload failures", () => {
  it("Register hides This year figures and shows an error when Last 90 days fails", async () => {
    let calls = 0;
    vi.spyOn(api, "GET").mockImplementation((async (
      url: string,
      opts?: unknown,
    ) => {
      if (url === "/api/inspection-readiness") {
        return ok({
          ready: true,
          registrationOk: true,
          checks: [],
          overdueExaminations: 0,
        });
      }
      if (url === "/api/passport-register") {
        calls += 1;
        const query = (
          opts as { params?: { query?: { from: string; to: string } } }
        )?.params?.query;
        if (calls === 1) {
          return ok(
            sampleRegister(
              query?.from ?? "2026-01-01",
              query?.to ?? "2026-12-25",
              2,
            ),
          );
        }
        return fail500();
      }
      return ok([]);
    }) as never);

    const host = show(Register, { onBack: vi.fn(), onTrace: vi.fn() });

    await waitFor(() => {
      expect(host.textContent).toContain("2 passports in these dates");
    });

    const btn90 = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Last 90 days"),
    )!;
    btn90.click();

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be fetched|try again/i);
      const retry = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Try again"),
      );
      expect(retry).toBeTruthy();
    });

    // Figures from This year must not stay on screen under Last 90 days.
    expect(host.textContent).not.toContain("2 passports in these dates");
    expect(host.textContent).not.toContain("Customer 1");
  });

  it("Climate shows an error and retry when switching history span fails, and warns when background refresh fails", async () => {
    const prevRO = globalThis.ResizeObserver;
    globalThis.ResizeObserver = StillResizeObserver;
    let listCalls = 0;
    let historyCalls = 0;
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/climate") {
        listCalls += 1;
        if (listCalls === 1) {
          return ok([
            {
              locationId: "loc-1",
              place: "Glasshouse 1",
              latest: {
                temperature: 18.5,
                humidity: 62,
                takenAt: new Date().toISOString(),
              },
              today: { lowestTemperature: 14, highestTemperature: 21 },
            },
          ]);
        }
        return fail500();
      }
      if (url === "/api/climate/{locationId}") {
        historyCalls += 1;
        if (historyCalls === 1) {
          return ok({
            locationId: "loc-1",
            since: new Date(Date.now() - 7 * 86400_000).toISOString(),
            hours: [
              {
                hour: new Date().toISOString(),
                temperature: 18.5,
                lowestTemperature: 17,
                highestTemperature: 19,
                humidity: 62,
              },
            ],
          });
        }
        return fail500();
      }
      return ok([]);
    }) as never);

    const host = show(Climate, { onBack: vi.fn() });

    await waitFor(() => {
      expect(host.textContent).toContain("Glasshouse 1");
    });

    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be loaded|out of date/i);
      const retry = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Try again"),
      );
      expect(retry).toBeTruthy();
    });
    expect(host.textContent).toContain("Glasshouse 1");

    const placeBtn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Glasshouse 1"),
    )!;
    placeBtn.click();

    await waitFor(() => {
      expect(host.textContent).toContain("Temperature");
    });

    const btn31 = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("31 days"),
    )!;
    btn31.click();

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be loaded|try again/i);
      const retry = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Try again"),
      );
      expect(retry).toBeTruthy();
    });
    expect(host.textContent).not.toContain("Temperature");
    globalThis.ResizeObserver = prevRO;
  });

  it("Item 11: Climate 3-minute refresh does not refetch an open chart's history and shows a reload error on the open chart", async () => {
    const prevRO = globalThis.ResizeObserver;
    globalThis.ResizeObserver = StillResizeObserver;
    let listCalls = 0;
    let historyCalls = 0;
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/climate") {
        listCalls += 1;
        if (listCalls === 1) {
          return ok([
            {
              locationId: "loc-1",
              place: "Glasshouse 1",
              latest: {
                temperature: 18.5,
                humidity: 62,
                takenAt: new Date().toISOString(),
              },
              today: { lowestTemperature: 14, highestTemperature: 21 },
            },
          ]);
        }
        return fail500();
      }
      if (url === "/api/climate/{locationId}") {
        historyCalls += 1;
        return ok({
          locationId: "loc-1",
          since: new Date(Date.now() - 7 * 86400_000).toISOString(),
          hours: [
            {
              hour: new Date().toISOString(),
              temperature: 18.5,
              lowestTemperature: 17,
              highestTemperature: 19,
              humidity: 62,
            },
          ],
        });
      }
      return ok([]);
    }) as never);

    const host = show(Climate, { onBack: vi.fn() });
    await waitFor(() => expect(host.textContent).toContain("Glasshouse 1"));

    Array.from(host.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Glasshouse 1"))!
      .click();
    await waitFor(() => expect(host.textContent).toContain("Temperature"));
    expect(historyCalls).toBe(1);

    // Trigger background refresh while the chart is open (same as the 3-minute timer).
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));

    await waitFor(() => {
      expect(listCalls).toBeGreaterThanOrEqual(2);
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't be loaded|out of date/i,
      );
    });
    // The periodic refresh must NOT refetch the open chart's history.
    expect(historyCalls).toBe(1);
    globalThis.ResizeObserver = prevRO;
  });

  it("Item 11: DataAndBackups shows a reload error with Try again when a reload fails", async () => {
    let calls = 0;
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/backups/status") {
        calls += 1;
        if (calls === 1) {
          return ok({
            known: true,
            healthy: true,
            lastDumpAt: new Date().toISOString(),
            lastTransferAt: new Date().toISOString(),
          });
        }
        return fail500();
      }
      if (url === "/api/demo") {
        return ok({ available: true, canClear: true });
      }
      return ok([]);
    }) as never);
    vi.spyOn(api, "POST").mockResolvedValue(ok({}) as never);

    const host = show(DataAndBackups, { onBack: vi.fn() });
    await waitFor(() =>
      expect(host.textContent).toContain("Backups are running."),
    );

    Array.from(host.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Load example data"))!
      .click();

    await waitFor(() => {
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't be loaded|out of date/i,
      );
      expect(
        Array.from(host.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Try again"),
        ),
      ).toBe(true);
    });
  });

  it("Lifecycles hides active-only rows and shows an error when Include finished or Sold fails", async () => {
    let calls = 0;
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/locations") return ok([]);
      if (url === "/api/lifecycles") {
        calls += 1;
        if (calls === 1) {
          return ok([
            {
              kind: "batch",
              id: "b-1",
              title: "Lavender Hidcote",
              variety: "Hidcote",
              stage: "Growing",
              growingNow: 40,
              germinatedTotal: 40,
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
        return fail500();
      }
      return ok([]);
    }) as never);

    const host = show(Lifecycles, {
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
      onOpenTray: vi.fn(),
    });

    await waitFor(() => {
      expect(host.textContent).toContain("Lavender Hidcote");
    });

    const btnFinished = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Include finished"),
    )!;
    btnFinished.click();

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be loaded|try again/i);
      const retry = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Try again"),
      );
      expect(retry).toBeTruthy();
    });
    expect(host.textContent).not.toContain("Lavender Hidcote");
  });

  it("MoneyFigures hides This year figures and shows an error when switching to Last year fails", async () => {
    let calls = 0;
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/figures/money") {
        calls += 1;
        if (calls === 1) {
          return ok({
            counts: "WithVat",
            vatRegistered: false,
            unanswered: 0,
            notKnown: 0,
            till: { taken: 0, days: 0 },
            totals: {
              taken: { withVat: 120, beforeVat: 120 },
              spent: { withVat: 40, beforeVat: 40 },
              made: { withVat: 80, beforeVat: 80 },
              lostValue: { withVat: 0, beforeVat: 0 },
              complete: true,
            },
            plants: [
              {
                plantId: "p-1",
                commonName: "Rosemary",
                variety: null,
                batches: 1,
                sold: 20,
                takings: { withVat: 120, beforeVat: 120 },
                cost: { withVat: 40, beforeVat: 40 },
                profit: { withVat: 80, beforeVat: 80 },
                each: { withVat: 2, beforeVat: 2 },
                lostValue: { withVat: 0, beforeVat: 0 },
                complete: true,
                unbatched: false,
              },
            ],
            byYear: [],
            bySupplier: [],
          });
        }
        return fail500();
      }
      return ok([]);
    }) as never);

    const host = show(MoneyFigures, { onCosts: vi.fn() });

    await waitFor(() => {
      expect(host.textContent).toContain("Rosemary");
    });

    const btnLastYear = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Started last year"),
    )!;
    btnLastYear.click();

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be loaded/i);
      const retry = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Try again"),
      );
      expect(retry).toBeTruthy();
    });
    expect(host.textContent).not.toContain("Rosemary");
  });

  it("Money tells the person when a reload fails after saving and older data stays on screen", async () => {
    let summaryCalls = 0;
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/money/takings") {
        return ok([
          { id: "t-1", takenOn: "2026-12-20", amount: 55, notes: "Farm gate" },
        ]);
      }
      if (url === "/api/money/summary") {
        summaryCalls += 1;
        if (summaryCalls === 1) {
          return ok({
            vatRegistered: false,
            owed: 0,
            unpaidInvoices: 0,
            unpaidBills: 0,
            owedToSuppliers: 0,
            months: [],
            spendingMix: [],
          });
        }
        return fail500();
      }
      return ok([]);
    }) as never);
    vi.spyOn(api, "POST").mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 201 }),
    } as never);

    const host = show(Money, { onBack: vi.fn() });

    await waitFor(() => {
      expect(host.textContent).toContain("Farm gate");
    });

    const addBtn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Add a day's takings"),
    )!;
    addBtn.click();
    flushSync();

    const amountInput = host.querySelector(
      'input[inputmode="decimal"]',
    ) as HTMLInputElement;
    amountInput.value = "25";
    amountInput.dispatchEvent(new Event("input", { bubbles: true }));
    amountInput
      .closest("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be loaded|out of date/i);
      const retry = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Try again"),
      );
      expect(retry).toBeTruthy();
    });
    expect(host.textContent).toContain("Farm gate");
  });
});
