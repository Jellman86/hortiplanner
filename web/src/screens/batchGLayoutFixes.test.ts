// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { apiGetMock, apiDeleteMock } = vi.hoisted(() => ({
  apiGetMock: vi.fn(),
  apiDeleteMock: vi.fn(),
}));

vi.mock("../api/client", () => ({
  api: {
    GET: apiGetMock,
    POST: vi.fn(),
    PUT: vi.fn(),
    PATCH: vi.fn(),
    DELETE: apiDeleteMock,
  },
}));

import Production from "./Production.svelte";
import Consumables from "./manage/Consumables.svelte";
import Customers from "./manage/Customers.svelte";
import Invoices from "./manage/Invoices.svelte";
import Lifecycles from "./manage/Lifecycles.svelte";
import Money from "./manage/Money.svelte";
import MoneyFigures from "./manage/MoneyFigures.svelte";
import Purchases from "./manage/Purchases.svelte";
import SeedStock from "./manage/SeedStock.svelte";
import WhereWeStand from "./manage/WhereWeStand.svelte";
import EmailSettings from "./settings/EmailSettings.svelte";
import LabelCanvasEditor from "./settings/LabelCanvasEditor.svelte";
import Printers from "./settings/Printers.svelte";
import Lose from "./work/Lose.svelte";
import type { Schemas } from "../lib/types";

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
  apiDeleteMock.mockReset();
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockReturnValue({
      matches: true,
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

describe("Batch G layout and control fixes", () => {
  it("draws header action buttons in place (disabled) from first render while loading", () => {
    // Hold every API request pending so we inspect the initial loading frame.
    const never = new Promise(() => {});
    apiGetMock.mockReturnValue(never);

    const cases: Array<{
      name: string;
      mountIt: (target: HTMLDivElement) => Record<string, unknown>;
      expectedButtons: string[];
    }> = [
      {
        name: "Lifecycles",
        mountIt: (target) =>
          mount(Lifecycles, {
            target,
            props: {
              isOwner: true,
              onBack: vi.fn(),
              onOpenTray: vi.fn(),
              onOpenTrays: vi.fn(),
              onOpenTrace: vi.fn(),
              onOpenPurchase: vi.fn(),
              onOpenSeedStockList: vi.fn(),
              onStartBatch: vi.fn(),
              onAsk: vi.fn(),
            },
          }),
        expectedButtons: ["Add invoice or seed"],
      },
      {
        name: "Production",
        mountIt: (target) =>
          mount(Production, {
            target,
            props: {
              onOpen: vi.fn(),
              onNewBatch: vi.fn(),
              onLabels: vi.fn(),
              onBack: vi.fn(),
            },
          }),
        expectedButtons: ["Start a new batch", "Choose several"],
      },
      {
        name: "SeedStock",
        mountIt: (target) =>
          mount(SeedStock, {
            target,
            props: {
              isOwner: true,
              onBack: vi.fn(),
              onOpenLifecycle: vi.fn(),
              onOpenPlant: vi.fn(),
              onStartBatch: vi.fn(),
              onAsk: vi.fn(),
            },
          }),
        expectedButtons: ["Add seed packet"],
      },
      {
        name: "Printers",
        mountIt: (target) =>
          mount(Printers, {
            target,
            props: {
              onBack: vi.fn(),
              onLabels: vi.fn(),
              onLabelRolls: vi.fn(),
              onAdjust: vi.fn(),
            },
          }),
        expectedButtons: ["Set up a printer"],
      },
      {
        name: "Invoices",
        mountIt: (target) =>
          mount(Invoices, {
            target,
            props: {
              onBack: vi.fn(),
              onCustomers: vi.fn(),
              onNurseryDetails: vi.fn(),
              onConsignment: vi.fn(),
            },
          }),
        expectedButtons: ["New trade invoice"],
      },
      {
        name: "Money",
        mountIt: (target) =>
          mount(Money, {
            target,
            props: {
              onBack: vi.fn(),
              onAsk: vi.fn(),
              onPurchases: vi.fn(),
              onInvoices: vi.fn(),
            },
          }),
        expectedButtons: ["Add a day's takings"],
      },
      {
        name: "Customers",
        mountIt: (target) =>
          mount(Customers, { target, props: { onBack: vi.fn() } }),
        expectedButtons: ["Add a customer"],
      },
      {
        name: "Purchases",
        mountIt: (target) =>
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
        expectedButtons: ["Add a supplier invoice"],
      },
    ];

    for (const c of cases) {
      const target = makeHost();
      mounted.push(c.mountIt(target));
      flushSync();

      for (const label of c.expectedButtons) {
        const btn = Array.from(target.querySelectorAll("button")).find((b) =>
          b.textContent?.includes(label),
        );
        expect(
          btn,
          `${c.name} should render "${label}" before load`,
        ).toBeTruthy();
        expect(
          btn?.disabled,
          `${c.name} "${label}" should be disabled until loaded`,
        ).toBe(true);
      }

      unmount(mounted.pop()!);
      target.remove();
    }
  });

  it("LabelCanvasEditor uses a generic nursery placeholder and accessible field list controls", () => {
    const onReorder = vi.fn();
    const onToggleField = vi.fn();
    const target = makeHost();
    mounted.push(
      mount(LabelCanvasEditor, {
        target,
        props: {
          kind: "PlantLabel",
          labelTitle: "Plant label",
          style: {
            layout: "Standard",
            widthMm: 98,
            heightMm: 25,
            unprintableLeftMm: 2,
            unprintableRightMm: 25,
            unprintableTopMm: 2,
            unprintableBottomMm: 2,
            showBotanical: true,
            showCare: false,
            showPrice: true,
            showNurseryName: true,
            showLogo: false,
            fieldOrder: ["plant", "botanical", "price", "nursery"],
          },
          size: { width: 98, height: 25 },
          margins: { left: 2, right: 2, top: 2, bottom: 2 },
          reorderableFields: ["plant", "botanical", "price", "nursery"],
          fieldOrder: ["plant", "botanical", "price", "nursery"],
          nurseryName: "",
          onReorder,
          onToggleField,
        },
      }),
    );
    flushSync();

    expect(target.textContent).toContain("Your nursery name");
    expect(target.textContent).toContain("Items on this label, top to bottom");

    // A tick keeps one name whether the line is on the label or not, and the plant's own name can't be taken off.
    const showBotanical = target.querySelector<HTMLInputElement>(
      'input[type="checkbox"][aria-label="Show Latin name"]',
    );
    expect(showBotanical?.checked).toBe(true);
    const showPlant = target.querySelector<HTMLInputElement>(
      'input[type="checkbox"][aria-label="Show Plant name"]',
    );
    expect([showPlant?.checked, showPlant?.disabled]).toEqual([true, true]);
    showBotanical!.click();
    expect(onToggleField).toHaveBeenCalledWith("botanical", false);

    const moveBotanicalUp = target.querySelector<HTMLButtonElement>(
      'button[aria-label="Move Latin name up"]',
    );
    expect(moveBotanicalUp).toBeTruthy();
    moveBotanicalUp!.click();
    expect(onReorder).toHaveBeenCalledWith([
      "botanical",
      "plant",
      "price",
      "nursery",
    ]);
  });

  it("Lose hides Didn't germinate once a tray has passed Sown", () => {
    const baseContainer = (
      stage: Schemas["ContainerResponse"]["stage"],
    ): Schemas["ContainerResponse"] => ({
      id: "c-1",
      labelCode: "C000001",
      kind: "Tray",
      contents: [
        {
          batchId: "b-1",
          traceabilityCode: "B000001",
          plantId: "p-1",
          commonName: "Foxglove",
          variety: null,
          quantity: 20,
          source: "SeedLot",
          notCounted: false,
          rough: false,
          costMissing: false,
          missingReceivedPassport: false,
          purpose: "ForSale",
          sownOriginally: null,
        },
      ],
      locationId: null,
      locationName: "Greenhouse 1, Bench A",
      potSizeId: null,
      potSizeName: null,
      stage,
      stageSince: "2026-11-10T09:00:00Z",
      startedAt: "2026-11-01T09:00:00Z",
    });

    const sownHost = makeHost();
    mounted.push(
      mount(Lose, {
        target: sownHost,
        props: {
          container: baseContainer("Sown"),
          onDone: vi.fn(),
          onCancel: vi.fn(),
        },
      }),
    );
    flushSync();
    expect(sownHost.textContent).toContain("Didn't germinate");
    unmount(mounted.pop()!);
    sownHost.remove();

    const growingHost = makeHost();
    mounted.push(
      mount(Lose, {
        target: growingHost,
        props: {
          container: baseContainer("Germinated"),
          onDone: vi.fn(),
          onCancel: vi.fn(),
        },
      }),
    );
    flushSync();
    expect(growingHost.textContent).not.toContain("Didn't germinate");
  });

  it("Consumables hides Stop using behind More and confirms before archiving", async () => {
    apiGetMock.mockResolvedValue({
      data: [
        {
          id: "con-1",
          name: "Peat-free compost",
          unit: "litres",
          quantity: 100,
          estimated: false,
          needsCount: false,
          archived: false,
          source: null,
        },
      ],
      response: new Response("[]", { status: 200 }),
    });
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);

    const target = makeHost();
    mounted.push(
      mount(Consumables, {
        target,
        props: {
          onBack: vi.fn(),
          onOpenPurchase: vi.fn(),
          onPurchases: vi.fn(),
        },
      }),
    );
    await settle();

    // Stop using is tucked behind More, not sitting beside Count.
    expect(
      Array.from(target.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Stop using"),
      ),
    ).toBeUndefined();
    const moreBtn = target.querySelector<HTMLButtonElement>(
      'button[aria-label="More options for Peat-free compost"]',
    );
    expect(moreBtn).toBeTruthy();
    moreBtn!.click();
    flushSync();

    const stopBtn = Array.from(target.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Stop using"),
    );
    expect(stopBtn).toBeTruthy();
    stopBtn!.click();
    await settle();

    expect(confirmSpy).toHaveBeenCalledOnce();
    expect(apiDeleteMock).not.toHaveBeenCalled();
  });

  it("MoneyFigures combines primary and secondary VAT cost into one Cost column on desktop", async () => {
    apiGetMock.mockResolvedValue({
      data: {
        counts: "WithVat",
        vatRegistered: true,
        totals: {
          taken: { withVat: 120, beforeVat: 120 },
          spent: { withVat: 60, beforeVat: 50 },
          made: { withVat: 60, beforeVat: 70 },
          lost: { withVat: 6, beforeVat: 5 },
          complete: true,
        },
        unanswered: 0,
        notKnown: 0,
        plants: [
          {
            plantId: "p-1",
            commonName: "Foxglove",
            variety: null,
            batches: 1,
            sold: 20,
            takings: { withVat: 120, beforeVat: 120 },
            unbatched: null,
            cost: { withVat: 60, beforeVat: 50 },
            complete: true,
            profit: { withVat: 60, beforeVat: 70 },
            each: { withVat: 2.4, beforeVat: 2.0 },
            lostValue: { withVat: 6, beforeVat: 5 },
          },
        ],
        byYear: [],
        bySupplier: [],
        till: { taken: 0, fromTrays: { withVat: 0, beforeVat: 0 } },
      },
      response: new Response("{}", { status: 200 }),
    });

    const target = makeHost();
    mounted.push(mount(MoneyFigures, { target, props: { onCosts: vi.fn() } }));
    await settle();

    const headers = Array.from(
      target.querySelectorAll(".wide-only thead th"),
    ).map((th) => th.textContent?.trim() ?? "");
    expect(headers).toHaveLength(8);
    expect(headers.some((h) => h.includes("Lost plants had cost"))).toBe(true);
    expect(target.querySelector(".wide-only tbody")?.textContent).toMatch(
      /ex VAT\s+£50\.00/,
    );
  });

  const placeholdersIn = (host: HTMLElement) =>
    Array.from(
      host.querySelectorAll<HTMLInputElement>("input[placeholder]"),
      (input) => input.placeholder,
    );
  const addressesIn = (placeholders: string[]) =>
    placeholders.join(" ").match(/[^\s,]+@[^\s,]+/g) ?? [];

  it("EmailSettings and WhereWeStand only suggest made-up addresses", async () => {
    apiGetMock.mockImplementation((path: string) =>
      Promise.resolve({
        data:
          path === "/api/settings/email"
            ? {
                smtpHost: "",
                smtpPort: 587,
                smtpSecurity: "StartTls",
                smtpUsername: "",
                hasPassword: false,
                fromAddress: "",
                fromName: "",
                configured: false,
                usingEnvironmentFallback: false,
                disabledByEnvironment: false,
                digestEnabled: false,
                digestFrequency: "Weekly",
                digestRecipients: "",
                lastDigestSentAt: null,
                recentDeliveries: [],
                knownRecipients: [],
              }
            : {
                checkedAt: "2026-12-27T07:00:00Z",
                needsDoingToday: [],
                comingUp: [],
                goodPractice: [],
                declarations: [],
                pastGaps: [],
                activeHolds: [],
              },
        response: new Response("{}", { status: 200 }),
      }),
    );

    const emailHost = makeHost();
    mounted.push(
      mount(EmailSettings, { target: emailHost, props: { onBack: vi.fn() } }),
    );
    await settle();
    const emailPlaceholders = placeholdersIn(emailHost);
    expect(emailPlaceholders).toContain("Your nursery name");
    expect(addressesIn(emailPlaceholders)).not.toHaveLength(0);
    for (const address of addressesIn(emailPlaceholders))
      expect(address).toMatch(/@example\.com$/);
    unmount(mounted.pop()!);
    emailHost.remove();

    const wwsHost = makeHost();
    mounted.push(
      mount(WhereWeStand, { target: wwsHost, props: { onBack: vi.fn() } }),
    );
    await settle();
    Array.from(wwsHost.querySelectorAll("button"))
      .find((button) => button.textContent?.trim() === "Email this checklist")!
      .click();
    await settle();
    const wwsPlaceholders = placeholdersIn(wwsHost);
    expect(wwsPlaceholders).toContain("e.g. Sam");
    expect(addressesIn(wwsPlaceholders)).not.toHaveLength(0);
    for (const address of addressesIn(wwsPlaceholders))
      expect(address).toMatch(/@example\.com$/);
  });
});
