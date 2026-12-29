// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Overview from "./Overview.svelte";
import Production from "./Production.svelte";
import Lifecycles from "./manage/Lifecycles.svelte";
import Locations from "./manage/Locations.svelte";
import Plants from "./manage/Plants.svelte";
import ContainerView from "./work/ContainerView.svelte";
import MoveMany from "./work/MoveMany.svelte";
import PlantCard from "./work/PlantCard.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();

vi.mock("../api/client", () => ({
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

beforeEach(() => {
  localStorage.clear();
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("UD-01 & UD-06: Daily work screens handle 500 and slow loads cleanly", () => {
  it("ContainerView does not call onNotFound on 500; shows error with Try again", async () => {
    apiGetMock.mockResolvedValue(err500);
    const onNotFound = vi.fn();

    render(ContainerView, {
      label: "C000001",
      onDone: vi.fn(),
      onCancel: vi.fn(),
      onNotFound,
    });
    await settle();

    expect(onNotFound).not.toHaveBeenCalled();
    expect(host.textContent).not.toContain("No tray or pot has the label");
    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
    expect(hasButton(/Try again/)).toBe(true);
  });

  it("Production (Trays & bulk work) shows error + Try again and no 'Nothing is growing yet' or 0 counts on 500", async () => {
    apiGetMock.mockResolvedValue(err500);

    render(Production, {
      onOpen: vi.fn(),
      onNewBatch: vi.fn(),
      onBack: vi.fn(),
    });
    await settle();

    expect(host.textContent).not.toContain("Nothing is growing yet");
    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
    expect(hasButton(/Try again/)).toBe(true);
    expect(hasButton(/Choose several/)).toBe(false);
    expect(
      Array.from(host.querySelectorAll(".chip-count")).some(
        (el) => el.textContent?.trim() === "0",
      ),
    ).toBe(false);
  });

  it("Plants shows error + Try again, no 'There are no plants yet', and no add/search form on 500", async () => {
    apiGetMock.mockResolvedValue(err500);

    render(Plants, { canManage: true, onBack: vi.fn() });
    await settle();

    expect(host.textContent).not.toContain("There are no plants yet");
    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
    expect(hasButton(/Try again/)).toBe(true);
    expect(host.querySelector("input[type='search']")).toBeNull();
  });

  it("Plants does not show 'There are no plants yet' while loading slowly", () => {
    apiGetMock.mockReturnValue(new Promise(() => {}));

    render(Plants, { canManage: true, onBack: vi.fn() });

    expect(host.textContent).not.toContain("There are no plants yet");
    expect(host.textContent).toMatch(/Loading/i);
  });

  it("PlantCard shows error + Try again instead of staying on 'Opening this plant…' on 500", async () => {
    apiGetMock.mockResolvedValue(err500);

    render(PlantCard, { plantId: "plant-1", canManage: true, onBack: vi.fn() });
    await settle();

    expect(host.textContent).not.toContain("Opening this plant");
    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
    expect(hasButton(/Try again/)).toBe(true);
  });

  it("MoveMany shows error + Try again and disables moving when places return 500", async () => {
    apiGetMock.mockResolvedValue(err500);

    render(MoveMany, { onFinished: vi.fn() });
    await settle();

    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
    expect(hasButton(/Try again/)).toBe(true);
    expect(hasButton("Move it")).toBe(false);
  });

  it("Locations shows error + Try again, no 'There are no places yet', and hides Add a place on 500", async () => {
    apiGetMock.mockResolvedValue(err500);

    render(Locations, { canManage: true, onBack: vi.fn() });
    await settle();

    expect(host.textContent).not.toContain("There are no places yet");
    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
    expect(hasButton(/Try again/)).toBe(true);
    expect(hasButton(/Add a place/)).toBe(false);
  });

  it("Lifecycles shows error + Try again, no 'Nothing is growing yet', and no 0 counts on 500", async () => {
    apiGetMock.mockResolvedValue(err500);

    render(Lifecycles, { isOwner: true, onBack: vi.fn() });
    await settle();

    expect(host.textContent).not.toContain("Nothing is growing yet");
    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
    expect(hasButton(/Try again/)).toBe(true);
    expect(hasButton(/Start a batch/)).toBe(false);
    expect(host.textContent).not.toContain(
      "We don't know where these came from (0)",
    );
  });

  it("Overview shows error + Try again instead of zero counts on 500", async () => {
    apiGetMock.mockResolvedValue(err500);

    render(Overview, { onOpen: vi.fn() });
    await settle();

    expect(host.textContent).not.toContain("plants growing");
    expect(host.textContent).not.toContain("owed to suppliers");
    expect(host.querySelector("[role='alert']")?.textContent).toMatch(
      /couldn't/i,
    );
    expect(hasButton(/Try again/)).toBe(true);
  });
});
