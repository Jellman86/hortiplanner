// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Climate from "./Climate.svelte";
import Consignments from "./Consignments.svelte";
import Consumables from "./Consumables.svelte";
import Customers from "./Customers.svelte";
import Figures from "./Figures.svelte";
import Invoices from "./Invoices.svelte";
import Jobs from "./Jobs.svelte";
import Money from "./Money.svelte";
import MoneyFigures from "./MoneyFigures.svelte";
import MotherPlants from "./MotherPlants.svelte";
import PotSizes from "./PotSizes.svelte";
import Purchases from "./Purchases.svelte";
import Register from "./Register.svelte";
import SeedStock from "./SeedStock.svelte";
import Suppliers from "./Suppliers.svelte";
import Trace from "./Trace.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    DELETE: (...args: unknown[]) => apiDeleteMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

const err500 = {
  data: undefined,
  response: new Response("Internal Server Error", { status: 500 }),
};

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
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  flushSync();
}

function hasButton(label: string | RegExp) {
  return Array.from(host.querySelectorAll("button")).some((button) => {
    const text = button.textContent?.trim() ?? "";
    return typeof label === "string" ? text === label : label.test(text);
  });
}

function assertErrorWithRetry(
  forbiddenTexts: string[],
  forbiddenButtons: (string | RegExp)[],
) {
  const alert = host.querySelector("[role='alert']");
  expect(alert?.textContent ?? "").toMatch(/couldn't|could not/i);
  expect(hasButton(/Try again/)).toBe(true);
  const full = host.textContent ?? "";
  for (const bad of forbiddenTexts) {
    expect(full).not.toContain(bad);
  }
  for (const btn of forbiddenButtons) {
    expect(hasButton(btn)).toBe(false);
  }
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  apiGetMock.mockResolvedValue(err500);
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("OWN-2: Management screens show error + Try again and prevent misleading empty states or saves on 500", () => {
  it("Purchases", async () => {
    render(Purchases, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(
      ["Nothing is owed to suppliers", "No purchases yet"],
      [/Add a supplier invoice/],
    );
  });

  it("Money", async () => {
    render(Money, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(
      ["No takings have been entered yet", "Working out the figures"],
      [/Enter takings/, /Save takings/],
    );
  });

  it("MoneyFigures", async () => {
    render(MoneyFigures, { onCosts: vi.fn() });
    await settle();
    assertErrorWithRetry(["Working out the figures"], []);
  });

  it("Invoices (load 500)", async () => {
    render(Invoices, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(["No invoices yet"], [/New trade invoice/]);
  });

  it("Invoices (setPaid 500 shows an error instead of doing nothing)", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/invoices") {
        return Promise.resolve({
          data: [
            {
              id: "inv-1",
              number: 1,
              issuedOn: "2026-04-01",
              dueOn: "2026-05-01",
              customerId: "cust-1",
              customerName: "Green Ltd",
              total: 120,
              paidOn: null,
              kind: "Invoice",
              credited: false,
              creditsInvoiceId: null,
            },
          ],
          response: new Response("[]", { status: 200 }),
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
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });
    apiPostMock.mockResolvedValueOnce(err500);

    render(Invoices, { onBack: vi.fn() });
    await settle();

    const markPaid = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Mark paid"),
    );
    expect(markPaid).toBeTruthy();
    markPaid!.click();
    await settle();

    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
  });

  it("Customers", async () => {
    render(Customers, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(
      ["No customers yet", "haven't added any customers"],
      [/Add this customer/, /Save customer/, /Add a customer/],
    );
  });

  it("Consignments", async () => {
    render(Consignments, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(
      ["No consignments", "haven't recorded any"],
      [/New consignment/],
    );
  });

  it("Suppliers", async () => {
    render(Suppliers, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(
      ["No suppliers yet", "haven't added any suppliers"],
      [/Add a supplier/],
    );
  });

  it("SeedStock", async () => {
    render(SeedStock, { onBack: vi.fn(), isOwner: true });
    await settle();
    assertErrorWithRetry(
      ["No seed packets", "no seed packets", "haven't added"],
      [/Add seed packet/],
    );
  });

  it("PotSizes", async () => {
    render(PotSizes, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(
      ["No pot sizes yet"],
      [/Add this pot size/, /Add a pot size/],
    );
  });

  it("MotherPlants", async () => {
    render(MotherPlants, { onBack: vi.fn(), onTrace: vi.fn() });
    await settle();
    assertErrorWithRetry(["No mother plants yet"], [/Add a mother plant/]);
  });

  it("Jobs", async () => {
    render(Jobs, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(["No jobs yet"], [/Add a job/]);
  });

  it("Climate", async () => {
    render(Climate, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(
      ["There are no sensors yet", "haven't set up any sensors"],
      [],
    );
  });

  it("Figures", async () => {
    render(Figures, { onBack: vi.fn(), onCosts: vi.fn() });
    await settle();
    assertErrorWithRetry(["There are no growing figures yet"], []);
  });

  it("Trace", async () => {
    render(Trace, { onBack: vi.fn(), onOpenTray: vi.fn() });
    await settle();
    assertErrorWithRetry(["No batches"], []);
  });

  it("Register", async () => {
    render(Register, { onBack: vi.fn(), onNursery: vi.fn() });
    await settle();
    assertErrorWithRetry(["No passports"], []);
  });

  it("Consumables", async () => {
    render(Consumables, {
      onBack: vi.fn(),
      onOpenPurchase: vi.fn(),
      onPurchases: vi.fn(),
    });
    await settle();
    assertErrorWithRetry(["haven’t added any supplies yet"], [/Add to stock/]);
  });
});
