// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NurseryDetails from "./NurseryDetails.svelte";

const apiGetMock = vi.fn();
const apiPutMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    POST: vi.fn(),
    DELETE: vi.fn(),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

let host: HTMLDivElement;
let shown: Record<string, unknown> | null = null;

async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 0));
  flushSync();
}

function setInput(input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  flushSync();
}

const button = (words: string) =>
  [...host.querySelectorAll("button")].find((item) =>
    item.textContent?.includes(words),
  );

function nurseryPayload(overrides: Record<string, unknown> = {}) {
  return {
    name: "Meadowbrook Nursery",
    address: "1 Nursery Lane",
    phone: null,
    email: null,
    website: null,
    registrationNumber: "123456",
    vatNumber: null,
    hasLogo: false,
    vatRegistered: false,
    paymentTermsDays: 30,
    paymentDetails: null,
    authorisationRenewsOn: null,
    setsRenewal: true,
    passportAuthorisationStatus: "Yes",
    setsAuthorisationStatus: true,
    sellsTradeOrDistance: true,
    setsTradeOrDistance: true,
    countNotForNurserySpending: false,
    clearRegistrationNumber: false,
    version: 2,
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPutMock.mockReset();
});

afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  host.remove();
});

describe("Nursery details concurrency guard", () => {
  it("sends the loaded version, advances it from ETag on save, and offers Reload the latest details on a stale conflict", async () => {
    let serverDetails = nurseryPayload({
      version: 2,
      name: "Meadowbrook Nursery",
    });
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: { ...serverDetails },
          response: new Response("{}", {
            status: 200,
            headers: { ETag: `"${serverDetails.version}"` },
          }),
        });
      }
      return Promise.resolve({
        data: { standard: 20, reduced: 5, changes: [] },
        response: new Response("{}", { status: 200 }),
      });
    });

    shown = mount(NurseryDetails, {
      target: host,
      props: { onBack: vi.fn() },
    });
    await settle();

    const nameInput = [...host.querySelectorAll("input")].find((item) =>
      item.closest("label")?.textContent?.trim().startsWith("Name"),
    )!;

    // First save succeeds and updates version from the ETag header.
    apiPutMock.mockResolvedValueOnce({
      response: new Response(null, { status: 204, headers: { ETag: '"3"' } }),
    });
    setInput(nameInput, "Example Nursery");
    button("Save details")!.click();
    await settle();

    expect(apiPutMock.mock.calls[0]?.[1]).toMatchObject({
      body: { name: "Example Nursery", version: 2 },
    });

    // Second save sends version 3, and another device has already saved version 4 -> 409 StaleDetails.
    serverDetails = nurseryPayload({
      version: 4,
      name: "Other Device Nursery",
    });
    apiPutMock.mockResolvedValueOnce({
      error: { problem: "StaleDetails" },
      response: new Response('{"problem":"StaleDetails"}', { status: 409 }),
    });
    setInput(nameInput, "Stale Edit Nursery");
    button("Save details")!.click();
    await settle();

    expect(apiPutMock.mock.calls[1]?.[1]).toMatchObject({
      body: { name: "Stale Edit Nursery", version: 3 },
    });
    const alert = host.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("changed on another device");

    const reloadBtn = button("Reload the latest details");
    expect(reloadBtn).toBeTruthy();
    reloadBtn!.click();
    await settle();

    expect(nameInput.value).toBe("Other Device Nursery");
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });
});
