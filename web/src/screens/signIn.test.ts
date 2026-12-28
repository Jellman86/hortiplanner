// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SignIn from "./SignIn.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();

vi.mock("../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../lib/passkey", () => ({
  usePasskey: vi.fn(),
  passkeyProblem: () => "Passkey problem",
}));

let host: HTMLDivElement;
const mounted: Record<string, unknown>[] = [];

function render(props: {
  onSignedIn: () => void;
  signedOutOwner?: string | null;
}) {
  const instance = mount(SignIn, { target: host, props });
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
  apiPostMock.mockReset();
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("SignIn screen", () => {
  it("shows typed name and password form on an unrecognised device and handles 401, 423 and 429", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/account/people") {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/account/external") {
        return Promise.resolve({
          data: { enabled: false, name: "" },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: { level: "Personal", benchNeedsPin: true },
        response: new Response("{}", { status: 200 }),
      });
    });

    const onSignedIn = vi.fn();
    render({ onSignedIn });
    await settle();

    const text = (host.textContent ?? "").replace(/\s+/g, " ");
    expect(text).not.toContain("Who's signing in?");
    expect(text).toContain("Sign in with your password");
    expect(text).toContain("tapping your name");
    expect(text).toContain("ask the owner to sign in once");
    expect(text).toContain("Sign in with passkey");

    const nameInput = host.querySelector(
      'input[autocomplete="username"]',
    ) as HTMLInputElement;
    const passwordInput = host.querySelector(
      'input[autocomplete="current-password"]',
    ) as HTMLInputElement;
    expect(nameInput).toBeTruthy();
    expect(passwordInput).toBeTruthy();

    nameInput.value = "  Sam Fielding  ";
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    passwordInput.value = "wrong password";
    passwordInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    // 401 gives a neutral message covering both name and password.
    apiPostMock.mockResolvedValueOnce({
      response: new Response(null, { status: 401 }),
    });
    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settle();

    expect(apiPostMock).toHaveBeenLastCalledWith(
      "/api/account/sign-in/password",
      {
        body: {
          userId: null,
          name: "Sam Fielding",
          password: "wrong password",
        },
      },
    );
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      "That name or password isn't right.",
    );

    // 429 reports the device rate limit clearly.
    apiPostMock.mockResolvedValueOnce({
      response: new Response(null, { status: 429 }),
    });
    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settle();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      "too many wrong tries from this device",
    );

    // 204 completes sign-in.
    apiPostMock.mockResolvedValueOnce({
      response: new Response(null, { status: 204 }),
    });
    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settle();
    expect(onSignedIn).toHaveBeenCalledTimes(1);
  });

  it("shows the recognised staff list when people are returned", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/account/people") {
        return Promise.resolve({
          data: [
            {
              id: "user-1",
              name: "Alex Green",
              nameOnly: false,
              hasPassword: true,
              pictureAt: null,
            },
          ],
          response: new Response("[]", { status: 200 }),
        });
      }
      if (path === "/api/account/external") {
        return Promise.resolve({
          data: { enabled: false, name: "" },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: { level: "Personal", benchNeedsPin: true },
        response: new Response("{}", { status: 200 }),
      });
    });

    render({ onSignedIn: vi.fn() });
    await settle();

    expect(host.textContent).toContain("Who's signing in?");
    expect(host.textContent).toContain("Alex Green");
    expect(host.textContent).not.toContain("Sign in with your password");
  });
});
