// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomeComplianceBar from "./HomeComplianceBar.svelte";

const apiGetMock = vi.fn();
vi.mock("../../api/client", () => ({
  api: { GET: (...args: unknown[]) => apiGetMock(...args) },
}));
vi.mock("../../lib/features.svelte", () => ({ isOn: () => true }));

let host: HTMLDivElement;
let mounted: Record<string, unknown> | null = null;

async function show(props: Record<string, unknown>, data: unknown) {
  apiGetMock.mockResolvedValue({
    data,
    response: new Response(null, { status: 200 }),
  });
  mounted = mount(HomeComplianceBar, {
    target: host,
    props: { onOpenWhereWeStand: vi.fn(), ...props } as never,
  });
  flushSync();
  await new Promise((resolve) => setTimeout(resolve, 0));
  flushSync();
}

const report = (...ids: string[]) => ({
  checkedAt: "2026-12-28T09:00:00Z",
  needsDoingToday: ids.map((id) => ({ id, sentence: `Do ${id}.` })),
});

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
});

afterEach(() => {
  if (mounted) void unmount(mounted);
  mounted = null;
  host.remove();
});

describe("HomeComplianceBar", () => {
  it("asks for the registration number once the nursery has said how it sells", async () => {
    await show({ isOwner: true }, report("reg-missing"));
    expect(host.textContent).toContain("1 thing needs doing today");
  });

  it("says nothing about registering, nor that all is well, before the question is answered", async () => {
    await show(
      { isOwner: true, registrationNotAsked: true },
      report("reg-missing"),
    );
    expect(host.textContent?.trim()).toBe("");
  });

  it("still shows anything else that needs doing before the question is answered", async () => {
    await show(
      { isOwner: true, registrationNotAsked: true },
      report("reg-missing", "hold-1"),
    );
    expect(host.textContent).toContain("1 thing needs doing today");
    expect(host.textContent).toContain("Do hold-1.");
  });

  it("says how many more places are due a check than it names", async () => {
    await show(
      { isOwner: false },
      {
        activeHolds: [],
        duePlacesCount: 5,
        duePlaces: [1, 2, 3, 4, 5].map((n) => ({
          id: `${n}`,
          name: `Bench ${n}`,
        })),
      },
    );
    expect(host.textContent).toContain("Bench 1, Bench 2, Bench 3 and 2 more");
  });
});
