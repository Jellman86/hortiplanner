// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { SvelteMap } from "svelte/reactivity";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import GettingStartedCard, {
  type GettingStartedStatus,
} from "./GettingStartedCard.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const setFeatureMock = vi.fn();
const loadNeedsMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
  },
}));

vi.mock("../../lib/features.svelte", () => ({
  isOn: () => true,
  setFeature: (...args: unknown[]) => setFeatureMock(...args),
}));

vi.mock("../../lib/needs.svelte", () => ({
  loadNeeds: (...args: unknown[]) => loadNeedsMock(...args),
}));

let host: HTMLDivElement;
const mounted: Record<string, unknown>[] = [];

function render(props: Record<string, unknown>) {
  const inst = mount(GettingStartedCard, {
    target: host,
    props: props as never,
  });
  mounted.push(inst);
  flushSync();
  return inst;
}

function findButton(label: string | RegExp) {
  return Array.from(host.querySelectorAll("button")).find((button) => {
    const text = button.textContent?.trim() ?? "";
    return typeof label === "string" ? text === label : label.test(text);
  });
}

async function settle() {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  flushSync();
}

const emptyOwnerStatus: GettingStartedStatus = {
  dismissed: false,
  steps: {
    nurseryDetailsDone: false,
    passportsDecided: false,
    placesDone: false,
    potSizesDone: false,
    stockStarted: false,
    firstBatchDone: false,
    nurseryName: null,
    address: null,
    registrationNumber: null,
    passportsOn: true,
    sellsTradeOrDistance: null,
  },
};

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  setFeatureMock.mockReset();
  loadNeedsMock.mockReset();
  apiGetMock.mockResolvedValue({
    data: [],
    response: new Response("[]", { status: 200 }),
  });
  apiPostMock.mockResolvedValue({
    data: { id: "new-1" },
    response: new Response(JSON.stringify({ id: "new-1" }), { status: 201 }),
  });
  apiPutMock.mockResolvedValue({
    data: undefined,
    response: new Response(null, { status: 204 }),
  });
  setFeatureMock.mockResolvedValue("");
  loadNeedsMock.mockResolvedValue(undefined);
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("GettingStartedCard (J-01)", () => {
  it("shows all 6 steps and 'These can wait' to a new owner, and saves nursery name & address inline without wiping existing fields", async () => {
    const onRefresh = vi.fn().mockResolvedValue(undefined);
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: null,
            address: null,
            phone: "01234",
            email: null,
            website: null,
            registrationNumber: null,
            vatNumber: null,
            hasLogo: false,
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

    render({
      isOwner: true,
      atBench: false,
      status: emptyOwnerStatus,
      onRefresh,
      onDismiss: vi.fn(),
      onOpenSupplierInvoice: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });

    expect(host.textContent).toContain("Get your nursery ready");
    expect(host.textContent).toContain("0 of 6 done");
    expect(host.textContent).toContain("These can wait:");

    const nameInput = host.querySelector<HTMLInputElement>(
      'input[placeholder="Meadowbrook Nursery"]',
    )!;
    const addrInput = host.querySelector<HTMLTextAreaElement>("textarea")!;
    nameInput.value = "Meadowbrook Nursery";
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    addrInput.value = "1 Lane, Bakewell";
    addrInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Save name and address/)?.click();
    await settle();

    expect(apiPutMock).toHaveBeenCalledWith(
      "/api/settings/nursery",
      expect.objectContaining({
        body: expect.objectContaining({
          name: "Meadowbrook Nursery",
          address: "1 Lane, Bakewell",
          phone: "01234",
        }),
      }),
    );
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("explains plant passports and requires explicit confirmation before turning them off", async () => {
    const onRefresh = vi.fn().mockResolvedValue(undefined);
    render({
      isOwner: true,
      atBench: false,
      status: {
        dismissed: false,
        steps: { ...emptyOwnerStatus.steps!, nurseryDetailsDone: true },
      },
      onRefresh,
      onDismiss: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });

    findButton(/No, only face to face/)?.click();
    flushSync();
    // Clicking No does NOT silently turn off Passports yet
    expect(setFeatureMock).not.toHaveBeenCalled();
    expect(host.textContent).toContain("Turning them off hides");

    findButton("Turn off plant passports")?.click();
    await settle();
    expect(setFeatureMock).toHaveBeenCalledWith("Passports", false);
    expect(savedNursery()).toMatchObject({ sellsTradeOrDistance: false });
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("lets a nursery outside the UK turn off UK plant passports without answering for how it sells", async () => {
    atStep2();
    findButton("Our nursery isn't in the UK")!.click();
    flushSync();
    expect(setFeatureMock).not.toHaveBeenCalled();
    expect(host.textContent).toMatch(/Check your own\s+country's\s+rules/);

    findButton("Turn off UK plant passports")!.click();
    await settle();
    expect(setFeatureMock).toHaveBeenCalledWith("Passports", false);
    expect(
      apiPutMock.mock.calls.filter(([path]) =>
        String(path).includes("/settings/nursery"),
      ),
    ).toHaveLength(0);
  });

  it("says why plant passports can't be turned off, and stays on the question", async () => {
    const reason =
      "Plant passports can't be turned off while plants are on a plant health hold.";
    setFeatureMock.mockResolvedValue(reason);
    atStep2();
    findButton(/No, only face to face/)!.click();
    flushSync();
    findButton("Turn off plant passports")!.click();
    await settle();

    expect(host.querySelector('[role="alert"]')?.textContent).toBe(reason);
    expect(findButton("Turn off plant passports")).toBeTruthy();
  });

  function savedNursery() {
    const calls = apiPutMock.mock.calls.filter(
      ([path]) => path === "/api/settings/nursery",
    );
    expect(calls).toHaveLength(1);
    return (calls[0][1] as { body: Record<string, unknown> }).body;
  }

  function atStep2(
    changes: Partial<NonNullable<GettingStartedStatus["steps"]>> = {},
  ) {
    const held = new SvelteMap<string, GettingStartedStatus>();
    const steps = {
      ...emptyOwnerStatus.steps!,
      nurseryDetailsDone: true,
      ...changes,
    };
    held.set("status", { dismissed: false, steps });
    // The server counts the step as done once either answer is saved.
    const onRefresh = vi.fn(async () => {
      held.set("status", {
        dismissed: false,
        steps: { ...steps, passportsDecided: true },
      });
    });
    render({
      isOwner: true,
      atBench: false,
      get status() {
        return held.get("status");
      },
      onRefresh,
      onDismiss: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });
    return onRefresh;
  }

  it("keeps passports on for a nursery that sells only in person, and saves that answer", async () => {
    const onRefresh = atStep2();
    findButton(/No, only face to face/)!.click();
    flushSync();
    findButton("Keep plant passports on")!.click();
    await settle();

    expect(savedNursery()).toMatchObject({
      sellsTradeOrDistance: false,
      setsTradeOrDistance: true,
    });
    expect(setFeatureMock).not.toHaveBeenCalled();
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("saves that the nursery sells to businesses even when its number comes later, and moves on to places", async () => {
    atStep2();
    findButton(/Yes, one or more of these/)!.click();
    flushSync();
    findButton(/I'll add it later/)!.click();
    await settle();

    expect(savedNursery()).toMatchObject({ sellsTradeOrDistance: true });
    expect(host.textContent).toContain("First growing area");
  });

  it("opens the next step that isn't done when the number comes later", async () => {
    atStep2({ placesDone: true });
    findButton(/Yes, one or more of these/)!.click();
    flushSync();
    findButton(/I'll add it later/)!.click();
    await settle();

    expect(host.textContent).not.toContain("First growing area");
    expect(findButton(/Add chosen pot sizes/)).toBeTruthy();
  });

  it("starts the keyboard at the next step's heading, and says it's saving on the button pressed", async () => {
    atStep2();
    findButton(/Yes, one or more of these/)!.click();
    flushSync();
    findButton(/I'll add it later/)!.click();
    flushSync();
    expect(findButton("Saving…")?.classList).toContain("secondary");
    expect(findButton("Save registration number")).toBeTruthy();
    await settle();

    expect(document.activeElement?.textContent).toContain("Say where you grow");
    expect(document.activeElement?.getAttribute("aria-expanded")).toBe("true");
  });

  it("stays on the question and says so when the answer can't be saved", async () => {
    const onRefresh = atStep2();
    apiPutMock.mockResolvedValue({
      data: undefined,
      response: new Response(null, { status: 500 }),
    });
    findButton(/No, only face to face/)!.click();
    flushSync();
    findButton("Turn off plant passports")!.click();
    await settle();

    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      "Your answer couldn't be saved just now",
    );
    expect(setFeatureMock).not.toHaveBeenCalled();
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("shows the answer already given in Nursery details", () => {
    atStep2({ sellsTradeOrDistance: true });
    expect(
      findButton(/Yes, one or more of these/)!.getAttribute("aria-pressed"),
    ).toBe("true");
    expect(host.textContent).toContain("APHA registration number");
  });

  it("creates site, growing area and numbered benches in one go on step 3", async () => {
    const onRefresh = vi.fn().mockResolvedValue(undefined);
    render({
      isOwner: true,
      atBench: false,
      status: {
        dismissed: false,
        steps: {
          ...emptyOwnerStatus.steps!,
          nurseryDetailsDone: true,
          passportsDecided: true,
        },
      },
      onRefresh,
      onDismiss: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });
    await settle();

    const benchesInput = host.querySelector<HTMLInputElement>(
      'input[type="number"]',
    )!;
    benchesInput.value = "4";
    benchesInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Save places/)?.click();
    await settle();

    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/locations",
      expect.objectContaining({
        body: expect.objectContaining({ kind: "Site", name: "Main nursery" }),
      }),
    );
    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/locations",
      expect.objectContaining({
        body: expect.objectContaining({
          kind: "Greenhouse",
          name: "Greenhouse 1",
        }),
      }),
    );
    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/locations/several",
      expect.objectContaining({
        body: expect.objectContaining({ kind: "Bench", from: 1, to: 4 }),
      }),
    );
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("Review fix 4: keeps step 3 open with error when benches fail, and retrying adds only the benches", async () => {
    let benchCalls = 0;
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/locations") {
        return Promise.resolve({
          data: { id: `loc-${apiPostMock.mock.calls.length}` },
          response: new Response("{}", { status: 201 }),
        });
      }
      if (path === "/api/locations/several") {
        benchCalls += 1;
        if (benchCalls === 1) {
          return Promise.resolve({
            data: undefined,
            response: new Response("{}", { status: 500 }),
          });
        }
        return Promise.resolve({
          data: { ids: ["b1", "b2"] },
          response: new Response("{}", { status: 201 }),
        });
      }
      return Promise.resolve({
        data: {},
        response: new Response("{}", { status: 200 }),
      });
    });

    const box = new SvelteMap<string, GettingStartedStatus>([
      [
        "status",
        {
          dismissed: false,
          steps: {
            ...emptyOwnerStatus.steps!,
            nurseryDetailsDone: true,
            passportsDecided: true,
          },
        },
      ],
    ]);

    render({
      isOwner: true,
      atBench: false,
      get status() {
        return box.get("status")!;
      },
      onRefresh: async () => {
        const cur = box.get("status")!;
        box.set("status", {
          dismissed: false,
          steps: { ...cur.steps!, placesDone: true },
        });
        flushSync();
      },
      onDismiss: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });
    await settle();

    const benchesInput = host.querySelector<HTMLInputElement>(
      'input[type="number"]',
    )!;
    benchesInput.value = "2";
    benchesInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton(/Save places/)!.click();
    await settle();

    // Step 3 must remain open and show the bench failure alert even though placesDone flipped true
    const alert = host.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("benches couldn't be added");

    // Retrying must only call /api/locations/several (not create site or growing area again)
    apiPostMock.mockClear();
    findButton(/Add benches|Save places/)!.click();
    await settle();

    expect(apiPostMock).toHaveBeenCalledTimes(1);
    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/locations/several",
      expect.objectContaining({
        body: expect.objectContaining({ kind: "Bench", from: 1, to: 2 }),
      }),
    );
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });

  it("Review fix 7: refreshes progress, stays open and names the failed pot size on partial failure", async () => {
    let potCalls = 0;
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/pot-sizes") {
        potCalls += 1;
        if (potCalls === 1) {
          return Promise.resolve({
            data: { id: "pot-1" },
            response: new Response("{}", { status: 201 }),
          });
        }
        return Promise.resolve({
          data: undefined,
          response: new Response("{}", { status: 500 }),
        });
      }
      return Promise.resolve({
        data: {},
        response: new Response("{}", { status: 200 }),
      });
    });

    const box = new SvelteMap<string, GettingStartedStatus>([
      [
        "status",
        {
          dismissed: false,
          steps: {
            ...emptyOwnerStatus.steps!,
            nurseryDetailsDone: true,
            passportsDecided: true,
            placesDone: true,
          },
        },
      ],
    ]);
    let refreshCount = 0;

    render({
      isOwner: true,
      atBench: false,
      get status() {
        return box.get("status")!;
      },
      onRefresh: async () => {
        refreshCount += 1;
        const cur = box.get("status")!;
        box.set("status", {
          dismissed: false,
          steps: { ...cur.steps!, potSizesDone: true },
        });
        flushSync();
      },
      onDismiss: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });
    await settle();

    // Tick 7cm and 9cm
    const checks = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    );
    checks[0].checked = true;
    checks[0].dispatchEvent(new Event("change", { bubbles: true }));
    checks[1].checked = true;
    checks[1].dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();

    findButton(/Add chosen pot sizes/)!.click();
    await settle();

    expect(refreshCount).toBe(1);
    expect(host.textContent).toContain("4 of 6 done");
    const alert = host.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("9cm");
  });

  it("shows the short first-morning card to staff and nothing on a bench station or when all 6 steps are done", () => {
    render({
      isOwner: false,
      atBench: false,
      status: { dismissed: false, steps: null },
      onRefresh: vi.fn(),
      onDismiss: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });
    expect(host.textContent).toContain("Scan the label on a tray");
    expect(findButton(/Got it, close this/)).toBeTruthy();
    unmount(mounted.pop()!);
    host.innerHTML = "";

    render({
      isOwner: true,
      atBench: true,
      status: emptyOwnerStatus,
      onRefresh: vi.fn(),
      onDismiss: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });
    expect(host.textContent?.trim()).toBe("");
    unmount(mounted.pop()!);
    host.innerHTML = "";

    render({
      isOwner: true,
      atBench: false,
      status: {
        dismissed: false,
        steps: {
          ...emptyOwnerStatus.steps!,
          nurseryDetailsDone: true,
          passportsDecided: true,
          placesDone: true,
          potSizesDone: true,
          stockStarted: true,
          firstBatchDone: true,
        },
      },
      onRefresh: vi.fn(),
      onDismiss: vi.fn(),
      onAddSeedPacket: vi.fn(),
      onAddAlreadyGrowing: vi.fn(),
      onOpenImport: vi.fn(),
      onStartFirstBatch: vi.fn(),
    });
    expect(host.textContent?.trim()).toBe("");
  });
});
