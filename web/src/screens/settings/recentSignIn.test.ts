// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Account from "./Account.svelte";
import ApiAccess from "./ApiAccess.svelte";
import EmailSettings from "./EmailSettings.svelte";
import ExternalSignIn from "./ExternalSignIn.svelte";
import SignInLevel from "./SignInLevel.svelte";
import Staff from "./Staff.svelte";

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
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../../lib/passkey", () => ({
  createPasskey: vi.fn(),
  passkeyProblem: () => "Passkey problem",
}));

const stale403 = {
  data: undefined,
  error: { problem: "RecentSignInRequired", hasPassword: true },
  response: new Response(
    JSON.stringify({ problem: "RecentSignInRequired", hasPassword: true }),
    { status: 403, headers: { "Content-Type": "application/json" } },
  ),
};

const stale403NoPassword = {
  data: undefined,
  error: { problem: "RecentSignInRequired", hasPassword: false },
  response: new Response(
    JSON.stringify({ problem: "RecentSignInRequired", hasPassword: false }),
    { status: 403, headers: { "Content-Type": "application/json" } },
  ),
};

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

function findButton(label: string | RegExp) {
  return Array.from(host.querySelectorAll("button")).find((button) => {
    const text = button.textContent?.trim() ?? "";
    return typeof label === "string" ? text === label : label.test(text);
  });
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  Element.prototype.scrollIntoView = vi.fn();

  apiGetMock.mockImplementation((path: string) => {
    if (path === "/api/staff") {
      return Promise.resolve({
        data: [
          {
            id: "staff-1",
            name: "Alex Green",
            archived: false,
            isOwner: false,
            nameOnly: false,
            hasPassword: true,
            hasPasskey: false,
            hasExternalLogin: false,
            hasPin: false,
            hasTune: false,
            pictureAt: null,
          },
        ],
        response: new Response("[]", { status: 200 }),
      });
    }
    if (path === "/api/account/me") {
      return Promise.resolve({
        data: {
          id: "owner-1",
          name: "Sam Fielding",
          isOwner: true,
          isTeam: false,
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/staff/sign-in-settings") {
      return Promise.resolve({
        data: { level: "Personal" },
        response: new Response("{}", { status: 200 }),
      });
    }
    if (path === "/api/account/settings") {
      return Promise.resolve({
        data: {
          hasPassword: true,
          hasPin: true,
          hasPasskey: false,
          hasExternalLogin: false,
          externalSignInName: null,
          nameOnly: false,
          hasTune: false,
          tuneOn: false,
        },
        response: new Response("{}", { status: 200 }),
      });
    }
    return Promise.resolve({
      data: {},
      response: new Response("{}", { status: 200 }),
    });
  });
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("U1: Ten-minute credential expiry shows inline password confirmation and carries on", () => {
  it("Staff: Invite by phone prompts for password on RecentSignInRequired and retries after confirming", async () => {
    let inviteCalls = 0;
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/staff/{id}/invite") {
        inviteCalls += 1;
        if (inviteCalls === 1) return Promise.resolve(stale403);
        return Promise.resolve({
          data: { token: "fresh-token" },
          response: new Response(JSON.stringify({ token: "fresh-token" }), {
            status: 200,
          }),
        });
      }
      if (path === "/api/account/confirm-password") {
        return Promise.resolve({
          data: undefined,
          response: new Response(null, { status: 204 }),
        });
      }
      if (path === "/api/staff/qr") {
        return Promise.resolve({
          data: { svg: "<svg></svg>" },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });

    render(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await settle();

    findButton("Invite by phone")?.click();
    await settle();

    expect(host.textContent).toContain("ten minutes");
    const confirmInput = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    );
    expect(confirmInput).toBeTruthy();
    confirmInput!.value = "review-password";
    confirmInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Confirm and carry on")?.click();
    await settle();

    expect(apiPostMock).toHaveBeenCalledWith("/api/account/confirm-password", {
      body: { password: "review-password" },
    });
    const renderedLink =
      host.querySelector("[data-testid='invite-link']")?.textContent ?? "";
    const parsedLink = new URL(renderedLink);
    expect(parsedLink.pathname).toBe("/invite");
    expect(parsedLink.search).toBe("");
    expect(parsedLink.hash).toBe("#user=staff-1&token=fresh-token");
  });

  it("Staff: Set password does not claim the password is too short on RecentSignInRequired", async () => {
    apiPostMock.mockResolvedValueOnce(stale403NoPassword);

    render(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await settle();

    findButton(/^More/)?.click();
    flushSync();
    findButton("Set password")?.click();
    flushSync();

    const pwInput = Array.from(host.querySelectorAll("input")).find((input) =>
      input.closest("label")?.textContent?.includes("New password"),
    );
    pwInput!.value = "longenough1";
    pwInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Save password")?.click();
    await settle();

    expect(host.textContent).not.toContain(
      "A password must be at least 8 characters.",
    );
    expect(host.textContent).toContain("ten minutes");
  });

  it("Account: Change password and Save PIN show the ten-minute prompt instead of false errors", async () => {
    apiPostMock.mockResolvedValue(stale403NoPassword);

    render(Account, {
      me: { id: "owner-1", name: "Sam Fielding", isOwner: true, isTeam: false },
      theme: "light",
      onTheme: vi.fn(),
      onBack: vi.fn(),
    });
    await settle();

    const cur = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Current password"),
    );
    const next = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("New password"),
    );
    cur!.value = "review-password";
    cur!.dispatchEvent(new Event("input", { bubbles: true }));
    next!.value = "new-password-123";
    next!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Change password")?.click();
    await settle();

    expect(host.textContent).not.toContain(
      "Your current password isn't right.",
    );
    expect(host.textContent).toContain("ten minutes");

    const pinInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("PIN"),
    );
    pinInput!.value = "4821";
    pinInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Save PIN")?.click();
    await settle();

    expect(host.textContent).not.toContain("A PIN must be 4 to 6 digits.");
    expect(host.textContent).toContain("ten minutes");
  });

  it("Staff: New PIN shows ten-minute prompt instead of false PIN error", async () => {
    apiPostMock.mockResolvedValueOnce(stale403NoPassword);

    render(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await settle();

    findButton(/^More/)?.click();
    flushSync();
    findButton("New PIN")?.click();
    flushSync();

    const pinInput = Array.from(host.querySelectorAll("input")).find((input) =>
      input.closest("label")?.textContent?.includes("New PIN"),
    );
    pinInput!.value = "4821";
    pinInput!.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Save PIN")?.click();
    await settle();

    expect(host.textContent).not.toContain("A PIN must be 4 to 6 digits.");
    expect(host.textContent).toContain("ten minutes");
  });

  it("Account: Add a passkey prompts for password on RecentSignInRequired", async () => {
    apiPostMock.mockResolvedValueOnce({
      data: JSON.stringify({
        problem: "RecentSignInRequired",
        hasPassword: true,
      }),
      error: undefined,
      response: new Response(
        JSON.stringify({ problem: "RecentSignInRequired", hasPassword: true }),
        { status: 403, headers: { "Content-Type": "application/json" } },
      ),
    });

    render(Account, {
      me: { id: "owner-1", name: "Sam Fielding", isOwner: true, isTeam: false },
      theme: "light",
      onTheme: vi.fn(),
      onBack: vi.fn(),
    });
    await settle();

    findButton(/Add a passkey on this device/)?.click();
    await settle();

    expect(host.textContent).toContain("ten minutes");
    expect(
      host.querySelector("input[data-testid='reconfirm-password']"),
    ).toBeTruthy();
  });

  it("ConfirmSignIn explains 423 lockout without advising sign out, and distinguishes non-password 403 reasons", async () => {
    let call = 0;
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/staff/{id}/invite") {
        return Promise.resolve(stale403);
      }
      if (path === "/api/account/confirm-password") {
        call += 1;
        if (call === 1) {
          return Promise.resolve({
            data: undefined,
            error: undefined,
            response: new Response(null, { status: 423 }),
          });
        }
        return Promise.resolve({
          data: undefined,
          error: { problem: "PersonalSignInRequired", hasPassword: true },
          response: new Response(
            JSON.stringify({
              problem: "PersonalSignInRequired",
              hasPassword: true,
            }),
            { status: 403, headers: { "Content-Type": "application/json" } },
          ),
        });
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });

    render(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await settle();

    findButton("Invite by phone")?.click();
    await settle();

    const confirmInput = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    )!;
    confirmInput.value = "wrong-try";
    confirmInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    // 423 lockout: tells them to wait 15 minutes, NOT to sign out and back in
    findButton("Confirm and carry on")?.click();
    await settle();
    expect(host.textContent).toContain("15 minutes");
    expect(host.textContent).not.toContain("sign out and sign in again");

    // 403 PersonalSignInRequired: does NOT call it a wrong password
    findButton("Confirm and carry on")?.click();
    await settle();
    expect(host.textContent).not.toContain("That password isn't right");
    expect(host.textContent).toContain(
      "tapping your name or on a shared device",
    );
  });

  it("Account: Change password explains 423 lockout and does not blame current password on an unknown 403", async () => {
    let call = 0;
    apiPostMock.mockImplementation(() => {
      call += 1;
      if (call === 1) {
        return Promise.resolve({
          data: undefined,
          error: undefined,
          response: new Response(null, { status: 423 }),
        });
      }
      return Promise.resolve({
        data: undefined,
        error: undefined,
        response: new Response("", { status: 403 }),
      });
    });

    render(Account, {
      me: { id: "owner-1", name: "Sam Fielding", isOwner: true, isTeam: false },
      theme: "light",
      onTheme: vi.fn(),
      onBack: vi.fn(),
    });
    await settle();

    const cur = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Current password"),
    )!;
    const next = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("New password"),
    )!;
    cur.value = "old-password";
    cur.dispatchEvent(new Event("input", { bubbles: true }));
    next.value = "new-password-123";
    next.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    // 423 lockout
    findButton("Change password")?.click();
    await settle();
    expect(host.textContent).toContain("15 minutes");
    expect(host.textContent).not.toContain("couldn't be saved");

    // Generic 403 (not WrongCurrentPassword)
    findButton("Change password")?.click();
    await settle();
    expect(host.textContent).not.toContain(
      "Your current password isn't right.",
    );
    expect(host.textContent).toContain("can't be changed from this session");
  });

  it("Account: Change password says the right thing for blank current password, short new password, and other 400 errors", async () => {
    apiPostMock.mockImplementation(() =>
      Promise.resolve({
        data: undefined,
        error: undefined,
        response: new Response("", { status: 400 }),
      }),
    );

    render(Account, {
      me: { id: "owner-1", name: "Sam Fielding", isOwner: true, isTeam: false },
      theme: "light",
      onTheme: vi.fn(),
      onBack: vi.fn(),
    });
    await settle();

    const cur = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Current password"),
    )!;
    const next = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("New password"),
    )!;

    // 1. Blank/spaces-only current password -> asks for current password without hitting server
    cur.value = "   ";
    cur.dispatchEvent(new Event("input", { bubbles: true }));
    next.value = "long enough password";
    next.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Change password")!.click();
    await settle();
    expect(apiPostMock).not.toHaveBeenCalled();
    expect(host.textContent).toContain("Please enter your current password.");

    // 2. Spaces-only new password -> asks for a new password of at least 12 characters for an owner
    cur.value = "valid-current";
    cur.dispatchEvent(new Event("input", { bubbles: true }));
    next.value = "            ";
    next.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Change password")!.click();
    await settle();
    expect(apiPostMock).not.toHaveBeenCalled();
    expect(host.textContent).toContain("at least 12 characters");

    // 3. Long non-blank new password returning 400 -> must NOT falsely claim it is under 12 characters
    next.value = "long enough password";
    next.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Change password")!.click();
    await settle();
    expect(apiPostMock).toHaveBeenCalledTimes(1);
    expect(host.textContent).not.toContain(
      "A new password must be at least 12 characters.",
    );
    expect(host.textContent).toMatch(/wasn't accepted|couldn't be changed/i);

    // 4. Server-returned refusal detail is shown verbatim to the person
    apiPostMock.mockImplementationOnce(() =>
      Promise.resolve({
        data: undefined,
        error: {
          problem: "PasswordTooCommon",
          detail:
            "That password is too easy to guess. Choose something less common.",
        },
        response: new Response("{}", { status: 400 }),
      }),
    );
    next.value = "password1234";
    next.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Change password")!.click();
    await settle();
    expect(host.textContent).toContain("That password is too easy to guess.");
  });

  it("ApiAccess, SignInLevel, EmailSettings and ExternalSignIn confirm password inline and retry without losing typed fields", async () => {
    // 1. ApiAccess
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/api-tokens") {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/staff/sign-in-settings") {
        return Promise.resolve({
          data: { level: "Personal" },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/settings/email") {
        return Promise.resolve({
          data: {
            smtpHost: "smtp.example.test",
            smtpPort: 587,
            smtpSecurity: "StartTls",
            smtpUsername: "mailer@example.test",
            hasPassword: true,
            fromAddress: "nursery@example.test",
            fromName: "Example Nursery",
            configured: true,
            usingEnvironmentFallback: false,
            disabledByEnvironment: false,
            digestEnabled: false,
            digestFrequency: "Weekly",
            digestRecipients: null,
            lastDigestSentAt: null,
            recentDeliveries: [],
            knownRecipients: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/external-sign-in") {
        return Promise.resolve({
          data: {
            enabled: false,
            authority: "https://idp.test/",
            clientId: "hortiplanner",
            hasClientSecret: true,
            displayName: "SSO",
            ownerGroup: null,
            redirectUri: "https://nursery.test/signin-oidc",
            fromDeployment: false,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    let tokenTries = 0;
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/account/confirm-password") {
        return Promise.resolve({
          response: new Response(null, { status: 204 }),
        });
      }
      if (path === "/api/settings/api-tokens") {
        tokenTries += 1;
        if (tokenTries === 1) return Promise.resolve(stale403);
        return Promise.resolve({
          data: {
            id: "tok-1",
            name: "Nursery sync",
            tokenPrefix: "hp_live_example",
            canWrite: false,
            createdAt: "2026-12-27T00:00:00Z",
            token: "hp_live_example_only",
          },
          response: new Response("{}", { status: 201 }),
        });
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });

    render(ApiAccess, { onBack: vi.fn() });
    await settle();
    const tokenName = host.querySelector<HTMLInputElement>(
      'input[placeholder="AI agent"]',
    )!;
    tokenName.value = "Nursery sync";
    tokenName.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton(/Create API token/)!.click();
    await settle();
    const confirmToken = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    )!;
    expect(confirmToken).toBeTruthy();
    confirmToken.value = "owner-secret";
    confirmToken.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Confirm and carry on")!.click();
    await settle();
    expect(tokenTries).toBe(2);
    expect(host.textContent).toContain("hp_live_example_only");
    unmount(mounted.pop()!);

    // 2. SignInLevel
    let levelTries = 0;
    apiPutMock.mockImplementation((path: string) => {
      if (path === "/api/staff/sign-in-settings") {
        levelTries += 1;
        return Promise.resolve(
          levelTries === 1
            ? stale403
            : { response: new Response(null, { status: 204 }) },
        );
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });
    render(SignInLevel, {});
    await settle();
    const strictRadio = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
    ).at(-1)!;
    strictRadio.checked = true;
    strictRadio.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();
    const confirmLevel = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    )!;
    expect(confirmLevel).toBeTruthy();
    confirmLevel.value = "owner-secret";
    confirmLevel.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Confirm and carry on")!.click();
    await settle();
    expect(levelTries).toBe(2);
    unmount(mounted.pop()!);

    // 3. EmailSettings
    let emailTries = 0;
    apiPutMock.mockImplementation((path: string) => {
      if (path === "/api/settings/email") {
        emailTries += 1;
        return Promise.resolve(
          emailTries === 1
            ? stale403
            : { response: new Response(null, { status: 204 }) },
        );
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });
    render(EmailSettings, { onBack: vi.fn() });
    await settle();
    findButton(/Save email settings/)!.click();
    await settle();
    const confirmEmail = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    )!;
    expect(confirmEmail).toBeTruthy();
    confirmEmail.value = "owner-secret";
    confirmEmail.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Confirm and carry on")!.click();
    await settle();
    expect(emailTries).toBe(2);
    unmount(mounted.pop()!);

    // 4. ExternalSignIn
    let externalTries = 0;
    apiPutMock.mockImplementation((path: string) => {
      if (path === "/api/external-sign-in") {
        externalTries += 1;
        return Promise.resolve(
          externalTries === 1
            ? stale403
            : { response: new Response(null, { status: 204 }) },
        );
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });
    render(ExternalSignIn, {});
    await settle();
    findButton("Save staff login")!.click();
    await settle();
    const confirmExt = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    )!;
    expect(confirmExt).toBeTruthy();
    confirmExt.value = "owner-secret";
    confirmExt.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Confirm and carry on")!.click();
    await settle();
    expect(externalTries).toBe(2);
  });

  it("Staff: Add a person and Make owner confirm password inline without losing typed fields", async () => {
    let addTries = 0;
    let ownerTries = 0;
    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/account/confirm-password") {
        return Promise.resolve({
          response: new Response(null, { status: 204 }),
        });
      }
      if (path === "/api/staff") {
        addTries += 1;
        return Promise.resolve(
          addTries === 1
            ? stale403
            : {
                data: { id: "staff-2" },
                response: new Response('{"id":"staff-2"}', { status: 201 }),
              },
        );
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });
    apiPutMock.mockImplementation((path: string) => {
      if (path === "/api/staff/{id}/owner") {
        ownerTries += 1;
        return Promise.resolve(
          ownerTries === 1
            ? stale403
            : { response: new Response(null, { status: 204 }) },
        );
      }
      return Promise.resolve({ response: new Response(null, { status: 204 }) });
    });

    render(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await settle();

    // Open Add a person form (folded behind header button at every width)
    findButton("Add a person")!.click();
    await settle();

    // Add a person with password
    const nameInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.trim().startsWith("Name"),
    )!;
    nameInput.value = "Pat Rivers";
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    const waySelect = host.querySelector("select")!;
    waySelect.value = "password";
    waySelect.dispatchEvent(new Event("change", { bubbles: true }));
    flushSync();
    const pwInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Password (at least"),
    )!;
    pwInput.value = "a strong staff password";
    pwInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    findButton("Add this person")!.click();
    await settle();
    const confirmAdd = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    )!;
    expect(confirmAdd).toBeTruthy();
    expect(pwInput.value).toBe("a strong staff password");
    confirmAdd.value = "owner-secret";
    confirmAdd.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Confirm and carry on")!.click();
    await settle();
    expect(addTries).toBe(2);

    // Make owner
    findButton(/^More/)!.click();
    flushSync();
    findButton(/Make owner/)!.click();
    flushSync();
    findButton("Confirm make owner")!.click();
    await settle();
    const confirmOwner = host.querySelector<HTMLInputElement>(
      "input[data-testid='reconfirm-password']",
    )!;
    expect(confirmOwner).toBeTruthy();
    confirmOwner.value = "owner-secret";
    confirmOwner.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Confirm and carry on")!.click();
    await settle();
    expect(ownerTries).toBe(2);
  });
});
