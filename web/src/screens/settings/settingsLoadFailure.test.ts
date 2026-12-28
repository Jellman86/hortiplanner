// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AssistantSettings from "./AssistantSettings.svelte";
import EmailSettings from "./EmailSettings.svelte";
import NurseryDetails from "./NurseryDetails.svelte";
import VatRatesCard from "./VatRatesCard.svelte";

const apiGetMock = vi.fn();
const apiPutMock = vi.fn();
const apiPostMock = vi.fn();
const apiDeleteMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    DELETE: (...args: unknown[]) => apiDeleteMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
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

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPutMock.mockReset();
  apiPostMock.mockReset();
  apiDeleteMock.mockReset();
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("OWN-1: Settings pages refuse to show empty saveable forms when load returns 500", () => {
  it("NurseryDetails shows error + Try again and no Save details button on 500", async () => {
    apiGetMock.mockResolvedValue({
      data: undefined,
      response: new Response("Error", { status: 500 }),
    });

    render(NurseryDetails, { onBack: vi.fn() });
    await settle();

    const text = host.textContent ?? "";
    expect(text).toContain("The nursery's details couldn't be loaded");
    expect(
      Array.from(host.querySelectorAll("button")).some((b) =>
        b.textContent?.includes("Try again"),
      ),
    ).toBe(true);
    expect(
      Array.from(host.querySelectorAll("button")).some((b) =>
        b.textContent?.includes("Save details"),
      ),
    ).toBe(false);
    expect(apiPutMock).not.toHaveBeenCalled();
  });

  it("AssistantSettings shows error + Try again, hides 'No key has been added yet', and offers no Save on 500", async () => {
    apiGetMock.mockResolvedValue({
      data: undefined,
      response: new Response("Error", { status: 500 }),
    });

    render(AssistantSettings, { onBack: vi.fn() });
    await settle();

    const text = host.textContent ?? "";
    expect(text).toContain("couldn't be loaded");
    expect(text).not.toContain("No key has been added yet");
    expect(
      Array.from(host.querySelectorAll("button")).some((b) =>
        b.textContent?.includes("Try again"),
      ),
    ).toBe(true);
    expect(
      Array.from(host.querySelectorAll("button")).some(
        (b) => b.textContent?.trim() === "Save",
      ),
    ).toBe(false);
  });

  it("EmailSettings shows error + Try again and no Save email settings button on 500", async () => {
    apiGetMock.mockResolvedValue({
      data: undefined,
      response: new Response("Error", { status: 500 }),
    });

    render(EmailSettings, { onBack: vi.fn() });
    await settle();

    const text = host.textContent ?? "";
    expect(text).toContain("couldn't be loaded");
    expect(
      Array.from(host.querySelectorAll("button")).some((b) =>
        b.textContent?.includes("Try again"),
      ),
    ).toBe(true);
    expect(
      Array.from(host.querySelectorAll("button")).some((b) =>
        b.textContent?.includes("Save email settings"),
      ),
    ).toBe(false);
  });

  it("VatRatesCard shows error + Try again and disables Save the VAT rates on 500", async () => {
    apiGetMock.mockResolvedValue({
      data: undefined,
      response: new Response("Error", { status: 500 }),
    });

    render(VatRatesCard, { vatRegistered: true });
    await settle();

    const text = host.textContent ?? "";
    expect(text).toContain("The VAT rates couldn't be fetched just now");
    expect(
      Array.from(host.querySelectorAll("button")).some((b) =>
        b.textContent?.includes("Try again"),
      ),
    ).toBe(true);
    const saveButton = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Save the VAT rates"),
    );
    expect(saveButton?.disabled).toBe(true);
    expect(apiPutMock).not.toHaveBeenCalled();
  });
});
