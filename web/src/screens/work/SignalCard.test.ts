// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SignalCard from "./SignalCard.svelte";

let host: HTMLDivElement;
let mounted: Record<string, unknown> | null = null;

const items = [
  { id: "a", description: "6 lost from C000001" },
  { id: "b", description: "C000002 moved to Bench 2" },
];

function show(props: Record<string, unknown>) {
  mounted = mount(SignalCard, {
    target: host,
    props: {
      reach: "ok",
      waiting: 0,
      blocked: 0,
      items: [],
      sending: false,
      checksAlerts: true,
      onSend: vi.fn(),
      ...props,
    } as never,
  });
  flushSync();
}

const button = (name: string) =>
  [...host.querySelectorAll("button")].find(
    (candidate) => candidate.textContent?.trim() === name,
  );

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
});

afterEach(() => {
  if (mounted) void unmount(mounted);
  mounted = null;
  host.remove();
});

describe("SignalCard", () => {
  it("stays away while Hortiplanner answers and nothing is waiting", () => {
    show({});
    expect(host.textContent?.trim()).toBe("");
  });

  it("says once that there's no signal, and that alerts can't be checked", () => {
    show({ reach: "noSignal" });
    expect(host.querySelectorAll(".signal-card")).toHaveLength(1);
    expect(host.textContent).toContain("There's no signal.");
    expect(host.textContent).toContain(
      "Alerts and jobs can't be checked just now.",
    );
    expect(host.querySelector("button")).toBeNull();
  });

  it("tells no signal apart from a server that can't be reached", () => {
    show({ reach: "cantReach", checksAlerts: false });
    expect(host.textContent).toContain(
      "This device can't reach Hortiplanner just now.",
    );
    expect(host.textContent).not.toContain("There's no signal.");
    expect(host.textContent).not.toContain("Alerts and jobs");
  });

  it("lists the work that's waiting, and offers to send it only when it could go", () => {
    const onSend = vi.fn();
    show({ reach: "noSignal", waiting: 2, items, onSend });
    expect(host.textContent).toContain("2 things are waiting to send.");
    expect(button("Send now")).toBeUndefined();

    expect(host.querySelector("ul")).toBeNull();
    button("See what's waiting")!.click();
    flushSync();
    expect(
      [...host.querySelectorAll("li")].map((li) => li.textContent),
    ).toEqual(items.map((item) => item.description));
    button("Hide what's waiting")!.click();
    flushSync();
    expect(host.querySelector("ul")).toBeNull();

    void unmount(mounted!);
    show({ waiting: 2, items, onSend });
    button("Send now")!.click();
    expect(onSend).toHaveBeenCalledOnce();
  });

  it("doesn't offer to send work that is all behind something that couldn't be saved", () => {
    show({ waiting: 2, blocked: 2, items });
    expect(button("Send now")).toBeUndefined();
  });
});
