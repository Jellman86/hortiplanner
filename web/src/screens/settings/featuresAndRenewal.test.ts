// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Features from "./Features.svelte";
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function show(Component: any) {
  shown = mount(Component, { target: host, props: { onBack: vi.fn() } });
  await settle();
}

async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 0));
  flushSync();
}

const button = (words: string) =>
  [...host.querySelectorAll("button")].find((item) =>
    item.textContent?.includes(words),
  );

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

describe("Features", () => {
  it("names each switch once and says what to know only while it's off", async () => {
    apiGetMock.mockResolvedValue({
      data: [
        { feature: "Climate", on: false },
        { feature: "Passports", on: true },
      ],
      response: { ok: true },
    });
    await show(Features);
    await settle();

    expect(host.querySelectorAll('[role="switch"]')).toHaveLength(12);

    const climate = host.querySelector<HTMLInputElement>(
      '[aria-describedby="feature-Climate"]',
    )!;
    expect(climate.checked).toBe(false);
    expect(
      host.querySelector(`#${climate.getAttribute("aria-labelledby")}`)
        ?.textContent,
    ).toBe("Sensors and climate");
    expect(host.querySelector("#feature-Climate")?.textContent).toContain(
      "New readings aren't being kept.",
    );
    expect(host.querySelector("#feature-Passports")?.textContent).not.toContain(
      "spray records",
    );
  });

  it("leaves Plant passports on and says why while plants are on hold", async () => {
    apiGetMock.mockResolvedValue({
      data: [{ feature: "Passports", on: true }],
      response: { ok: true },
    });
    apiPutMock.mockResolvedValue({
      error: { problem: "PlantHealthHold" },
      response: { ok: false, status: 409 },
    });
    await show(Features);

    const passports = host.querySelector<HTMLInputElement>(
      '[aria-describedby="feature-Passports"]',
    )!;
    passports.click();
    await settle();
    await settle();

    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      "can't be turned off while plants are on a plant health hold",
    );
    expect(passports.checked).toBe(true);
  });
});

describe("Nursery details", () => {
  it("leaves the renewal date empty until someone chooses it", async () => {
    const details = {
      data: {
        name: "Meadowbrook Nursery",
        address: "1 Nursery Lane",
        registrationNumber: "12345",
        authorisationRenewsOn: null,
        passportAuthorisationStatus: "Yes",
        sellsTradeOrDistance: true,
        hasLogo: false,
      },
      response: { ok: true },
    };
    // The VAT rates card on the same page has nothing to do with this.
    apiGetMock.mockImplementation((path: string) =>
      path === "/api/settings/nursery"
        ? Promise.resolve(details)
        : Promise.resolve({ response: { ok: false } }),
    );
    apiPutMock.mockResolvedValue({ response: { ok: true } });
    await show(NurseryDetails);

    expect(host.textContent).toContain("Plant health authorisation renews on");
    expect(button("Choose a date")).toBeTruthy();
    expect(button("No renewal date")).toBeUndefined();

    button("Save details")!.click();
    await settle();
    expect(apiPutMock.mock.calls[0]?.[1]).toMatchObject({
      body: { authorisationRenewsOn: null },
    });
  });
});
