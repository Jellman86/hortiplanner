// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import { rememberContainers } from "../lib/offline";
import Consignments from "./manage/Consignments.svelte";
import Account from "./settings/Account.svelte";
import AssistantSettings from "./settings/AssistantSettings.svelte";
import ContainerView from "./work/ContainerView.svelte";
import IssuePassport from "./work/IssuePassport.svelte";

const ok = <T>(data: T) => ({
  data,
  error: undefined,
  response: new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  }),
});

const fail500 = () => ({
  data: undefined,
  error: { title: "Server error" },
  response: new Response("error", { status: 500 }),
});

async function waitFor(check: () => void, tries = 40) {
  let lastError: unknown;
  for (let i = 0; i < tries; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
    flushSync();
    try {
      check();
      return;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const mounted: Array<ReturnType<typeof mount>> = [];

function show(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: any,
  props: Record<string, unknown>,
) {
  const target = document.createElement("div");
  document.body.appendChild(target);
  const instance = mount(component, { target, props });
  mounted.push(instance);
  return target;
}

afterEach(() => {
  while (mounted.length) unmount(mounted.pop()!);
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("Item 8a: Second lists and detail reads failing one endpoint at a time", () => {
  it("Consignments warns when customers or production fail instead of claiming there are no trays", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/consignments") return ok([]);
      if (url === "/api/customers") return fail500();
      if (url === "/api/production") return fail500();
      return ok([]);
    }) as never);

    const host = show(Consignments, { onBack: vi.fn() });
    await waitFor(() => expect(host.textContent).toContain("Send plants"));

    Array.from(host.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Send plants"))!
      .click();

    await waitFor(() => {
      const alerts = Array.from(host.querySelectorAll('[role="alert"]')).map(
        (el) => el.textContent ?? "",
      );
      expect(alerts.join(" ")).toMatch(/customers|trays|couldn't be loaded/i);
    });
    expect(host.textContent).not.toContain(
      "There are no counted trays to send from.",
    );
  });

  it("ContainerView keeps History tab with LoadError, warns on plant-health failure without blocking work, keeps a known hold across failures, catches /history network drops, and distinguishes 5xx cached trays", async () => {
    const sampleContainer = {
      id: "c-1",
      labelCode: "T001",
      kind: "Tray",
      locationId: "loc-1",
      locationName: "Glasshouse 1",
      potSizeName: null,
      stage: "Growing",
      stageSince: "2026-12-01T10:00:00Z",
      startedAt: "2026-11-01T10:00:00Z",
      contents: [
        {
          batchId: "b-1",
          plantId: "p-1",
          commonName: "Lavender",
          variety: "Hidcote",
          traceabilityCode: "B00001",
          quantity: 20,
          notCounted: false,
          rough: false,
          costMissing: false,
          purpose: "ForSale",
        },
      ],
    };
    rememberContainers([sampleContainer as never]);

    let healthMode: "fail" | "hold" = "fail";
    let byLabelMode: "ok" | "offline" | "server500" = "ok";
    let historyMode: "fail500" | "networkDrop" = "fail500";

    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/containers/by-label/{label}") {
        if (byLabelMode === "offline") {
          throw new TypeError("Failed to fetch");
        }
        if (byLabelMode === "server500") {
          return fail500();
        }
        return ok(sampleContainer);
      }
      if (url === "/api/containers/{id}/history") {
        if (historyMode === "networkDrop") {
          throw new TypeError("Failed to fetch");
        }
        return fail500();
      }
      if (url === "/api/containers/{id}/plant-health") {
        if (healthMode === "hold") {
          return ok({ onHold: true });
        }
        return fail500();
      }
      return ok([]);
    }) as never);

    const host = show(ContainerView, {
      label: "T001",
      onDone: vi.fn(),
      onCancel: vi.fn(),
      onNotFound: vi.fn(),
    });

    await waitFor(() => {
      expect(host.textContent).toContain("Lavender");
    });

    // 1. Plant health failure warns with Try again, and STILL lets work be recorded (not blocked).
    await waitFor(() => {
      const alerts = Array.from(host.querySelectorAll('[role="alert"]')).map(
        (el) => el.textContent ?? "",
      );
      expect(alerts.join(" ")).toMatch(/plant health|hold/i);
    });
    const moveBtn = () =>
      Array.from(host.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Move",
      ) as HTMLButtonElement | undefined;
    expect(moveBtn()?.disabled).toBe(false);

    // 2. If signal drops completely after healthFailed, cached tray works offline without staying blocked or stuck on healthFailed.
    byLabelMode = "offline";
    const retryBtn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Try again"),
    ) as HTMLButtonElement;
    retryBtn.click();
    await waitFor(() => {
      expect(host.textContent).toContain("There's no connection");
    });
    expect(moveBtn()?.disabled).toBe(false);
    expect(host.textContent).not.toMatch(/holds couldn't be checked/i);

    // 3. When a hold IS known and a subsequent reload fails on /plant-health, the hold stays active and keeps blocking work.
    byLabelMode = "ok";
    healthMode = "hold";
    unmount(mounted.pop()!);
    host.remove();
    const holdHost = show(ContainerView, {
      label: "T001",
      onDone: vi.fn(),
      onCancel: vi.fn(),
      onNotFound: vi.fn(),
    });
    await waitFor(() => {
      expect(holdHost.textContent).toContain("on a plant health hold");
    });
    const holdMove = () =>
      Array.from(holdHost.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Move",
      ) as HTMLButtonElement | undefined;
    expect(holdMove()?.disabled).toBe(true);

    // Reload now with /plant-health failing -> hold must stay known and Move stays disabled.
    healthMode = "fail";
    const historyTabHold = Array.from(
      holdHost.querySelectorAll("nav button"),
    ).find((b) => b.textContent?.includes("History")) as HTMLButtonElement;
    historyTabHold.click();
    await waitFor(() => {
      expect(holdHost.textContent).toMatch(/history couldn't be loaded/i);
    });
    const retryFromHistory = Array.from(
      holdHost.querySelectorAll("button"),
    ).find((b) => b.textContent?.includes("Try again")) as HTMLButtonElement;
    retryFromHistory.click();
    await waitFor(() => {
      const overviewTab = Array.from(
        holdHost.querySelectorAll("nav button"),
      ).find((b) => b.textContent?.includes("Overview")) as HTMLButtonElement;
      overviewTab.click();
      expect(holdHost.textContent).toContain("on a plant health hold");
      expect(holdHost.textContent).toMatch(/holds couldn't be checked/i);
      expect(holdMove()?.disabled).toBe(true);
    });

    // 4. Dropped connection on /history alone opens the live tray (not cached) and reports only history failed.
    unmount(mounted.pop()!);
    holdHost.remove();
    byLabelMode = "ok";
    historyMode = "networkDrop";
    healthMode = "fail";
    const histDropHost = show(ContainerView, {
      label: "T001",
      onDone: vi.fn(),
      onCancel: vi.fn(),
      onNotFound: vi.fn(),
    });
    await waitFor(() => {
      expect(histDropHost.textContent).toContain("Lavender");
    });
    expect(histDropHost.textContent).not.toContain("There's no connection");
    // Overview says so too, rather than leaving Recent activity out as if nothing had happened.
    await waitFor(() => {
      expect(histDropHost.textContent).toContain("Recent activity");
      expect(histDropHost.textContent).toMatch(
        /recent activity couldn't be loaded/i,
      );
    });
    const historyTab = Array.from(
      histDropHost.querySelectorAll("nav button"),
    ).find((b) => b.textContent?.includes("History")) as
      HTMLButtonElement | undefined;
    expect(historyTab).toBeTruthy();
    historyTab!.click();
    await waitFor(() => {
      expect(histDropHost.textContent).toMatch(/history couldn't be loaded/i);
    });

    // 5. Cached tray shown due to 5xx on by-label does NOT claim "There's no connection".
    unmount(mounted.pop()!);
    histDropHost.remove();
    byLabelMode = "server500";
    const cached500Host = show(ContainerView, {
      label: "T001",
      onDone: vi.fn(),
      onCancel: vi.fn(),
      onNotFound: vi.fn(),
    });
    await waitFor(() => {
      expect(cached500Host.textContent).toContain("Lavender");
    });
    expect(cached500Host.textContent).not.toContain("There's no connection");
    expect(cached500Host.textContent).toMatch(/last saved on this device/i);
    expect(
      Array.from(cached500Host.querySelectorAll("button")).some((b) =>
        b.textContent?.includes("Try again"),
      ),
    ).toBe(true);
  });

  it("IssuePassport shows LoadError and does not claim no passports were issued when draft or issued fails", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/batches/{id}/passport-draft") return fail500();
      if (url === "/api/passports") return fail500();
      return ok([]);
    }) as never);

    const host = show(IssuePassport, {
      containerId: "c-1",
      batchId: "b-1",
    });

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be loaded|try again/i);
      expect(
        Array.from(host.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Try again"),
        ),
      ).toBe(true);
    });
    expect(host.textContent).not.toContain(
      "No passports have been issued for these plants yet.",
    );
  });

  it("AssistantSettings hides No models match that on model load failure and keeps typed key on 500 Save", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/assistant/settings") {
        return ok({
          hasKey: false,
          model: "",
          forStaff: false,
          shareBusinessData: false,
          people: [],
        });
      }
      if (url === "/api/assistant/settings/models") return fail500();
      return ok([]);
    }) as never);
    vi.spyOn(api, "PUT").mockResolvedValue(fail500() as never);

    const host = show(AssistantSettings, { onBack: vi.fn() });

    await waitFor(() => {
      expect(host.textContent).toContain(
        "OpenRouter's list of models couldn't be fetched",
      );
    });
    expect(host.textContent).not.toContain("No models match that.");

    const keyInput = host.querySelector(
      'input[type="password"]',
    ) as HTMLInputElement;
    keyInput.value = "sk-or-test-12345";
    keyInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    const form = host.querySelector("form")!;
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );

    await waitFor(() => {
      const alerts = Array.from(host.querySelectorAll('[role="alert"]')).map(
        (el) => el.textContent ?? "",
      );
      expect(alerts.join(" ")).toMatch(/couldn't be saved/i);
    });
    expect(host.textContent).not.toContain("That key doesn't look right.");
    expect(keyInput.value).toBe("sk-or-test-12345");
  });

  it("Account switchTune reverts the checkbox when PUT /api/account/tune/on fails", async () => {
    vi.spyOn(api, "GET").mockResolvedValue(
      ok({
        hasTune: true,
        tuneOn: true,
        hasPassword: true,
        nameOnly: false,
        hasPin: false,
        passkeys: [],
      }) as never,
    );
    vi.spyOn(api, "PUT").mockResolvedValue(fail500() as never);

    const host = show(Account, {
      me: {
        id: "u-1",
        name: "Sam",
        isOwner: true,
        isTeam: false,
        pictureAt: null,
      },
      theme: "auto",
      onTheme: vi.fn(),
      onPictureChanged: vi.fn(),
      onBack: vi.fn(),
    });

    await waitFor(() => {
      expect(host.textContent).toContain("Play my tune when I sign in");
    });

    const checkbox = host.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);

    checkbox.checked = false;
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));

    await waitFor(() => {
      expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't be saved/i,
      );
    });
    expect(checkbox.checked).toBe(true);
  });
});
