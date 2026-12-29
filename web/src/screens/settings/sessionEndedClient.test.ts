// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchState = vi.hoisted(() => {
  const OriginalRequest = globalThis.Request;
  globalThis.Request = class extends OriginalRequest {
    constructor(input: RequestInfo | URL, init?: RequestInit) {
      super(
        typeof input === "string" && input.startsWith("/")
          ? new URL(input, "http://localhost:3000")
          : input,
        init,
      );
    }
  };
  let handler: (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => Promise<Response> = () => Promise.resolve(new Response("[]"));
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
    handler(input, init)) as typeof fetch;
  return {
    setHandler(
      next: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
    ) {
      handler = next;
    },
  };
});

import { sessionEnded } from "../../api/client";
import Home from "../Home.svelte";
import Customers from "../manage/Customers.svelte";
import Account from "./Account.svelte";
import Staff from "./Staff.svelte";

async function settle() {
  for (let i = 0; i < 8; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
  }
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Ended session (401) goes through the typed api client on all four screens", () => {
  let host: HTMLDivElement;
  let mounted: Array<ReturnType<typeof mount>> = [];
  let sessionEndedCount = 0;
  const onEnded = () => {
    sessionEndedCount += 1;
  };

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    mounted = [];
    sessionEndedCount = 0;
    window.addEventListener(sessionEnded, onEnded);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    history.replaceState(null, "");
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    });

    fetchState.setHandler((input, init) => {
      const request = input instanceof Request ? input : null;
      const url = request ? request.url : String(input);
      const method = (request?.method ?? init?.method ?? "GET").toUpperCase();
      const pathname = new URL(url, "http://localhost:3000").pathname;

      if (pathname === "/api/customers" && method === "GET") {
        return Promise.resolve(
          jsonResponse([
            {
              id: "c-1",
              name: "Meadow Lane Florist",
              address: null,
              email: null,
              phone: null,
              vatNumber: null,
              archived: false,
              canDelete: true,
            },
          ]),
        );
      }

      if (pathname === "/api/customers/c-1" && method === "DELETE") {
        return Promise.resolve(new Response(null, { status: 401 }));
      }

      if (pathname === "/api/staff" && method === "GET") {
        return Promise.resolve(
          jsonResponse([
            {
              id: "owner-1",
              name: "Sam Fielding",
              archived: false,
              isOwner: true,
              nameOnly: false,
              hasPassword: true,
              hasPasskey: false,
              hasExternalLogin: false,
              hasPin: false,
              hasTune: false,
              pictureAt: null,
            },
            {
              id: "leaver-1",
              name: "Pat Hollis",
              archived: true,
              isOwner: false,
              nameOnly: false,
              hasPassword: false,
              hasPasskey: false,
              hasExternalLogin: false,
              hasPin: false,
              hasTune: false,
              pictureAt: null,
              hasPassportRecords: false,
              detailsRemoved: false,
              nameReplaced: false,
            },
          ]),
        );
      }

      if (pathname === "/api/staff/leaver-1/erase" && method === "POST") {
        return Promise.resolve(new Response(null, { status: 401 }));
      }

      if (pathname === "/api/account/me") {
        return Promise.resolve(
          jsonResponse({
            id: "owner-1",
            name: "Sam Fielding",
            isOwner: true,
            isTeam: false,
            pictureAt: null,
          }),
        );
      }

      if (pathname === "/api/staff/sign-in-settings") {
        return Promise.resolve(jsonResponse({ level: "Personal" }));
      }

      if (pathname === "/api/account/settings") {
        return Promise.resolve(
          jsonResponse({
            nameOnly: false,
            hasPassword: true,
            hasPasskey: false,
            hasExternalLogin: false,
            hasPin: false,
            hasTune: false,
            tuneOn: false,
            externalSignInName: null,
          }),
        );
      }

      if (
        pathname === "/api/account/sign-out-everywhere" &&
        method === "POST"
      ) {
        return Promise.resolve(new Response(null, { status: 401 }));
      }

      if (pathname === "/api/settings/features") {
        return Promise.resolve(jsonResponse([]));
      }

      if (pathname === "/api/assistant/status") {
        return Promise.resolve(
          jsonResponse({
            canAsk: false,
            setUp: false,
            readsImages: false,
            spent: null,
            savesConversations: false,
            canAskBusinessData: false,
          }),
        );
      }

      return Promise.resolve(jsonResponse([]));
    });
  });

  afterEach(() => {
    window.removeEventListener(sessionEnded, onEnded);
    while (mounted.length > 0) unmount(mounted.pop()!);
    host.remove();
    vi.restoreAllMocks();
  });

  it("Customers Delete customer dispatches sessionEnded on 401", async () => {
    mounted.push(
      mount(Customers, { target: host, props: { onBack: vi.fn() } }),
    );
    await settle();

    const changeBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Change Meadow Lane Florist"]',
    )!;
    expect(changeBtn).toBeTruthy();
    changeBtn.click();
    await settle();

    const btn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Delete customer",
    )!;
    expect(btn).toBeTruthy();
    btn.click();
    await settle();

    expect(sessionEndedCount).toBe(1);
  });

  it("Staff Remove personal details dispatches sessionEnded on 401", async () => {
    mounted.push(
      mount(Staff, {
        target: host,
        props: { onBack: vi.fn(), onSigningIn: vi.fn() },
      }),
    );
    await settle();

    const btn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Remove personal details",
    )!;
    expect(btn).toBeTruthy();
    btn.click();
    await settle();

    expect(sessionEndedCount).toBe(1);
  });

  it("Account Sign out everywhere dispatches sessionEnded on 401", async () => {
    mounted.push(
      mount(Account, {
        target: host,
        props: {
          me: {
            id: "owner-1",
            name: "Sam Fielding",
            isOwner: true,
            isTeam: false,
          },
          theme: "light",
          onTheme: vi.fn(),
          onBack: vi.fn(),
        },
      }),
    );
    await settle();

    const btn = await vi.waitFor(() => {
      flushSync();
      const found = Array.from(host.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Sign out everywhere",
      );
      expect(found).toBeTruthy();
      return found!;
    });
    btn.click();
    await settle();

    expect(sessionEndedCount).toBe(1);
  });

  it("Home Sign out everywhere dispatches sessionEnded on 401", async () => {
    history.replaceState({ view: { name: "settings", page: "account" } }, "");
    mounted.push(
      mount(Home, {
        target: host,
        props: {
          me: {
            id: "owner-1",
            name: "Sam Fielding",
            isOwner: true,
            isTeam: false,
            pictureAt: null,
          },
          atBench: false,
          onSignedOut: vi.fn(),
        },
      }),
    );

    // Settings and My account are loaded separately, which takes longer on a busy machine.
    const btn = await vi.waitFor(
      () => {
        flushSync();
        const found = Array.from(host.querySelectorAll("button")).find(
          (b) => b.textContent?.trim() === "Sign out everywhere",
        );
        expect(found).toBeTruthy();
        return found!;
      },
      { timeout: 5000 },
    );
    btn.click();
    await vi.waitFor(() => expect(sessionEndedCount).toBe(1), {
      timeout: 5000,
    });
  });
});
