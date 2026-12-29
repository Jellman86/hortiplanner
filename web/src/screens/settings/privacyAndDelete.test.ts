// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    DELETE: (...args: unknown[]) => apiDeleteMock(...args),
  },
}));

vi.mock("../../lib/features.svelte", () => ({
  isOn: () => true,
  anyOn: () => true,
}));

vi.mock("../../lib/hubNav", () => ({
  getHubNav: () => ({ open: vi.fn(), isOwner: true, atBench: false }),
}));

import Customers from "../manage/Customers.svelte";
import Account from "./Account.svelte";
import ApiAccess from "./ApiAccess.svelte";
import Privacy from "./Privacy.svelte";
import Staff from "./Staff.svelte";

async function settle() {
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
  }
}

describe("Staff privacy page, leaver personal details removal and customer deletion", () => {
  let host: HTMLDivElement;
  let mounted: Array<ReturnType<typeof mount>> = [];

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    mounted = [];
    vi.clearAllMocks();
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  afterEach(() => {
    while (mounted.length > 0) unmount(mounted.pop()!);
    host.remove();
    vi.restoreAllMocks();
  });

  it("Privacy explains what is kept, why, how long and how to remove details without em dashes", () => {
    mounted.push(mount(Privacy, { target: host, props: { onBack: vi.fn() } }));
    flushSync();

    const text = (host.textContent ?? "").replace(/\s+/g, " ");
    expect(text).toContain("Your data and privacy");
    expect(text).toContain("What Hortiplanner keeps about you");
    expect(text).toContain("90 days");
    expect(text).toContain("For a year after you last add to them");
    expect(text).toContain("signed out everywhere within a minute");
    expect(text).toContain("It doesn't add your name");
    expect(text).toContain("it may send work notes with names in them");
    expect(text).not.toMatch(/email address|phone number/i);
    expect(text).not.toContain("\u2014");

    // Every answer says which question it answers, for a phone and for a screen reader.
    const rows = Array.from(host.querySelectorAll(".kept-list > li"));
    expect(rows).toHaveLength(6);
    for (const row of rows) {
      expect(
        Array.from(row.querySelectorAll(".kept-label")).map(
          (label) => label.textContent,
        ),
      ).toEqual(["Who can see it", "How long it's kept"]);
    }
  });

  it("Customers shows Delete customer only when unused, sends DELETE and explains 409", async () => {
    apiGetMock.mockResolvedValue({
      data: [
        {
          id: "c-unused",
          name: "Meadow Lane Florist",
          address: null,
          email: null,
          phone: null,
          vatNumber: null,
          archived: false,
          canDelete: true,
        },
        {
          id: "c-used",
          name: "Hilltop Garden Centre",
          address: null,
          email: null,
          phone: null,
          vatNumber: null,
          archived: false,
          canDelete: false,
        },
      ],
      response: new Response("[]", { status: 200 }),
    });

    apiDeleteMock
      .mockResolvedValueOnce({ response: new Response(null, { status: 204 }) })
      .mockResolvedValueOnce({
        error: { problem: "CustomerInUse" },
        response: new Response(JSON.stringify({ problem: "CustomerInUse" }), {
          status: 409,
        }),
      });

    mounted.push(
      mount(Customers, { target: host, props: { onBack: vi.fn() } }),
    );
    await settle();

    // Opening Change on a customer with records must not offer Delete customer.
    const changeUsed = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Change Hilltop Garden Centre"]',
    )!;
    changeUsed.click();
    await settle();
    expect(
      Array.from(host.querySelectorAll("button")).filter(
        (b) => b.textContent?.trim() === "Delete customer",
      ),
    ).toHaveLength(0);

    // Opening Change on an unused customer offers Delete customer in the edit form.
    const openUnused = async () => {
      host
        .querySelector<HTMLButtonElement>(
          'button[aria-label="Change Meadow Lane Florist"]',
        )!
        .click();
      await settle();
    };
    await openUnused();

    const deleteButtons = Array.from(host.querySelectorAll("button")).filter(
      (b) => b.textContent?.trim() === "Delete customer",
    );
    expect(deleteButtons).toHaveLength(1);

    deleteButtons[0].click();
    await settle();
    expect(apiDeleteMock).toHaveBeenCalledWith("/api/customers/{id}", {
      params: { path: { id: "c-unused" } },
    });
    expect(host.textContent).toContain("Deleted Meadow Lane Florist.");

    // Second click gets 409 -> plain explanation pointing to Forget contact details.
    await openUnused();
    const deleteAgain = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Delete customer",
    )!;
    deleteAgain.click();
    await settle();
    expect(host.textContent).toContain("Forget contact details");
  });

  it("Staff Remove personal details confirms password inline on 403 and reports passport name retention", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/staff") {
        return Promise.resolve({
          data: [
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
              hasPassportRecords: true,
              detailsRemoved: false,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/account/me") {
        return Promise.resolve({
          data: { id: "owner-1", name: "Sam Fielding", isOwner: true },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/staff/sign-in-settings") {
        return Promise.resolve({
          data: { level: "Personal" },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    let eraseCalls = 0;
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/staff/{id}/erase") {
        eraseCalls += 1;
        if (eraseCalls === 1) {
          return Promise.resolve({
            error: { problem: "RecentSignInRequired", hasPassword: true },
            response: new Response(
              JSON.stringify({
                problem: "RecentSignInRequired",
                hasPassword: true,
              }),
              { status: 403 },
            ),
          });
        }
        return Promise.resolve({
          data: { nameKeptForPassports: true, conversationsRemoved: 2 },
          response: new Response(
            JSON.stringify({
              nameKeptForPassports: true,
              conversationsRemoved: 2,
            }),
            { status: 200 },
          ),
        });
      }
      if (path === "/api/account/confirm-password") {
        return Promise.resolve({
          response: new Response(null, { status: 204 }),
        });
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });

    mounted.push(
      mount(Staff, {
        target: host,
        props: { onBack: vi.fn(), onSigningIn: vi.fn() },
      }),
    );
    await settle();

    const removeBtn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Remove personal details",
    )!;
    expect(removeBtn).toBeTruthy();
    removeBtn.click();
    await settle();

    const confirmInput = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    )!;
    expect(confirmInput).toBeTruthy();
    confirmInput.value = "owner-password-123";
    confirmInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    const carryOn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Confirm and carry on",
    )!;
    carryOn.click();
    await settle();

    expect(eraseCalls).toBe(2);
    expect(host.textContent).toContain(
      "UK plant passport records refer to them",
    );
  });

  it("Staff remembers erased leavers whose name was kept, allows Welcome back and hides Remove personal details", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/staff") {
        return Promise.resolve({
          data: [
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
              id: "leaver-kept",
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
              hasPassportRecords: true,
              detailsRemoved: true,
              nameReplaced: false,
            },
            {
              id: "leaver-replaced",
              name: "Former staff member",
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
              detailsRemoved: true,
              nameReplaced: true,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/account/me") {
        return Promise.resolve({
          data: { id: "owner-1", name: "Sam Fielding", isOwner: true },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/staff/sign-in-settings") {
        return Promise.resolve({
          data: { level: "Personal" },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    mounted.push(
      mount(Staff, {
        target: host,
        props: { onBack: vi.fn(), onSigningIn: vi.fn() },
      }),
    );
    await settle();

    const cards = Array.from(host.querySelectorAll("details.archived .card"));
    expect(cards).toHaveLength(2);

    const keptCard = cards[0];
    expect(keptCard.textContent).toContain("Pat Hollis");
    expect(keptCard.textContent).toContain(
      "Personal details removed. Their name is kept because plant passport records refer to it.",
    );
    expect(
      Array.from(keptCard.querySelectorAll("button")).map((b) =>
        b.textContent?.trim(),
      ),
    ).toEqual(["Welcome back"]);

    const replacedCard = cards[1];
    expect(replacedCard.textContent).toContain("Former staff member");
    expect(replacedCard.textContent).toContain("Personal details removed.");
    expect(replacedCard.textContent).not.toContain("plant passport records");
    expect(replacedCard.querySelectorAll("button")).toHaveLength(0);
  });

  it("Account Sign out everywhere calls the endpoint and shows an alert when offline", async () => {
    apiGetMock.mockResolvedValue({
      data: {
        nameOnly: false,
        hasPassword: true,
        hasPasskey: false,
        hasExternalLogin: false,
        hasPin: false,
        hasTune: false,
        tuneOn: true,
        externalSignInName: null,
      },
      response: new Response("{}", { status: 200 }),
    });

    apiPostMock
      .mockResolvedValueOnce({ response: new Response(null, { status: 503 }) })
      .mockResolvedValueOnce({ response: new Response(null, { status: 204 }) });

    mounted.push(
      mount(Account, {
        target: host,
        props: {
          me: { id: "u-1", name: "Alex Green", isOwner: false, isTeam: false },
          theme: "light",
          onTheme: vi.fn(),
          onBack: vi.fn(),
        },
      }),
    );
    await settle();

    const btn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Sign out everywhere",
    )!;
    expect(btn).toBeTruthy();

    btn.click();
    await settle();
    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/account/sign-out-everywhere",
    );
    expect(host.textContent).toContain("couldn't be signed out right now");

    btn.click();
    await settle();
    expect(apiPostMock).toHaveBeenCalledTimes(2);
    expect(host.textContent).not.toContain("couldn't be signed out right now");
  });

  it("ApiAccess plainly states that read-only tokens can read customers, invoices, money and exports", async () => {
    apiGetMock.mockResolvedValue({
      data: [],
      response: new Response("[]", { status: 200 }),
    });

    mounted.push(
      mount(ApiAccess, { target: host, props: { onBack: vi.fn() } }),
    );
    await settle();

    const text = host.textContent ?? "";
    expect(text).toContain("customers");
    expect(text).toContain("trade invoices");
    expect(text).toContain("money figures");
    expect(text).toContain("full nursery export");
  });
});
