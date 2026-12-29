// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LifecycleBenchBar from "./LifecycleBenchBar.svelte";

let host: HTMLDivElement;
let mounted: Record<string, unknown> | null = null;

const counts = {
  buyingWaitingCount: 0,
  loggedInvoiceCount: 0,
  seedStoreCount: 4,
  uncertainSeedCount: 0,
  growingTrayCount: 7,
  readyTrayCount: 2,
};

function show(props: Record<string, unknown>) {
  mounted = mount(LifecycleBenchBar, {
    target: host,
    props: {
      counts,
      onOpenSeedStock: vi.fn(),
      onOpenGrowing: vi.fn(),
      onOpenReady: vi.fn(),
      ...props,
    } as never,
  });
  flushSync();
  return [...host.querySelectorAll(".bench-stage-count")].map((count) =>
    count.textContent?.trim(),
  );
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
});

afterEach(() => {
  if (mounted) void unmount(mounted);
  mounted = null;
  host.remove();
});

describe("LifecycleBenchBar", () => {
  it("shows numbers counted just now without a note", () => {
    expect(show({})).toEqual(["4", "9", "2"]);
    expect(host.querySelector(".bench-counted")).toBeNull();
  });

  it("says when older numbers are from", () => {
    expect(show({ countedAt: Date.now() - 3_600_000 })).toEqual([
      "4",
      "9",
      "2",
    ]);
    expect(host.textContent).toMatch(/These numbers are from .+\./);
  });

  it("shows a dash, never a nought, for numbers nobody has", () => {
    expect(show({ counts: null })).toEqual(["–", "–", "–"]);
    expect(host.textContent).toContain(
      "These numbers can't be shown just now.",
    );
  });
});
