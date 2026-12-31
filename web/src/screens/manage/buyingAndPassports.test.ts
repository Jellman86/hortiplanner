// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addDays, isoDay } from "../../lib/days";
import CertificateCorrection from "./CertificateCorrection.svelte";
import Consignments from "./Consignments.svelte";
import PurchaseDetail from "./PurchaseDetail.svelte";

const get = vi.fn();
const post = vi.fn();
vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => get(...args),
    POST: (...args: unknown[]) => post(...args),
  },
}));
vi.mock("../../lib/features.svelte", () => ({ isOn: () => true }));

const ok = (data: unknown) => ({
  data,
  response: new Response(null, { status: 200 }),
});

let host: HTMLDivElement;
let mounted: Record<string, unknown> | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function show(Component: any, props: Record<string, unknown>) {
  mounted = mount(Component, { target: host, props });
  await settle();
}

async function settle() {
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
  }
}

const words = (element: Element) =>
  (element.textContent ?? "").replace(/\s+/g, " ").trim();

const buttons = (root: ParentNode = host) =>
  [...root.querySelectorAll("button")].map(words);

async function press(name: string, root: ParentNode = host) {
  const button = [...root.querySelectorAll("button")].find(
    (one) => words(one) === name || one.getAttribute("aria-label") === name,
  );
  expect(button, `a button called ${name}`).toBeTruthy();
  button!.click();
  await settle();
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  get.mockResolvedValue(ok([]));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  if (mounted) void unmount(mounted);
  mounted = null;
  host.remove();
});

describe("the items on a supplier invoice", () => {
  const line = (id: string, extra: Record<string, unknown>) => ({
    id,
    description: id,
    quantity: 2,
    netCost: 10,
    vat: 2,
    batchCount: 0,
    notForNursery: false,
    seedStockId: null,
    ...extra,
  });

  const invoice = {
    id: "p-1",
    supplierId: "s-1",
    supplierName: "Example Seeds Ltd",
    purchasedOn: "2026-04-01",
    reference: "EX-1",
    notes: null,
    paidOn: null,
    voided: false,
    netTotal: 40,
    vatTotal: 8,
    receiptIds: [],
    receipts: [],
    lines: [
      line("Tomato seed", { kind: "Seed", seedStockId: "held" }),
      line("Pepper seed", { kind: "Seed", seedStockId: "sown" }),
      line("Lavender plugs", { kind: "Plants" }),
      line("Compost", { kind: "Sundries" }),
    ],
  };

  const seed = (id: string, lineId: string, status: string) => ({
    id,
    purchaseLineId: lineId,
    description: lineId,
    status,
    unit: "Packets",
    initialAmount: 2,
    remainingAmount: status === "Held" ? 2 : 0,
  });

  it("have one button for the likely next step, with the rest under More", async () => {
    get.mockImplementation((path: string) =>
      Promise.resolve(
        ok(
          path === "/api/seed-stock"
            ? [
                seed("held", "Tomato seed", "Held"),
                seed("sown", "Pepper seed", "Sown"),
              ]
            : [],
        ),
      ),
    );
    const onStartBatch = vi.fn();
    await show(PurchaseDetail, {
      purchase: invoice,
      onBack: vi.fn(),
      onEdit: vi.fn(),
      onSetPaid: vi.fn(),
      onAddReceipt: vi.fn(),
      onReadReceipt: vi.fn(),
      onRemoveReceipt: vi.fn(),
      onVoid: vi.fn(),
      onStartBatch,
      onOpenSeedStock: vi.fn(),
      onOpenLifecycle: vi.fn(),
    });

    const lines = [...host.querySelectorAll(".detail-line")];
    expect(lines.map((one) => buttons(one))).toEqual([
      ["Sow from this", "More"],
      ["Seed store", "More"],
      ["Start a batch", "More"],
      ["Add to Consumables", "More"],
    ]);

    await press("More options for Tomato seed");
    expect(buttons(lines[0])).toEqual([
      "Sow from this",
      "More",
      "Seed store",
      "See history",
      "Not for the nursery",
    ]);

    await press("More options for Compost");
    expect(buttons(lines[0])).toHaveLength(2);
    expect(buttons(lines[3])).toEqual([
      "Add to Consumables",
      "More",
      "Add to Pot sizes",
      "Not for the nursery",
    ]);

    await press("Sow from this", lines[0]);
    expect(onStartBatch).toHaveBeenCalledOnce();
  });
});

describe("correcting a phytosanitary certificate", () => {
  const props = () => ({
    number: "EX-100",
    date: "2026-11-01",
    batchId: "b-1",
    onSaved: vi.fn(),
  });

  async function giveReason() {
    const reason = [...host.querySelectorAll("input")].at(-1)!;
    reason.value = "Wrong batch";
    reason.dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
  }

  it("asks before it removes one", async () => {
    const answer = vi.fn(() => false);
    vi.stubGlobal("confirm", answer);
    post.mockResolvedValue(ok(null));
    await show(CertificateCorrection, props());
    await press("Correct this certificate");
    await giveReason();

    await press("Remove this certificate");
    expect(answer).toHaveBeenCalledOnce();
    expect(post).not.toHaveBeenCalled();

    answer.mockReturnValue(true);
    await press("Remove this certificate");
    expect(post).toHaveBeenCalledOnce();
    expect(post.mock.calls[0][1].body).toEqual({
      action: "RemovePhytosanitaryCertificate",
      note: "Wrong batch",
    });
  });

  it("says nothing has changed rather than leaving Save greyed out", async () => {
    await show(CertificateCorrection, props());
    await press("Correct this certificate");
    await giveReason();
    host
      .querySelector("form")!
      .dispatchEvent(
        new SubmitEvent("submit", { bubbles: true, cancelable: true }),
      );
    await settle();
    expect(words(host.querySelector("[role=alert]")!)).toBe(
      "Nothing has changed.",
    );
    expect(post).not.toHaveBeenCalled();
  });
});

describe("the list of consignments", () => {
  it("marks where each one's passports stand", async () => {
    const today = isoDay(new Date());
    const row = (number: number, extra: Record<string, unknown>) => ({
      id: `c-${number}`,
      number,
      sentTo: "Example Garden Centre",
      kind: "Business",
      sentOn: today,
      packages: 1,
      packagesPassported: 0,
      passportNeeded: true,
      latePassportActionDate: null,
      neverSentOn: null,
      ...extra,
    });
    get.mockImplementation((path: string) =>
      Promise.resolve(
        ok(
          path === "/api/consignments"
            ? [
                row(1, { sentOn: addDays(today, -3) }),
                row(2, {}),
                row(3, { packagesPassported: 1 }),
                row(4, { passportNeeded: false, kind: "InPerson" }),
              ]
            : [],
        ),
      ),
    );
    await show(Consignments, { onBack: vi.fn() });

    const pills = [...host.querySelectorAll(".place-row")].map((one) => {
      const pill = one.querySelector(".status-pill");
      return pill && [pill.classList[1], words(pill)];
    });
    expect(pills).toEqual([
      ["warning", "Went without a passport"],
      ["neutral", "1 passport to issue"],
      ["ok", "Passports issued"],
      null,
    ]);
  });
});
