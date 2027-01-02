// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  mergeTreatmentChoices,
  rememberedTreatmentChoices,
  rememberTreatmentUsed,
} from "../lib/offline";
import { buildSeedItemPlantDraft } from "../lib/plantCreation";
import Production from "./Production.svelte";
import Invoices from "./manage/Invoices.svelte";
import PurchaseDetail from "./manage/PurchaseDetail.svelte";
import SeedStock from "./manage/SeedStock.svelte";
import NurseryDetails from "./settings/NurseryDetails.svelte";
import BenchHealthList from "./work/BenchHealthList.svelte";
import ManyTrays from "./work/ManyTrays.svelte";
import StartBatch from "./work/StartBatch.svelte";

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

async function settle() {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  flushSync();
}

function findButton(label: string | RegExp, root: ParentNode = host) {
  return Array.from(root.querySelectorAll("button")).find((button) => {
    const text = button.textContent?.trim() ?? "";
    const aria = button.getAttribute("aria-label") ?? "";
    return typeof label === "string"
      ? text === label || aria === label
      : label.test(text) || label.test(aria);
  });
}

function setInputValue(input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  flushSync();
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, "", "/");
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  submitMock.mockReset();
  undoMock.mockReset();

  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
    };
  }
  if (!HTMLElement.prototype.scrollIntoView) {
    HTMLElement.prototype.scrollIntoView = vi.fn();
  }
});

afterEach(() => {
  while (mounted.length > 0) {
    const inst = mounted.pop();
    if (inst) unmount(inst);
  }
  host.remove();
  vi.restoreAllMocks();
});

describe("Daily nursery recording and trade invoice workflows", () => {
  it("remembers and merges previously used treatment products, doses and areas in ManyTrays", async () => {
    rememberTreatmentUsed({
      product: "SB Plant Invigorator",
      dose: "10ml per litre",
      area: "Tunnel 1",
    });

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/treatments/choices") {
        return Promise.resolve({
          data: {
            products: ["Neem oil", "SB Plant Invigorator"],
            doses: ["5ml per litre"],
            areas: ["Greenhouse 1"],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    submitMock.mockResolvedValue({ kind: "stored", eventId: "ev-treat-1" });
    const onDone = vi.fn();

    render(ManyTrays, {
      trays: [
        {
          id: "c-1",
          labelCode: "C000101",
          sown: false,
          forSale: true,
        },
      ],
      startWith: "treat",
      suggestedAreas: ["Greenhouse 1, Bench 1"],
      onDone,
      onLabels: vi.fn(),
      onClear: vi.fn(),
      onKeepOnly: vi.fn(),
    });
    await settle();

    // Expand from the collapsed Next bar into the treatment form.
    findButton("Next")?.click();
    await settle();

    // Offers both server and remembered product/dose/area choices.
    expect(findButton("Neem oil")).toBeTruthy();
    expect(findButton("SB Plant Invigorator")).toBeTruthy();
    expect(findButton("5ml per litre")).toBeTruthy();
    expect(findButton("10ml per litre")).toBeTruthy();
    expect(findButton("Greenhouse 1, Bench 1")).toBeTruthy();

    // Tap product, dose and area choices instead of retyping.
    findButton("Neem oil")?.click();
    flushSync();
    findButton("5ml per litre")?.click();
    flushSync();
    findButton("Greenhouse 1, Bench 1")?.click();
    flushSync();

    findButton("Record treatment")?.click();
    await settle();

    expect(onDone).toHaveBeenCalledTimes(1);
    const saved = rememberedTreatmentChoices();
    expect(saved.products[0]).toBe("Neem oil");
    expect(saved.doses[0]).toBe("5ml per litre");
    expect(saved.areas[0]).toBe("Greenhouse 1, Bench 1");

    const merged = mergeTreatmentChoices(
      { products: ["Nemasys"], doses: [], areas: [] },
      saved,
    );
    expect(merged.products.slice(0, 2)).toEqual(["Nemasys", "Neem oil"]);
  });

  it("lets Treatment mode pick trays by scanning a tray/place QR code or tapping a bench chip and invokes onTreatmentDone", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/production") {
        return Promise.resolve({
          data: [
            {
              containerId: "c-1",
              batchId: "b-1",
              labelCode: "C000101",
              plantName: "Lavender",
              variety: "Hidcote",
              stage: "Growing",
              quantity: 40,
              locationId: "bench-1",
              locationName: "Greenhouse 1, Bench 1",
              daysInStage: 10,
              purpose: "ForSale",
            },
            {
              containerId: "c-2",
              batchId: "b-2",
              labelCode: "C000102",
              plantName: "Rosemary",
              variety: null,
              stage: "Growing",
              quantity: 20,
              locationId: "bench-2",
              locationName: "Greenhouse 1, Bench 2",
              daysInStage: 8,
              purpose: "ForSale",
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: [
            {
              id: "site-1",
              name: "Main nursery",
              path: "Main nursery",
              kind: "Site",
              labelCode: "P0001",
              parentId: null,
              archived: false,
            },
            {
              id: "bench-1",
              name: "Bench 1",
              path: "Greenhouse 1, Bench 1",
              kind: "Bench",
              labelCode: "P0002",
              parentId: "site-1",
              archived: false,
            },
            {
              id: "bench-2",
              name: "Bench 2",
              path: "Greenhouse 1, Bench 2",
              kind: "Bench",
              labelCode: "P0003",
              parentId: "site-1",
              archived: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/treatments/choices") {
        return Promise.resolve({
          data: {
            products: ["Neem oil"],
            doses: ["5ml per litre"],
            areas: ["Greenhouse 1"],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    submitMock.mockResolvedValue({ kind: "stored", eventId: "ev-bulk-1" });
    const onTreatmentDone = vi.fn();

    render(Production, {
      startWith: "treat",
      onOpen: vi.fn(),
      onBack: vi.fn(),
      onTreatmentDone,
    });
    await settle();

    // Scan a place code P0002 to add Bench 1's tray.
    const scanInput = host.querySelector<HTMLInputElement>(
      "#treatment-scan-input",
    );
    expect(scanInput).toBeTruthy();
    setInputValue(scanInput!, "P0002");
    findButton("Add to selection")?.click();
    flushSync();
    expect(host.textContent).toContain("Added 1 tray in Greenhouse 1, Bench 1");

    // Tap Bench 2 chip to add C000102 as well.
    findButton(/Greenhouse 1, Bench 2 \(1\)/)?.click();
    flushSync();

    // Move to treatment form.
    findButton("Next")?.click();
    await settle();

    findButton("Neem oil")?.click();
    flushSync();
    findButton("5ml per litre")?.click();
    flushSync();
    findButton("Greenhouse 1")?.click();
    flushSync();
    findButton("Record treatment")?.click();
    await settle();

    expect(onTreatmentDone).toHaveBeenCalledTimes(1);
    const [message, recorded] = onTreatmentDone.mock.calls[0];
    expect(message).toContain("Neem oil");
    expect(recorded).toHaveLength(2);
  });

  it("collapses Health check trays to one line each when all trays share an answer and expands on Change", () => {
    const checks = [
      {
        id: "c-1",
        labelCode: "C000101",
        plants: ["Lavender 'Hidcote'"],
        placeName: "Greenhouse 1, Bench 1",
        outcome: "Clear" as const,
        findings: "",
        problem: "",
      },
      {
        id: "c-2",
        labelCode: "C000102",
        plants: ["Rosemary"],
        placeName: "Greenhouse 1, Bench 1",
        outcome: "Clear" as const,
        findings: "",
        problem: "",
      },
    ];

    render(BenchHealthList, { checks });

    // Starts collapsed into one compact line per tray.
    expect(host.querySelectorAll(".bench-health-compact")).toHaveLength(2);

    // Expanding C000102 shows its choice buttons and Done button.
    findButton("Change C000102")?.click();
    flushSync();
    expect(host.querySelectorAll(".bench-health-compact")).toHaveLength(1);
    expect(
      host.querySelectorAll('[role="group"][aria-label*="C000102"] button')
        .length,
    ).toBe(3);

    // Giving every tray the same answer collapses every tray back to one compact line each.
    findButton("No concerns")?.click();
    flushSync();
    expect(host.querySelectorAll(".bench-health-compact")).toHaveLength(2);
  });

  it("finds unlinked seed packets in What are you planting?, orders places with last-used first, and shows Change with pencil plus Back to check", async () => {
    localStorage.setItem(
      "hortiplanner.startBatch.recentLocationIds",
      JSON.stringify(["bench-b"]),
    );

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "plant-1",
              commonName: "Lavender",
              variety: "Munstead",
              botanicalName: "Lavandula angustifolia",
              hasPhoto: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/seed-stock") {
        return Promise.resolve({
          data: [
            {
              id: "stock-unlinked",
              description: "Digitalis 'Dalmatian Peach' (50 seeds)",
              plantId: null,
              plantName: null,
              unit: "Packets",
              initialAmount: 1,
              remainingAmount: 1,
              remainingUncertain: false,
              status: "Held",
              supplierId: "sup-1",
              supplierName: "Chiltern Seeds",
              sourceReference: "LOT-77",
              originCountry: "GB",
              hasValidPassport: false,
              ownSavedSeed: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/locations") {
        return Promise.resolve({
          data: [
            {
              id: "bench-a",
              name: "Bench A",
              path: "Greenhouse 1, Bench A",
              kind: "Bench",
              labelCode: "P0002",
              parentId: null,
              archived: false,
              lastUsedAt: "2026-01-01T10:00:00Z",
            },
            {
              id: "bench-b",
              name: "Bench B",
              path: "Greenhouse 1, Bench B",
              kind: "Bench",
              labelCode: "P0003",
              parentId: null,
              archived: false,
              lastUsedAt: "2026-01-02T10:00:00Z",
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [{ id: "sup-1", name: "Chiltern Seeds", archived: false }],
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

    // Typing into What are you planting? surfaces the unlinked seed packet directly.
    const searchInput = host.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    expect(searchInput).toBeTruthy();
    setInputValue(searchInput!, "Dalmatian");
    await settle();

    expect(host.textContent).toContain("In your Seed store");
    expect(host.textContent).toContain("Not linked to a plant yet");
    findButton(/Digitalis 'Dalmatian Peach'/)?.click();
    await settle();

    // Selecting the unlinked packet selects Seed store banner and prompts to pick/add its plant.
    expect(host.textContent).toContain("From Seed store:");
    expect(host.textContent).toContain(
      "This seed packet isn't linked to a plant yet.",
    );

    // Clear and pick Lavender to advance to Step 5 and Step 6.
    // While Sow from Seed store is open, the inline Seed store section in PlantSearch stays hidden so packets aren't duplicated.
    findButton("Change")?.click();
    await settle();
    expect(host.querySelectorAll(".origin-row")).toHaveLength(1);
    expect(host.querySelectorAll(".seed-packet-choice")).toHaveLength(0);
    findButton("Sow from Seed store (1)")?.click();
    flushSync();
    findButton(/Lavender 'Munstead'/)?.click();
    await settle();

    // Step 2 -> Step 3 -> Step 4 -> Step 5
    findButton("Next")?.click();
    await settle();
    findButton("Next")?.click();
    await settle();
    findButton("Skip photos")?.click();
    await settle();

    // Step 5: big tap-friendly place buttons with last-used place (Bench B) first, and no duplicate nested group role.
    expect(host.querySelectorAll("fieldset")).toHaveLength(1);
    expect(host.querySelectorAll('fieldset [role="group"]')).toHaveLength(0);
    const placeButtons = Array.from(
      host.querySelectorAll<HTMLButtonElement>(".place-choice"),
    );
    expect(placeButtons.length).toBe(3); // Bench B, Bench A, Not set
    expect(placeButtons[0].textContent).toContain("Greenhouse 1, Bench B");
    expect(placeButtons[0].getAttribute("aria-pressed")).toBe("true");
    expect(placeButtons[1].textContent).toContain("Greenhouse 1, Bench A");

    // Step 6: styled Change buttons with pencil icons beside each answer.
    findButton("Next")?.click();
    await settle();

    const changeHowMany = findButton("Change how many");
    expect(changeHowMany).toBeTruthy();
    expect(changeHowMany?.querySelector("svg")).toBeTruthy();

    // Clicking Change jumps back to Step 2 and offers Back to check.
    changeHowMany?.click();
    await vi.waitFor(() => {
      flushSync();
      expect(findButton("Back to check")).toBeTruthy();
    });
    // One answer is being changed, so going back to the check is the main button, and Next isn't offered beside it.
    expect(
      findButton("Back to check")?.classList.contains("form-footer-primary"),
    ).toBe(true);
    expect(findButton("Next")).toBeFalsy();
    findButton("Back to check")?.click();
    await settle();
    expect(findButton("Start batch")).toBeTruthy();
  });

  it("keeps Skip details and save out of the sticky FormFooter on Add seed packet", async () => {
    apiGetMock.mockResolvedValue({
      data: [],
      response: new Response("[]", { status: 200 }),
    });

    render(SeedStock, {
      isOwner: true,
      startNew: true,
      onBack: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();

    const descInput = host.querySelector<HTMLInputElement>(
      'input[data-seed-field="description"]',
    );
    expect(descInput).toBeTruthy();
    setInputValue(descInput!, "Sweet Pea 'Mammoth Mixed'");

    const skipButton = findButton("Skip details and save");
    expect(skipButton).toBeTruthy();
    const footer = host.querySelector(".form-footer");
    expect(footer).toBeTruthy();
    expect(footer!.contains(skipButton!)).toBe(false);
    // Sticky footer on Step 1 has only Next and Cancel.
    expect(footer!.querySelectorAll("button")).toHaveLength(2);
  });

  it("allows creating a new plant inline on the PurchaseDetail New seed tab", async () => {
    const draft = buildSeedItemPlantDraft(
      "Foxglove 'Dalmatian Peach' (50 seeds)",
      "Foxglove 'Dalmatian Peach'",
    );
    expect(draft.commonName).toBe("Foxglove");
    expect(draft.variety).toBe("Dalmatian Peach");

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/seed-stock") {
        return Promise.resolve({
          data: [
            {
              id: "seed-1",
              purchaseLineId: "line-1",
              description: "Foxglove 'Dalmatian Peach' (50 seeds)",
              plantId: null,
              plantName: null,
              locationId: null,
              locationName: null,
              unit: "Packets",
              initialAmount: 1,
              remainingAmount: 1,
              remainingUncertain: false,
              status: "Held",
              originCountry: "GB",
              hasValidPassport: false,
              ownSavedSeed: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/plants") {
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

    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: {
            id: "new-plant-1",
            commonName: "Foxglove",
            variety: "Dalmatian Peach",
            botanicalName: null,
            hasPhoto: false,
          },
          response: new Response("{}", { status: 201 }),
        });
      }
      return Promise.resolve({
        data: null,
        response: new Response("{}", { status: 200 }),
      });
    });

    render(PurchaseDetail, {
      purchase: {
        id: "p-1",
        supplierId: "sup-1",
        supplierName: "Chiltern Seeds",
        purchasedOn: "2026-04-01",
        reference: "INV-10",
        notes: null,
        paidOn: null,
        voided: false,
        voidReason: null,
        voidedAt: null,
        voidedByName: null,
        netTotal: 3.5,
        vatTotal: 0,
        receiptIds: [],
        receipts: [],
        lines: [
          {
            id: "line-1",
            description: "Foxglove 'Dalmatian Peach' (50 seeds)",
            quantity: 1,
            netCost: 3.5,
            vat: 0,
            kind: "Seed",
            batchCount: 0,
            notForNursery: false,
            seedStockId: "seed-1",
          },
        ],
      },
      checkNewSeed: true,
      onBack: vi.fn(),
      onEdit: vi.fn(),
      onSetPaid: vi.fn(),
      onAddReceipt: vi.fn(),
      onReadReceipt: vi.fn(),
      onRemoveReceipt: vi.fn(),
      onVoid: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();

    const createBtn = findButton("Create new plant");
    expect(createBtn).toBeTruthy();
    createBtn!.click();
    flushSync();

    const dialog = host.querySelector("dialog");
    expect(dialog?.hasAttribute("open")).toBe(true);
    const savePlantBtn = dialog?.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    expect(savePlantBtn).toBeTruthy();
    savePlantBtn!.click();
    await settle();

    // New plant is selected in the packet's Plant dropdown straight away.
    const plantSelect = host.querySelector<HTMLSelectElement>(
      ".seed-plant-picker select",
    );
    expect(plantSelect?.value).toBe("new-plant-1");
  });

  it("cancels trade invoices with a styled in-app confirmation instead of window.confirm and offers Open Nursery details in the footer", async () => {
    const confirmSpy = vi.spyOn(window, "confirm");
    const invoicesList = [
      {
        id: "inv-1",
        number: 7,
        kind: "Invoice",
        customerName: "Harbour Garden Centre",
        issuedOn: "2026-04-01",
        dueOn: null,
        paidOn: null,
        credited: false,
        creditsInvoiceId: null,
        total: 12,
      },
    ];

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/invoices") {
        return Promise.resolve({
          data: invoicesList,
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/customers") {
        return Promise.resolve({
          data: [
            {
              id: "cust-1",
              name: "Harbour Garden Centre",
              address: "1 Quay Road",
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: "Fern Lane Nursery",
            address: null,
            vatRegistered: false,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/invoices/{id}/credit") {
        return Promise.resolve({
          data: { id: "cred-1", number: 8 },
          response: new Response("{}", { status: 201 }),
        });
      }
      return Promise.resolve({
        data: null,
        response: new Response("{}", { status: 200 }),
      });
    });

    const onOpenNurseryDetails = vi.fn();
    render(Invoices, {
      onBack: vi.fn(),
      onNewCustomer: vi.fn(),
      onOpenNurseryDetails,
    });
    await settle();

    // Open More -> Cancel invoice 0007 shows in-app confirmation, never browser confirm().
    const narrow = host.querySelector(".narrow-only")!;
    findButton(/More options for invoice 0007/, narrow)?.click();
    flushSync();
    findButton(/Cancel invoice 0007/, narrow)?.click();
    flushSync();

    expect(confirmSpy).not.toHaveBeenCalled();
    // Strictly one in-app confirmation panel exists in the entire DOM (not duplicated across wide/narrow layouts).
    expect(host.querySelectorAll(".invoice-cancel-confirm")).toHaveLength(1);
    expect(findButton("Keep this invoice", narrow)).toBeTruthy();
    const confirmCancel = findButton("Yes, cancel invoice 0007", narrow);
    expect(confirmCancel).toBeTruthy();
    confirmCancel!.click();
    await settle();

    expect(apiPostMock).toHaveBeenCalledWith("/api/invoices/{id}/credit", {
      params: { path: { id: "inv-1" } },
    });

    // Open New trade invoice: missing nursery address shows styled Open Nursery details button in FormFooter too.
    findButton("New trade invoice")?.click();
    await settle();

    const footer = host.querySelector(".form-footer")!;
    const footerNurseryBtn = findButton("Open Nursery details", footer);
    expect(footerNurseryBtn).toBeTruthy();
    expect(findButton("Issue invoice", footer)).toBeFalsy();
    footerNurseryBtn!.click();
    expect(onOpenNurseryDetails).toHaveBeenCalledTimes(1);
  });

  it("auto-returns from NurseryDetails to the trade invoice when details are saved", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: "Fern Lane Nursery",
            address: "1 Nursery Lane",
            vatNumber: "GB123456789",
            vatRegistered: true,
            paymentTermsDays: 30,
          },
          response: new Response("{}", { status: 200 }),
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

    apiPutMock.mockResolvedValue({
      response: new Response(null, { status: 204 }),
    });

    const onReturnToInvoice = vi.fn();
    render(NurseryDetails, {
      onBack: vi.fn(),
      returnToInvoice: true,
      onReturnToInvoice,
    });
    await settle();

    expect(host.textContent).toContain(
      "Once you save these details, you'll go straight back to your trade invoice.",
    );
    expect(findButton("Back to trade invoice")).toBeTruthy();

    findButton("Save details")?.click();
    await settle();

    expect(onReturnToInvoice).toHaveBeenCalledWith(true);
  });
});
