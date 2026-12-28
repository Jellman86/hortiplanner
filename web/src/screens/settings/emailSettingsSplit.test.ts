// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const apiGetMock = vi.fn();
const apiPutMock = vi.fn();
const apiPostMock = vi.fn();

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
  },
}));

import EmailSettings from "./EmailSettings.svelte";

async function settle() {
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
  }
}

function savedSettings(overrides: Record<string, unknown> = {}) {
  return {
    smtpHost: "smtp.example.test",
    smtpPort: 587,
    smtpSecurity: "StartTls",
    smtpUsername: "mailer@example.test",
    hasPassword: true,
    fromAddress: "nursery@example.test",
    fromName: "Croft View Nursery",
    configured: true,
    usingEnvironmentFallback: false,
    disabledByEnvironment: false,
    digestEnabled: false,
    digestFrequency: "Weekly",
    digestRecipients: "",
    lastDigestSentAt: null,
    recentDeliveries: [],
    knownRecipients: [],
    ...overrides,
  };
}

describe("EmailSettings keeps outgoing mail and digest saves independent", () => {
  let host: HTMLDivElement;
  let mounted: Array<ReturnType<typeof mount>> = [];

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    mounted = [];
    vi.clearAllMocks();
  });

  afterEach(() => {
    while (mounted.length > 0) unmount(mounted.pop()!);
    host.remove();
  });

  it("Save digest settings neither saves unsaved SMTP changes nor shows SMTP errors on the digest card", async () => {
    let current = savedSettings();
    apiGetMock.mockImplementation(() =>
      Promise.resolve({
        data: current,
        response: new Response("{}", { status: 200 }),
      }),
    );
    apiPutMock.mockImplementation(
      (_path: string, opts: { body: Record<string, unknown> }) => {
        // Simulate the real server refusing a host change without a password.
        if (
          opts.body.smtpHost !== current.smtpHost &&
          !opts.body.smtpPassword
        ) {
          return Promise.resolve({
            error: {
              problem:
                "Enter the SMTP password again when changing the mail server, username or turning off encryption, or clear the saved password.",
            },
            response: new Response(
              JSON.stringify({
                problem:
                  "Enter the SMTP password again when changing the mail server, username or turning off encryption, or clear the saved password.",
              }),
              { status: 400 },
            ),
          });
        }
        current = savedSettings({
          smtpHost: opts.body.smtpHost,
          smtpPort: opts.body.smtpPort ?? 587,
          smtpSecurity: opts.body.smtpSecurity,
          smtpUsername: opts.body.smtpUsername,
          fromAddress: opts.body.fromAddress,
          fromName: opts.body.fromName,
          digestEnabled: opts.body.digestEnabled,
          digestFrequency: opts.body.digestFrequency,
          digestRecipients: opts.body.digestRecipients,
        });
        return Promise.resolve({
          response: new Response(null, { status: 204 }),
        });
      },
    );

    mounted.push(
      mount(EmailSettings, { target: host, props: { onBack: vi.fn() } }),
    );
    await settle();

    // Edit SMTP host and port without saving the SMTP card.
    const hostInput = host.querySelector<HTMLInputElement>(
      'input[placeholder="smtp.example.com"]',
    )!;
    hostInput.value = "smtp.unsaved.test";
    hostInput.dispatchEvent(new Event("input", { bubbles: true }));

    const portInput = host.querySelector<HTMLInputElement>(
      'input[type="number"]',
    )!;
    portInput.value = "99999";
    portInput.dispatchEvent(new Event("input", { bubbles: true }));

    // Edit digest fields and press Save digest settings.
    const digestCheck = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    digestCheck.checked = true;
    digestCheck.dispatchEvent(new Event("change", { bubbles: true }));

    const recipientsInput = host.querySelector<HTMLInputElement>(
      'input[placeholder="owner@example.com, colleague@example.com"]',
    )!;
    recipientsInput.value = "owner@example.test";
    recipientsInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    const saveDigestBtn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Save digest settings",
    )!;
    saveDigestBtn.click();
    await settle();

    // Digest save must succeed using the SAVED SMTP settings, never sending unsaved SMTP edits or failing on them.
    expect(apiPutMock).toHaveBeenCalledTimes(1);
    const sentBody = apiPutMock.mock.calls[0][1].body as Record<
      string,
      unknown
    >;
    expect(sentBody.smtpHost).toBe("smtp.example.test");
    expect(sentBody.smtpPort).toBe(587);
    expect(sentBody.digestEnabled).toBe(true);
    expect(sentBody.digestRecipients).toBe("owner@example.test");
    expect(host.textContent).toContain(
      "Your scheduled digest settings have been saved.",
    );
    expect(host.textContent).not.toContain("Enter the SMTP password again");
    expect(host.textContent).not.toContain("between 1 and 65535");
    // Unsaved SMTP inputs stay untouched so the owner doesn't lose what they typed.
    expect(hostInput.value).toBe("smtp.unsaved.test");
    expect(portInput.value).toBe("99999");
  });

  it("Save digest settings does not freeze environment fallback SMTP values into saved nursery settings", async () => {
    apiGetMock.mockResolvedValue({
      data: savedSettings({
        usingEnvironmentFallback: true,
        smtpHost: "env.smtp.test",
        smtpPort: 587,
        smtpUsername: "env-user",
      }),
      response: new Response("{}", { status: 200 }),
    });
    apiPutMock.mockResolvedValue({
      response: new Response(null, { status: 204 }),
    });

    mounted.push(
      mount(EmailSettings, { target: host, props: { onBack: vi.fn() } }),
    );
    await settle();

    const recipientsInput = host.querySelector<HTMLInputElement>(
      'input[placeholder="owner@example.com, colleague@example.com"]',
    )!;
    recipientsInput.value = "owner@example.test";
    recipientsInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    const saveDigestBtn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Save digest settings",
    )!;
    saveDigestBtn.click();
    await settle();

    expect(apiPutMock).toHaveBeenCalledTimes(1);
    const sentBody = apiPutMock.mock.calls[0][1].body as Record<
      string,
      unknown
    >;
    expect(sentBody.smtpHost).toBeNull();
    expect(sentBody.smtpUsername).toBeNull();
    expect(sentBody.digestRecipients).toBe("owner@example.test");
  });

  it("Save email settings does not save unsaved digest edits or fail on invalid unsaved digest recipients", async () => {
    apiGetMock.mockResolvedValue({
      data: savedSettings({
        digestEnabled: false,
        digestFrequency: "Weekly",
        digestRecipients: "saved@example.test",
      }),
      response: new Response("{}", { status: 200 }),
    });
    apiPutMock.mockResolvedValue({
      response: new Response(null, { status: 204 }),
    });

    mounted.push(
      mount(EmailSettings, { target: host, props: { onBack: vi.fn() } }),
    );
    await settle();

    // Type an invalid unsaved digest recipient, then change only the SMTP port and save SMTP.
    const recipientsInput = host.querySelector<HTMLInputElement>(
      'input[placeholder="owner@example.com, colleague@example.com"]',
    )!;
    recipientsInput.value = "not-an-email";
    recipientsInput.dispatchEvent(new Event("input", { bubbles: true }));

    const portInput = host.querySelector<HTMLInputElement>(
      'input[type="number"]',
    )!;
    portInput.value = "2525";
    portInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    const saveSmtpBtn = Array.from(host.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Save email settings",
    )!;
    saveSmtpBtn.click();
    await settle();

    expect(apiPutMock).toHaveBeenCalledTimes(1);
    const sentBody = apiPutMock.mock.calls[0][1].body as Record<
      string,
      unknown
    >;
    expect(sentBody.smtpPort).toBe(2525);
    expect(sentBody.digestRecipients).toBe("saved@example.test");
    expect(host.textContent).toContain(
      "Your outgoing mail settings have been saved.",
    );
    expect(recipientsInput.value).toBe("not-an-email");
  });
});
