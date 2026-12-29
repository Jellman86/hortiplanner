// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Schemas } from "../../lib/types";
import Count from "./Count.svelte";
import EditBatch from "./EditBatch.svelte";
import Germinate from "./Germinate.svelte";
import IssuePassport from "./IssuePassport.svelte";
import Lose from "./Lose.svelte";
import Move from "./Move.svelte";
import Note from "./Note.svelte";
import Sell from "./Sell.svelte";
import StartBatch from "./StartBatch.svelte";
import Stepper from "./Stepper.svelte";
import Transfer from "./Transfer.svelte";
import Treat from "./Treat.svelte";

const recordWorkMock = vi.fn();
vi.mock("../../lib/queue", () => ({
  recordWork: (...args: unknown[]) => recordWorkMock(...args),
  describeWaiting: vi.fn(),
}));

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

function makeContainer(
  quantity = 13,
  notCounted = false,
): Schemas["ContainerResponse"] {
  return {
    id: "container-1",
    labelCode: "C000007",
    kind: "Tray",
    locationId: "loc-1",
    locationName: "Bench A",
    potSizeId: "pot-1",
    potSizeName: "9cm",
    trays: 1,
    cellsPerTray: 24,
    cellsUsed: quantity,
    contents: [
      {
        batchId: "batch-1",
        traceabilityCode: "B000004",
        plantId: "plant-1",
        commonName: "Foxglove",
        variety: null,
        botanicalName: "Digitalis purpurea",
        quantity,
        notCounted,
        roughCount: false,
        stage: "Growing",
        purpose: "ForSale",
        sown: null,
        startedAt: "2026-04-01T09:00:00Z",
        onHold: false,
        heldSince: null,
        heldBy: null,
        holdReason: null,
        holdSourceContainerId: null,
        holdSourceLabelCode: null,
        lastExaminedOn: null,
        examinationDue: false,
      },
    ],
    history: [],
    receivedPassports: [],
  } as unknown as Schemas["ContainerResponse"];
}

let host: HTMLDivElement;
const mounted: Record<string, unknown>[] = [];

function render<T extends Record<string, unknown>>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: any,
  props: T,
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

function typeIntoStepper(
  container: HTMLElement,
  typedValue: string,
  index = 0,
) {
  const steppers = container.querySelectorAll<HTMLElement>(".stepper");
  const stepper = steppers[index];
  expect(stepper, `stepper #${index} should exist`).toBeTruthy();
  const openBtn = Array.from(stepper.querySelectorAll("button")).find((b) =>
    b.textContent?.includes("Type a number instead"),
  );
  if (openBtn) {
    openBtn.click();
    flushSync();
  }
  const input = stepper.querySelector<HTMLInputElement>("input[type='number']");
  expect(input, "stepper number input should exist").toBeTruthy();
  input!.value = typedValue;
  input!.dispatchEvent(new Event("input", { bubbles: true }));
  input!.dispatchEvent(new Event("change", { bubbles: true }));
  flushSync();
  return { stepper, input: input! };
}

function findButton(container: HTMLElement, label: string | RegExp) {
  return Array.from(container.querySelectorAll("button")).find((button) => {
    const text = button.textContent?.trim() ?? "";
    return typeof label === "string" ? text === label : label.test(text);
  });
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  recordWorkMock.mockReset();
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  Element.prototype.scrollIntoView = vi.fn();

  apiGetMock.mockImplementation((path: string) => {
    if (path === "/api/plants") {
      return Promise.resolve({
        data: [
          {
            id: "plant-1",
            commonName: "Foxglove",
            variety: null,
            botanicalName: "Digitalis purpurea",
            prices: [],
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/pot-sizes") {
      return Promise.resolve({
        data: [{ id: "pot-1", name: "9cm" }],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/locations") {
      return Promise.resolve({
        data: [
          {
            id: "loc-1",
            name: "Bench A",
            kind: "Bench",
            parentId: null,
            path: "Bench A",
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/suppliers") {
      return Promise.resolve({
        data: [{ id: "sup-1", name: "Example Seeds" }],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/batches/{id}/passport-draft") {
      return Promise.resolve({
        data: {
          available: 13,
          partA: "Digitalis purpurea",
          partB: "123456",
          partC: "B000004",
          partD: "GB",
          originRule: "Grown in GB",
          problems: [],
          xylellaHost: false,
          propagatingMaterial: false,
          authorisationNeedsConfirmation: false,
          needsActiveGrowthConfirmation: false,
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/passports") {
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/customers") {
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/batches/{id}") {
      return Promise.resolve({
        data: {
          id: "batch-1",
          traceabilityCode: "B000004",
          plantId: "plant-1",
          commonName: "Foxglove",
          variety: null,
          source: "SeedLot",
          quantity: 40,
          originCountry: "GB",
          startedAt: "2026-04-01T09:00:00Z",
          startCanChange: true,
          sown: { measure: "Counted", amount: 40, packetSays: null },
          receivedPassports: 0,
          splitInto: 0,
          containers: [],
          photos: [],
          purpose: "ForSale",
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/treatments/choices") {
      return Promise.resolve({
        data: { products: [], doses: [], areas: [] },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/batches/{id}/seedling-guess") {
      return Promise.resolve({
        data: null,
        response: new Response("null", { status: 200 }),
      });
    }
    return Promise.resolve({
      data: [],
      response: new Response("[]", { status: 200 }),
    });
  });
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("Stepper and every screen using it refuse numbers that are too big", () => {
  it("Stepper refuses a number above max instead of silently clamping it", () => {
    render(Stepper, { value: 1, max: 13 });
    const { stepper } = typeIntoStepper(host, "200");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain("1 to 13");
  });

  it("Lose refuses 200 on a tray of 13, explains why, and disables reason buttons", () => {
    render(Lose, {
      container: makeContainer(13),
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    const { stepper } = typeIntoStepper(host, "200");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain(
      "There are only 13 here. Type a number from 1 to 13, or count the tray.",
    );
    const damping = findButton(host, "Damping off");
    expect(damping?.disabled).toBe(true);
    damping?.click();
    expect(recordWorkMock).not.toHaveBeenCalled();
  });

  it("Sell refuses 20 on a tray of 13, explains why, and disables Record the sale", async () => {
    render(Sell, {
      container: makeContainer(13),
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    const { stepper } = typeIntoStepper(host, "20");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain(
      "There are only 13 here. Type a number from 1 to 13, or count the tray.",
    );
    const submit = findButton(host, /Record the sale/);
    expect(submit?.disabled).toBe(true);
    submit?.click();
    expect(recordWorkMock).not.toHaveBeenCalled();
  });

  it("IssuePassport refuses 20 on a tray of 13 and disables Issue passport", async () => {
    render(IssuePassport, {
      containerId: "container-1",
      batchId: "batch-1",
    });
    await settle();
    findButton(host, "Issue a passport")?.click();
    await settle();

    // Fill the other required fields so only the oversized number blocks issuing.
    const toInput = host.querySelector<HTMLInputElement>(
      "input[list='passport-customers']",
    );
    toInput!.value = "Trade Buyer";
    toInput!.dispatchEvent(new Event("input", { bubbles: true }));
    const examined = host.querySelector<HTMLInputElement>(
      "input[type='checkbox']",
    );
    examined!.checked = true;
    examined!.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();

    const { stepper } = typeIntoStepper(host, "20");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain("1 to 13");
    const issueBtn = findButton(host, "Issue passport");
    expect(issueBtn?.disabled).toBe(true);
    issueBtn?.click();
    expect(apiPostMock).not.toHaveBeenCalled();
  });

  it("Count refuses a number above max (1,000,000) and disables Done", () => {
    render(Count, {
      container: makeContainer(13),
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    const { stepper } = typeIntoStepper(host, "2000000");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain(
      "0 to 1,000,000",
    );
    const done = findButton(host, "Done");
    expect(done?.disabled).toBe(true);
    done?.click();
    expect(recordWorkMock).not.toHaveBeenCalled();
  });

  it("Germinate refuses a number above max (1,000,000) and disables Save this number", async () => {
    render(Germinate, {
      container: makeContainer(0, true),
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    const { stepper } = typeIntoStepper(host, "2000000");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain(
      "0 to 1,000,000",
    );
    const saveBtn = findButton(host, "Save this number");
    expect(saveBtn?.disabled).toBe(true);
    saveBtn?.click();
    expect(recordWorkMock).not.toHaveBeenCalled();
  });

  it("Transfer refuses a number larger than the tray count and blocks Done", async () => {
    render(Transfer, {
      container: makeContainer(13),
      type: "PottedOn",
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    const { stepper } = typeIntoStepper(host, "40");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain("1 to 13");
    const done = findButton(host, "Done");
    done?.click();
    await settle();
    expect(recordWorkMock).not.toHaveBeenCalled();
  });

  it("StartBatch refuses a number above max (1,000,000) and disables Next", async () => {
    render(StartBatch, {
      prefill: {
        supplierId: "sup-1",
        quantity: 20,
        description: "Foxglove",
        plantId: "plant-1",
        plantName: "Foxglove",
        source: "BoughtIn",
      },
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    // Advance to step 2 if still on step 1
    if (!host.querySelector(".stepper")) {
      const plantBtn = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Foxglove"),
      );
      plantBtn?.click();
      await settle();
    }
    const { stepper } = typeIntoStepper(host, "2000000");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain(
      "1 to 1,000,000",
    );
    const nextBtn = findButton(host, "Next");
    expect(nextBtn?.disabled).toBe(true);
  });

  it("EditBatch refuses a number above max (1,000,000) and blocks continuing", async () => {
    render(EditBatch, {
      batchId: "batch-1",
      initialStep: 2,
      onSaved: vi.fn(),
      onCancel: vi.fn(),
    });
    await settle();
    const { stepper } = typeIntoStepper(host, "2000000");
    expect(stepper.querySelector("[data-testid='quantity']")).toBeNull();
    expect(stepper.querySelector(".problem")?.textContent).toContain(
      "1 to 1,000,000",
    );
    const nextBtn = findButton(host, "Next");
    nextBtn?.click();
    await settle();
    // Must stay on step 2 (stepper still visible) and never advance
    expect(host.querySelector(".stepper")).toBeTruthy();
    // Said once, beside the button pressed, and not again at the top of the page.
    expect(host.querySelector(".form-footer [role='alert']")).toBeTruthy();
    expect(host.querySelector(".action-problem")).toBeNull();
  });
});

describe("Every action on a tray ends the same way", () => {
  it.each([
    ["Count", Count, {}],
    ["Germinated", Germinate, {}],
    ["Lost", Lose, {}],
    ["Move", Move, {}],
    ["Note", Note, {}],
    ["Sold", Sell, {}],
    ["Treated", Treat, {}],
    ["Pot on", Transfer, { type: "PottedOn" }],
  ])(
    "%s has one Cancel in the finishing bar and no second Back",
    async (_name, Screen, more) => {
      const onCancel = vi.fn();
      render(Screen, {
        container: makeContainer(13),
        onDone: vi.fn(),
        onCancel,
        ...more,
      });
      await settle();
      const ways = Array.from(host.querySelectorAll("button")).filter(
        (button) => /^(Cancel|Back)$/.test(button.textContent?.trim() ?? ""),
      );
      expect(ways.map((button) => button.textContent?.trim())).toEqual([
        "Cancel",
      ]);
      expect(ways[0].closest(".form-footer")).toBeTruthy();
      ways[0].click();
      expect(onCancel).toHaveBeenCalledTimes(1);
    },
  );

  it("Sold still offers Back while the tray has to be counted first", async () => {
    render(Sell, {
      container: makeContainer(0, true),
      onDone: vi.fn(),
      onCancel: vi.fn(),
      onCount: vi.fn(),
    });
    await settle();
    expect(findButton(host, "Count this tray")).toBeTruthy();
    expect(findButton(host, "Back")).toBeTruthy();
  });
});
