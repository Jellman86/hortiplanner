// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BenchCheck } from "../lib/benchHealth";
import type { Outcome, WorkRequest } from "../lib/work";
import Production from "./Production.svelte";
import Consumables from "./manage/Consumables.svelte";
import LifecycleTimeline from "./manage/LifecycleTimeline.svelte";
import Purchases from "./manage/Purchases.svelte";
import SeedStock from "./manage/SeedStock.svelte";
import SeedStockDetail from "./manage/SeedStockDetail.svelte";
import SignInLevel from "./settings/SignInLevel.svelte";
import BenchHealthList from "./work/BenchHealthList.svelte";
import StartBatch from "./work/StartBatch.svelte";

// What someone typed or chose is what gets saved, against the thing they were looking at.

const { get, post, put, submit, on } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  submit: vi.fn(),
  on: { Passports: true } as Record<string, boolean>,
}));

vi.mock("../api/client", () => ({
  api: { GET: get, POST: post, PUT: put, DELETE: vi.fn() },
  sessionEnded: "hortiplanner:session-ended",
}));
vi.mock("../lib/features.svelte", () => ({
  isOn: (feature: string) => on[feature] ?? true,
  anyOn: () => true,
}));
vi.mock("../lib/work", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/work")>()),
  submit: (request: WorkRequest) => submit(request),
}));

const ok = (data: unknown, status = 200) => ({
  data,
  response: new Response(null, { status }),
});
const refused = (status: number, error: object = {}) => ({
  data: undefined,
  error,
  response: new Response(JSON.stringify(error), { status }),
});

let host: HTMLDivElement;
let answers: Record<string, unknown>;
let mounted: Record<string, unknown>[] = [];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function show(Component: any, props: Record<string, unknown> = {}) {
  mounted.push(mount(Component, { target: host, props }));
  await settle();
}

async function settle() {
  for (let i = 0; i < 6; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
  }
}

const words = (element: Element | null | undefined) =>
  (element?.textContent ?? "").replace(/\s+/g, " ").trim();

const button = (name: RegExp, root: ParentNode = host) =>
  [...root.querySelectorAll("button")].find(
    (one) =>
      name.test(words(one)) || name.test(one.getAttribute("aria-label") ?? ""),
  );

async function press(name: RegExp, root: ParentNode = host) {
  const found = button(name, root);
  expect(found, `a button called ${name}`).toBeTruthy();
  found!.click();
  await settle();
}

const field = <T extends Element = HTMLInputElement>(label: string) =>
  [...host.querySelectorAll("label")]
    .find((one) => words(one).startsWith(label))
    ?.querySelector<Element>("input, select, textarea") as T;

async function type(label: string, value: string) {
  await fill(field(label), value);
}

async function fill(input: HTMLInputElement | null, value: string) {
  expect(input, "a box to fill in").toBeTruthy();
  input!.value = value;
  input!.dispatchEvent(new Event("input", { bubbles: true }));
  input!.dispatchEvent(new Event("change", { bubbles: true }));
  await settle();
}

const plant = (id: string, commonName: string) => ({
  id,
  commonName,
  variety: null,
  botanicalName: null,
  archived: false,
  hasPhoto: false,
  prices: [],
  vatBand: "Zero",
});

const packet = (id: string, changes: object = {}) => ({
  id,
  description: "Basil packet",
  unit: "Packets",
  initialAmount: 2,
  usedAmount: 0,
  remainingAmount: 2,
  remainingUncertain: false,
  status: "Held",
  plantId: null,
  plantName: null,
  botanicalName: null,
  supplierId: null,
  supplierName: null,
  locationId: null,
  locationName: null,
  seedsPerPacket: null,
  packetSays: null,
  sourceReference: null,
  sowBy: null,
  originCountry: "",
  supplierDocumentRef: null,
  notes: null,
  acquiredOn: "2026-12-20",
  purchaseLineId: null,
  setAside: false,
  ownSavedSeed: false,
  parentBatchId: null,
  passportRequirement: "NotNeeded",
  hasValidPassport: false,
  batchCount: 0,
  ...changes,
});

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  answers = {};
  on.Passports = true;
  get.mockImplementation((path: string) =>
    Promise.resolve(ok(answers[path] ?? [])),
  );
  post.mockResolvedValue(ok({ id: "new-1" }, 201));
  put.mockResolvedValue(ok(undefined, 204));
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, "", "/");
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
});

afterEach(() => {
  for (const one of mounted) void unmount(one);
  mounted = [];
  host.remove();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe("a seed packet picked after a batch whose reply never came", () => {
  it("starts its own batch", async () => {
    answers = {
      "/api/plants": [plant("tomato", "Tomato"), plant("basil", "Basil")],
      "/api/seed-stock": [packet("stock-basil", { plantId: "basil" })],
      "/api/locations": [
        {
          id: "bench-1",
          name: "Bench A",
          path: "Main Nursery / Bench A",
          kind: "Bench",
          parentId: "site-1",
          archived: false,
        },
      ],
      "/api/events/recent": [],
    };
    submit.mockResolvedValue({ kind: "unreachable" } satisfies Outcome);
    await show(StartBatch, {
      userId: "user-1",
      isOwner: true,
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });
    const goToLastStep = async () => {
      for (let i = 0; i < 8 && !button(/^Start batch$/); i += 1) {
        await press(/^(Next|Skip photos|Back to check)$/);
      }
    };

    await press(/Tomato/);
    await goToLastStep();
    await press(/^Start batch$/);
    await press(/^Change plant$/);
    await press(/Sow from Seed store/);
    await press(/Basil packet/);
    await goToLastStep();
    await press(/^Start batch$/);

    const [tomato, basil] = submit.mock.calls.map(([request]) => request.body);
    expect(tomato.plantId).toBe("tomato");
    expect(basil.plantId).toBe("basil");
    expect(basil.eventId).not.toBe(tomato.eventId);
  });
});

describe("a seed packet with no country of origin, with UK plant passports off", () => {
  beforeEach(() => {
    on.Passports = false;
  });

  const detail = () => ({
    item: packet("stock-1"),
    batches: [],
    adjustments: [],
    certificateChanges: [],
    passports: [],
    germinationChecks: [],
    photos: [],
  });

  it("can be edited without choosing one", async () => {
    await show(SeedStockDetail, {
      detail: detail(),
      plants: [],
      suppliers: [],
      locations: [],
      isOwner: true,
      onBack: vi.fn(),
      onRefresh: vi.fn(),
      onSow: vi.fn(),
    });
    await press(/^Edit details$/);
    expect(field<HTMLSelectElement>("Country of origin").value).toBe("");
    await press(/^Save details$/);

    expect(put).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[0][1].body.originCountry).toBe("");
  });

  it("asks for the code when the country is somewhere else", async () => {
    await show(SeedStockDetail, {
      detail: detail(),
      plants: [],
      suppliers: [],
      locations: [],
      isOwner: true,
      onBack: vi.fn(),
      onRefresh: vi.fn(),
      onSow: vi.fn(),
    });
    await press(/^Edit details$/);
    await type("Country of origin", "other");
    await press(/^Save details$/);

    expect(put).not.toHaveBeenCalled();
    expect(host.textContent).toContain("two-letter country of origin");
  });

  it("isn't given one when it's matched to a plant", async () => {
    await show(LifecycleTimeline, {
      detail: {
        summary: {
          id: "stock-1",
          kind: "seed-stock",
          plantId: null,
          plantName: "Basil packet",
          source: "SeedLot",
          stage: "Seed",
          liveTotal: 0,
          sownTotal: 0,
          emergedTotal: 0,
          soldTotal: 0,
          lostTotal: 0,
          uncountedTrays: 0,
          batchCount: 0,
          containerCount: 0,
          purpose: "ForSale",
          startedAt: "2026-12-20T09:00:00Z",
          lastWorkAt: "2026-12-20T09:00:00Z",
          seedRemainingText: "2 packets",
          places: [],
          batchCodes: [],
          trayCodes: [],
          gaps: ["PlantUnmatched"],
        },
        seedStock: packet("stock-1"),
        batches: [],
        containers: [],
        timeline: [],
        milestones: [],
      },
      plants: [plant("basil", "Basil")],
      suppliers: [],
      locations: [],
      isOwner: true,
      onBack: vi.fn(),
      onRefresh: vi.fn(),
    });
    await press(/^Match plant/);
    await press(/^Save plant match$/);

    expect(put).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[0][1].body.originCountry).toBe("");
  });

  it("can be added with Skip details and save", async () => {
    answers["/api/seed-stock/{id}"] = detail();
    await show(SeedStock, {
      isOwner: true,
      userId: "user-1",
      onBack: vi.fn(),
    });
    await press(/^Add seed packet$/);
    await fill(
      host.querySelector('[data-seed-field="description"]'),
      "Basil packet",
    );
    await press(/^Skip details and save$/);

    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][1].body.originCountry).toBe("");
  });
});

describe("a cost typed with a pound sign on a new supplier invoice", () => {
  it("is checked and saved as the amount typed", async () => {
    answers = {
      "/api/suppliers": [
        {
          id: "sup-1",
          name: "Hillside Seeds",
          archived: false,
          supplies: "Seed",
          purchaseCount: 1,
          totalSpend: 40,
        },
      ],
      "/api/settings/vat-rates": { standard: 20, reduced: 5 },
    };
    await show(Purchases, { onBack: vi.fn() });
    await press(/Add a supplier invoice/);
    const supplier = host.querySelector("select")!;
    supplier.value = "sup-1";
    supplier.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    await press(/^Next$/);
    await fill(host.querySelector('[data-field="description"]'), "Compost");
    await fill(host.querySelector('[data-field="net"]'), "£12.50");
    await press(/^Next$/);

    expect(words(host.querySelector(".purchase-review-lines"))).toContain(
      "£12.50",
    );
    await press(/^Save supplier invoice$/);
    expect(post.mock.calls[0][1].body.lines[0].netCost).toBe(12.5);
  });
});

describe("counting one supply while stopping another", () => {
  const supply = (id: string, name: string) => ({
    id,
    name,
    unit: "litres",
    quantity: 5,
    needsCount: false,
    estimated: false,
    archived: false,
    source: null,
  });

  it("keeps each one's count and message apart", async () => {
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true),
    );
    answers["/api/consumables"] = [
      supply("a", "Compost"),
      supply("b", "Plant feed"),
    ];
    put.mockResolvedValue(refused(409, { message: "It's still in use." }));
    await show(Consumables, { onBack: vi.fn() });
    const card = (name: string) =>
      [...host.querySelectorAll("article")].find((one) =>
        words(one).startsWith(name),
      )!;

    await press(/Count/, card("Compost"));
    await type("Amount", "-5");
    await press(/More/, card("Plant feed"));
    await press(/Stop using/, card("Plant feed"));

    expect(put.mock.calls[0][1].body).toEqual({
      quantity: null,
      archived: true,
    });
    expect(words(card("Compost"))).not.toContain("still in use");
    expect(words(host.querySelector('[role="alert"]'))).toBe(
      "It's still in use.",
    );
  });
});

describe("a treatment that covers two places", () => {
  it("keeps the trays already chosen when the place filter changes", async () => {
    const tray = (number: number) => ({
      containerId: `c-${number}`,
      batchId: `b-${number}`,
      labelCode: `C00010${number}`,
      plantName: "Lavender",
      variety: null,
      stage: "Growing",
      quantity: 40,
      locationId: `bench-${number}`,
      locationName: `Greenhouse 1, Bench ${number}`,
      daysInStage: 10,
      purpose: "ForSale",
    });
    const bench = (number: number) => ({
      id: `bench-${number}`,
      name: `Bench ${number}`,
      path: `Greenhouse 1, Bench ${number}`,
      kind: "Bench",
      labelCode: `P000${number}`,
      parentId: null,
      archived: false,
    });
    answers = {
      "/api/production": [tray(1), tray(2)],
      "/api/locations": [bench(1), bench(2)],
      "/api/treatments/choices": { products: [], doses: [], areas: [] },
    };
    await show(Production, {
      startWith: "treat",
      onOpen: vi.fn(),
      onBack: vi.fn(),
      onTreatmentDone: vi.fn(),
    });
    await press(/Greenhouse 1, Bench 1 \(1\)/);
    expect(host.textContent).toContain("1 tray chosen");

    await type("Place", "bench-2");
    expect(host.textContent).toContain("1 tray chosen");
  });
});

describe("a tray opened because its problem needs a note", () => {
  it("stays open, with the keyboard where it was, when there's no problem after all", async () => {
    const check: BenchCheck = {
      id: "c-1",
      labelCode: "C000101",
      placeName: "Bench 1",
      plants: ["Lavender"],
      outcome: "MinorProblem",
      findings: "",
      problem: "Say what you saw.",
    } as BenchCheck;
    const checks = $state([check]);
    await show(BenchHealthList, { checks });
    const tray = host.querySelector(".bench-health-tray")!;
    const clear = button(/^No concerns$/, tray)!;
    clear.focus();
    clear.click();
    await settle();

    expect(document.activeElement).toBe(clear);
    await press(/^Done$/, tray);
    expect(document.activeElement).toBe(button(/^Change/));
  });
});

describe("the sign-in level", () => {
  it("stops asking for a password once another level is chosen", async () => {
    vi.stubGlobal(
      "confirm",
      vi.fn(() => false),
    );
    answers["/api/staff/sign-in-settings"] = { level: "Personal" };
    put.mockResolvedValue(
      refused(403, { problem: "RecentSignInRequired", hasPassword: true }),
    );
    await show(SignInLevel);
    const choose = async (level: string) => {
      host.querySelector<HTMLInputElement>(`input[value="${level}"]`)!.click();
      await settle();
    };

    await choose("Strict");
    expect(host.querySelector('input[type="password"]')).toBeTruthy();
    await choose("Open");
    expect(host.querySelector('input[type="password"]')).toBeNull();
  });
});
