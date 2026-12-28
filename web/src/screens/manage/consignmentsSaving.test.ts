// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Consignments from "./Consignments.svelte";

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
const tray = {
  containerId: "c1",
  batchId: "b1",
  labelCode: "C000001",
  plantName: "Lavender",
  quantity: 35,
  locationPath: "Bench A",
  stage: "Ready",
};

let host: HTMLDivElement;
let mounted: Record<string, unknown> | null = null;
const settle = async () => {
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
  }
};

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  get.mockImplementation((path: string) =>
    Promise.resolve(ok(path === "/api/production" ? [tray] : [])),
  );
});

afterEach(() => {
  vi.resetAllMocks();
  if (mounted) void unmount(mounted);
  mounted = null;
  host.remove();
});

async function fillIn() {
  mounted = mount(Consignments, {
    target: host,
    props: { onBack: vi.fn(), startNew: true } as never,
  });
  await settle();
  const select = [...host.querySelectorAll("select")].at(-1)!;
  select.value = select.options[1].value;
  select.dispatchEvent(new Event("change", { bubbles: true }));
  const name = host.querySelector<HTMLInputElement>("input")!;
  name.value = "Example Garden Centre";
  name.dispatchEvent(new Event("input", { bubbles: true }));
  await settle();
  const button = host.querySelector<HTMLButtonElement>(".form-footer-primary")!;
  expect(button.disabled).toBe(false);
  host
    .querySelector("form")!
    .dispatchEvent(
      new SubmitEvent("submit", { bubbles: true, cancelable: true }),
    );
  await settle();
  return button;
}

describe("recording a consignment", () => {
  it("says Saving… and can't be pressed again until the server answers", async () => {
    post.mockReturnValue(new Promise(() => {}));
    const button = await fillIn();
    expect(post).toHaveBeenCalledOnce();
    expect(button.textContent?.trim()).toBe("Saving…");
    expect(button.disabled).toBe(true);
  });

  it("can be pressed again when there was no signal", async () => {
    post.mockRejectedValue(new TypeError("Failed to fetch"));
    const button = await fillIn();
    expect(button.textContent?.trim()).toBe("Record the consignment");
    expect(button.disabled).toBe(false);
  });

  it("keeps the form until the new consignment opens, rather than showing the list", async () => {
    post.mockResolvedValue(ok({ id: "new" }));
    get.mockImplementation((path: string) =>
      path === "/api/consignments/{id}"
        ? new Promise(() => {})
        : Promise.resolve(ok(path === "/api/production" ? [tray] : [])),
    );
    const button = await fillIn();
    expect(button.isConnected).toBe(true);
    expect(button.textContent?.trim()).toBe("Saving…");
  });
});
