// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AddPlaces from "./manage/AddPlaces.svelte";
import BatchInputs from "./manage/BatchInputs.svelte";
import Consignments from "./manage/Consignments.svelte";
import Invoices from "./manage/Invoices.svelte";
import Purchases from "./manage/Purchases.svelte";
import SeedStockDetail from "./manage/SeedStockDetail.svelte";
import SupplyForm from "./manage/SupplyForm.svelte";
import AssistantSettings from "./settings/AssistantSettings.svelte";
import EmailSettings from "./settings/EmailSettings.svelte";
import MapSettings from "./settings/MapSettings.svelte";
import NurseryDetails from "./settings/NurseryDetails.svelte";
import BenchHealthList from "./work/BenchHealthList.svelte";
import ContainerView from "./work/ContainerView.svelte";
import EditBatch from "./work/EditBatch.svelte";
import ManyTrays from "./work/ManyTrays.svelte";
import MoveMany from "./work/MoveMany.svelte";
import StartBatch from "./work/StartBatch.svelte";
import Transfer from "./work/Transfer.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();
const recordWorkMock = vi.fn();

vi.mock("../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    DELETE: (...args: unknown[]) => apiDeleteMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../lib/queue", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/queue")>()),
  recordWork: (...args: unknown[]) => recordWorkMock(...args),
  undoWork: (...args: unknown[]) => recordWorkMock(...args),
  queue: { waiting: 0, failed: [] },
}));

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

function choose(label: string, value: string) {
  const select = Array.from(host.querySelectorAll("select")).find((item) =>
    item.closest("label")?.textContent?.includes(label),
  )!;
  select.value = value;
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

function findButton(label: string | RegExp) {
  return Array.from(host.querySelectorAll("button")).find((button) => {
    const text = button.textContent?.trim() ?? "";
    return typeof label === "string" ? text === label : label.test(text);
  });
}

function textOf(el: Element = host) {
  return (el.textContent ?? "").replace(/\s+/g, " ").trim();
}

function setInput(
  input: HTMLInputElement | HTMLTextAreaElement,
  value: string,
) {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  flushSync();
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  recordWorkMock.mockReset();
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

describe("J-03: Empty lists explain themselves, warn about missing pot cost, and keep half-finished batches", () => {
  it("StartBatch explains empty places, lets owner add one or carry on, and restores an unfinished draft", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [
            {
              id: "plant-1",
              commonName: "Tomato",
              variety: "Moneymaker",
              botanicalName: "Solanum lycopersicum",
              archived: false,
              hasPhoto: false,
              prices: [],
              vatBand: "Zero",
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

    const first = render(StartBatch, {
      userId: "owner-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // Pick plant -> goes to step 2
    findButton(/Tomato/)?.click();
    await settle();
    // Trays never ask for a pot size, so the question only comes up for pots.
    expect(host.textContent).not.toContain("pot sizes yet");
    choose("Going into", "PotGroup");
    await settle();
    expect(host.textContent).toContain("You haven't added any pot sizes yet");

    // Step 2 -> 3 -> 4 -> 5
    findButton("Next")?.click();
    await settle();
    findButton("Next")?.click();
    await settle();
    findButton(/Skip photos|Next/)?.click();
    await settle();

    // Step 5 with no places
    expect(host.textContent).toContain(
      "You haven't added any places yet. Add one now, or carry on and choose it later.",
    );

    // Unmount (as if owner went to Places) and remount StartBatch -> restores unfinished draft at step 5!
    unmount(first);
    mounted.pop();
    host.innerHTML = "";

    render(StartBatch, {
      userId: "owner-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    expect(host.textContent).toContain(
      "You haven't added any places yet. Add one now, or carry on and choose it later.",
    );
  });

  it("Transfer with no pot sizes hides empty dropdown, tells staff to ask the owner, and omits the missing-choice warning", async () => {
    apiGetMock.mockResolvedValue({
      data: [],
      response: new Response("[]", { status: 200 }),
    });

    render(Transfer, {
      container: {
        id: "c-1",
        labelCode: "C000001",
        kind: "Tray",
        locationId: null,
        locationName: null,
        potSizeId: null,
        potSizeName: null,
        stage: "Growing",
        contents: [
          {
            batchId: "b-1",
            plantId: "p-1",
            commonName: "Lavender",
            variety: null,
            traceabilityCode: "B000001",
            quantity: 12,
            notCounted: false,
            rough: false,
            purpose: "ForSale",
          },
        ],
      },
      type: "PottedOn",
      isOwner: false,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    // No empty select for "New pot size"
    const potSelect = Array.from(host.querySelectorAll("select")).find((s) =>
      s.closest("label")?.textContent?.includes("New pot size"),
    );
    expect(potSelect).toBeUndefined();
    expect(textOf()).toMatch(/Ask the owner to add the pot sizes/i);
    expect(textOf()).not.toContain("No pot size is chosen");
  });

  it("MoveMany with no places explains why the list is empty", async () => {
    apiGetMock.mockResolvedValue({
      data: [],
      response: new Response("[]", { status: 200 }),
    });

    render(MoveMany, { onFinished: vi.fn() });
    await settle();

    expect(host.textContent).toContain("haven't added any places");
    expect(host.querySelector("select")).toBeNull();
  });
});

describe("OWN-5: Email and logo actions keep unsaved typing and show results beside the button", () => {
  it("EmailSettings disables Send test email when SMTP settings are edited, and keeps unsaved typing after Send digest now", async () => {
    const baseEmail = {
      configured: true,
      smtpHost: "smtp.old.test",
      smtpPort: 587,
      smtpSecurity: "StartTls",
      smtpUsername: "user@old.test",
      hasPassword: true,
      fromAddress: "nursery@old.test",
      fromName: "Old Nursery",
      digestEnabled: true,
      digestFrequency: "Weekly",
      digestRecipients: "owner@old.test",
      lastDigestSentAt: null,
      disabledByEnvironment: false,
      usingEnvironmentFallback: false,
      knownRecipients: [],
      recentDeliveries: [],
    };
    apiGetMock.mockResolvedValue({
      data: baseEmail,
      response: new Response(JSON.stringify(baseEmail), { status: 200 }),
    });
    apiPostMock.mockResolvedValue({
      data: null,
      error: { problem: "SMTP refused connection." },
      response: new Response("{}", { status: 502 }),
    });

    render(EmailSettings, { onBack: vi.fn() });
    await settle();

    const hostInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("SMTP host"),
    )!;
    setInput(hostInput, "smtp.new-unsaved.test");

    const testBtn = findButton(/Send test email/)!;
    expect(testBtn.disabled).toBe(true);
    expect(testBtn.closest("form")?.textContent).toContain(
      "Save your email settings first, then send a test.",
    );

    // Clicking Send digest now must NOT wipe the unsaved SMTP host and must show its error inside the digest card
    const digestBtn = findButton(/Send digest now/)!;
    expect(digestBtn.disabled).toBe(false);
    digestBtn.click();
    await settle();

    expect(hostInput.value).toBe("smtp.new-unsaved.test");
    const digestCard = digestBtn.closest(".form-card")!;
    expect(digestCard.querySelector('[role="alert"]')?.textContent).toContain(
      "SMTP refused connection.",
    );
  });

  it("NurseryDetails keeps unsaved name when uploading a logo and shows feedback beside the Logo section", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: "Example Nursery",
            address: "1 Lane",
            phone: null,
            email: null,
            website: null,
            registrationNumber: "GB 12345",
            vatNumber: null,
            hasLogo: false,
            vatRegistered: false,
            paymentTermsDays: 30,
            authorisationRenewsOn: null,
            setsRenewal: true,
            countNotForNurserySpending: false,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: { standard: 20, reduced: 5, changes: [] },
        response: new Response("{}", { status: 200 }),
      });
    });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    );

    render(NurseryDetails, { onBack: vi.fn() });
    await settle();

    const nameInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.trim().startsWith("Name"),
    )!;
    setInput(nameInput, "Meadow Brook Nursery");

    const fileInput =
      host.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File(["png"], "logo.png", { type: "image/png" });
    Object.defineProperty(fileInput, "files", { value: [file] });
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();

    expect(nameInput.value).toBe("Meadow Brook Nursery");
    const logoCard = fileInput.closest(".form-card")!;
    expect(logoCard.textContent).toContain(
      "The nursery's logo has been updated.",
    );
  });

  it("AssistantSettings shows Save feedback beside the Save button", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/assistant/settings") {
        return Promise.resolve({
          data: {
            hasKey: true,
            model: "m1",
            forStaff: false,
            shareBusinessData: false,
            spent: null,
            limit: null,
            people: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });
    apiPutMock.mockResolvedValue({
      response: new Response("{}", { status: 400 }),
    });

    render(AssistantSettings, { onBack: vi.fn() });
    await settle();

    const saveBtn = findButton("Save")!;
    saveBtn.closest("form")!.requestSubmit();
    await settle();

    // Feedback should sit inside the form next to Save, not above the whole form
    const alert = saveBtn.closest("section")?.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("sk-or-");
  });
});

describe("U6: Messages appear beside the triggering button or confirm saving a purchase", () => {
  it("Invoices shows Issue invoice refusal inside the invoice form beside the Issue invoice button", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/customers") {
        return Promise.resolve({
          data: [{ id: "cust-1", name: "Oak Garden Centre" }],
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
    apiPostMock.mockResolvedValue({
      data: null,
      error: { problem: "BelowZero" },
      response: new Response("{}", { status: 409 }),
    });

    render(Invoices, { onBack: vi.fn() });
    await settle();

    findButton("New trade invoice")?.click();
    await settle();

    const desc = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Description"),
    )!;
    setInput(desc, "Lavender");

    const form = host.querySelector("form")!;
    form.dispatchEvent(
      new Event("submit", { cancelable: true, bubbles: true }),
    );
    await settle();
    expect(apiPostMock).not.toHaveBeenCalled();
    findButton("Issue invoice")!.click();
    await settle();

    expect(form.querySelector('[role="alert"]')?.textContent).toContain(
      "doesn't have that many plants",
    );
  });

  it("Purchases confirms saving a purchase with the supplier's name", async () => {
    let savedList: unknown[] = [];
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/suppliers") {
        return Promise.resolve({
          data: [{ id: "sup-1", name: "Example Seeds Ltd", archived: false }],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/purchases") {
        return Promise.resolve({
          data: savedList,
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
    apiPostMock.mockImplementation(() => {
      savedList = [
        {
          id: "pur-new",
          supplierId: "sup-1",
          supplierName: "Example Seeds Ltd",
          supplierHasLogo: false,
          purchasedOn: "2026-04-01",
          reference: "INV-1",
          paidOn: null,
          voided: false,
          lines: [
            {
              id: "l-1",
              description: "Compost",
              quantity: 1,
              netCost: 12,
              vat: 2.4,
              kind: "Sundries",
              notForNursery: false,
              batchCount: 0,
            },
          ],
          receiptIds: [],
          receipts: [],
        },
      ];
      return Promise.resolve({
        data: { id: "pur-new" },
        response: new Response("{}", { status: 201 }),
      });
    });

    render(Purchases, { onBack: vi.fn() });
    await settle();

    findButton(/Add a supplier invoice/)?.click();
    await settle();

    const supSelect = host.querySelector<HTMLSelectElement>("select")!;
    supSelect.value = "sup-1";
    supSelect.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();

    findButton("Next")?.click();
    await settle();

    const itemInput = host.querySelector<HTMLInputElement>(
      '[data-field="description"]',
    )!;
    setInput(itemInput, "Compost");
    const netInput =
      host.querySelector<HTMLInputElement>('[data-field="net"]')!;
    setInput(netInput, "12.00");

    findButton("Next")?.click();
    await settle();

    findButton(/Save supplier invoice/)?.click();
    await settle();

    expect(host.textContent).toContain(
      "This supplier invoice from Example Seeds Ltd has been saved.",
    );
  });
});

describe("U7: Refused Undo on tray History shows the real reason right under the entry", () => {
  it("ContainerView shows BelowZero undo refusal under the History entry with what to do next", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/containers/by-label/{label}") {
        return Promise.resolve({
          data: {
            id: "c-1",
            labelCode: "C000001",
            kind: "Tray",
            locationId: null,
            locationName: "Bench 1",
            potSizeId: null,
            potSizeName: null,
            stage: "Growing",
            contents: [
              {
                batchId: "b-1",
                plantId: "p-1",
                commonName: "Foxglove",
                variety: null,
                traceabilityCode: "B000001",
                quantity: 10,
                notCounted: false,
                rough: false,
                purpose: "ForSale",
              },
            ],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/containers/{id}/history") {
        return Promise.resolve({
          data: [
            {
              eventId: "ev-sown",
              type: "Sown",
              occurredAt: "2026-04-01T10:00:00Z",
              recordedBy: "Megan",
              undone: false,
              details: null,
              lines: [
                {
                  commonName: "Foxglove",
                  variety: null,
                  quantityChange: 20,
                },
              ],
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: null,
        response: new Response("null", { status: 200 }),
      });
    });
    recordWorkMock.mockResolvedValue({
      kind: "refused",
      problem: "BelowZero",
    });

    render(ContainerView, {
      label: "C000001",
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();

    findButton(/History/)?.click();
    await settle();

    findButton("Undo")?.click();
    await settle();

    const historySection = host.querySelector(".tray-history")!;
    const alert = historySection.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain(
      "This can't be undone, because later work depends on it. Undo the later work first.",
    );
  });
});

describe("H7: Buttons that act at once ask first, and grey buttons explain why underneath", () => {
  it("SeedStockDetail asks confirmation with remaining amount before Mark packet finished", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);
    apiGetMock.mockResolvedValue({
      data: [],
      response: new Response("[]", { status: 200 }),
    });

    render(SeedStockDetail, {
      detail: {
        item: {
          id: "seed-1",
          description: "Basil Genovese",
          unit: "Grams",
          initialAmount: 10,
          remainingAmount: 5,
          remainingUncertain: false,
          status: "Held",
          originCountry: "GB",
          ownSavedSeed: false,
          hasValidPassport: false,
          photos: [],
        },
        sowings: [],
        batches: [],
        adjustments: [],
        certificateChanges: [],
        passports: [],
      },
      isOwner: true,
      plants: [],
      suppliers: [],
      locations: [],
      onBack: vi.fn(),
      onRefresh: vi.fn(),
      onStartBatch: vi.fn(),
    });
    await settle();

    findButton(/Mark packet finished/)?.click();
    await settle();

    expect(confirmSpy).toHaveBeenCalledWith(
      "Mark this packet as finished? The 5 g left will be taken out of stock.",
    );
    expect(apiPostMock).not.toHaveBeenCalled();
  });

  it("Grey buttons across Consignments, ManyTrays, EditBatch, MapSettings, SupplyForm, BatchInputs, BenchHealthList show visible reasons", async () => {
    // 1. MapSettings Save key
    apiGetMock.mockResolvedValue({
      data: { imageryKey: null, onPicture: false, pictureChangedAt: null },
      response: new Response("{}", { status: 200 }),
    });
    const mapInst = render(MapSettings, { onBack: vi.fn() });
    await settle();
    expect(findButton("Save key")?.disabled).toBe(true);
    expect(host.textContent).toContain("Paste an Esri API key above first.");
    unmount(mapInst);
    mounted.pop();
    host.innerHTML = "";

    // 2. SupplyForm Add to stock
    const supplyInst = render(SupplyForm, { onSaved: vi.fn() });
    await settle();
    expect(findButton(/Add to stock/)?.disabled).toBe(true);
    expect(host.textContent).toContain("Enter an item name and unit first.");
    unmount(supplyInst);
    mounted.pop();
    host.innerHTML = "";

    // 3. BatchInputs Record use
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/consumables") {
        return Promise.resolve({
          data: [{ id: "sup-1", name: "Compost", unit: "litres" }],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });
    const inputsInst = render(BatchInputs, {
      batches: [
        { batchId: "b-1", traceabilityCode: "B000001", plantName: "Mint" },
      ],
      filter: "all",
      onSaved: vi.fn(),
    });
    await settle();
    findButton(/Record supplies used/)?.click();
    await settle();
    expect(findButton("Record use")?.disabled).toBe(true);
    expect(host.textContent).toContain("Choose what you used first.");
    unmount(inputsInst);
    mounted.pop();
    host.innerHTML = "";

    // 4. BenchHealthList Use this note
    const healthInst = render(BenchHealthList, {
      checks: ["C000001", "C000002"].map((labelCode) => ({
        id: labelCode,
        labelCode,
        placeName: "Bench 1",
        plants: ["Mint"],
        outcome: "MinorProblem",
        findings: "",
        problem: "",
      })),
    });
    await settle();
    expect(findButton(/Use this note/)?.disabled).toBe(true);
    expect(host.textContent).toContain("Type a note above first.");
    unmount(healthInst);
    mounted.pop();
    host.innerHTML = "";

    // 5. ManyTrays Record treatment
    const manyInst = render(ManyTrays, {
      trays: [
        {
          containerId: "c-1",
          labelCode: "C000001",
          batchId: "b-1",
          plantId: "p-1",
          commonName: "Mint",
          variety: null,
          quantity: 10,
          notCounted: false,
          stage: "Growing",
          locationId: null,
          locationName: null,
          potSizeId: null,
          potSizeName: null,
          purpose: "ForSale",
        },
      ],
      places: [],
      startWith: "treat",
      onDone: vi.fn(),
      onClear: vi.fn(),
    });
    await settle();
    findButton("Next")?.click();
    flushSync();
    expect(findButton("Record treatment")?.disabled).toBe(true);
    expect(host.textContent?.replace(/\s+/g, " ")).toContain(
      "Fill in the product, the dose and what you treated, and then you can record it.",
    );
    unmount(manyInst);
    mounted.pop();
    host.innerHTML = "";

    // 6. EditBatch step 1 locked sources
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/batches/{id}") {
        return Promise.resolve({
          data: {
            id: "b-1",
            traceabilityCode: "B000001",
            plantId: "p-1",
            source: "SeedLot",
            purpose: "ForSale",
            quantity: 20,
            sownAs: "Counted",
            startCanChange: false,
            startedAt: "2026-04-01T00:00:00Z",
            originCountry: "GB",
            motherPlantId: null,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/plants") {
        return Promise.resolve({
          data: [{ id: "p-1", commonName: "Mint", variety: null }],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });
    const editInst = render(EditBatch, {
      batchId: "b-1",
      onSaved: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    expect(textOf()).toContain(
      "Other work has been recorded on these plants since, so how they started can't be changed.",
    );
    unmount(editInst);
    mounted.pop();
    host.innerHTML = "";

    // 7. Consignments Record the consignment
    apiGetMock.mockResolvedValue({
      data: [],
      response: new Response("[]", { status: 200 }),
    });
    const consInst = render(Consignments, { onBack: vi.fn(), startNew: true });
    await settle();
    expect(findButton("Record the consignment")?.disabled).toBe(true);
    expect(host.textContent).toMatch(/Choose a customer|Choose a tray/i);
    unmount(consInst);
    mounted.pop();
  });
});

describe("J-10: + New, Place starts on Site with no places and uses default prefix for numbered places", () => {
  it("AddPlaces starts on Site when places is empty, shows guidance above the form, and submits default prefix when empty", async () => {
    apiPostMock.mockResolvedValue({
      data: { id: "loc-1" },
      response: new Response("{}", { status: 201 }),
    });
    const onAdded = vi.fn();

    const emptyInst = render(AddPlaces, { places: [], onAdded });
    await settle();

    const kindSelect = host.querySelector<HTMLSelectElement>("select")!;
    expect(kindSelect.value).toBe("Site");
    // Guidance appears before the form controls
    const guidance = Array.from(host.querySelectorAll("p")).find((p) =>
      p.textContent?.includes("Start with the site, such as the farm."),
    );
    expect(guidance).toBeTruthy();
    expect(
      guidance!.compareDocumentPosition(kindSelect) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    unmount(emptyInst);
    mounted.pop();
    host.innerHTML = "";

    // With an existing site, Add several numbered with empty name submits prefix "Bench"
    render(AddPlaces, {
      places: [
        {
          id: "site-1",
          name: "Main farm",
          path: "Main farm",
          kind: "Site",
          labelCode: "P0001",
          archived: false,
          photoIds: [],
        },
      ],
      inside: "site-1",
      onAdded,
    });
    await settle();

    const severalTick = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    severalTick.click();
    flushSync();

    const nameInput =
      host.querySelector<HTMLInputElement>("input:not([type])")!;
    expect(nameInput.required).toBe(false);

    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    await settle();

    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/locations/several",
      expect.objectContaining({
        body: expect.objectContaining({
          prefix: "Bench",
        }),
      }),
    );
  });
});
