// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Account from "./Account.svelte";
import ApiAccess from "./ApiAccess.svelte";
import DataAndBackups from "./DataAndBackups.svelte";
import ExternalSignIn from "./ExternalSignIn.svelte";
import LabelRolls from "./LabelRolls.svelte";
import Labels from "./Labels.svelte";
import MapSettings from "./MapSettings.svelte";
import PrinterAdjust from "./PrinterAdjust.svelte";
import Printers from "./Printers.svelte";
import Sensors from "./Sensors.svelte";
import SignInLevel from "./SignInLevel.svelte";
import Staff from "./Staff.svelte";
import Stations from "./Stations.svelte";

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

const err500 = {
  data: undefined,
  response: new Response("Internal Server Error", { status: 500 }),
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

function hasButton(label: string | RegExp) {
  return Array.from(host.querySelectorAll("button")).some((button) => {
    const text = button.textContent?.trim() ?? "";
    return typeof label === "string" ? text === label : label.test(text);
  });
}

function assertErrorWithRetry(
  forbiddenTexts: string[],
  forbiddenButtons: (string | RegExp)[],
) {
  const alert = host.querySelector("[role='alert']");
  expect(alert?.textContent ?? "").toMatch(/couldn't|could not/i);
  expect(hasButton(/Try again/)).toBe(true);
  const full = host.textContent ?? "";
  for (const bad of forbiddenTexts) {
    expect(full).not.toContain(bad);
  }
  for (const btn of forbiddenButtons) {
    expect(hasButton(btn)).toBe(false);
  }
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  apiGetMock.mockResolvedValue(err500);
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("OWN-2: Settings screens show error + Try again and prevent saves or misleading empty states on 500", () => {
  it("Printers", async () => {
    render(Printers, {
      onBack: vi.fn(),
      onLabels: vi.fn(),
      onLabelRolls: vi.fn(),
      onAdjust: vi.fn(),
    });
    await settle();
    assertErrorWithRetry(
      ["You haven't set up a label printer yet"],
      [/Set up a printer/],
    );
  });

  it("DataAndBackups", async () => {
    render(DataAndBackups, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(["Checking…"], [/Load example data/]);
  });

  it("LabelRolls", async () => {
    render(LabelRolls, { onBack: vi.fn(), onPrinters: vi.fn() });
    await settle();
    assertErrorWithRetry(["No label rolls yet"], [/Add a roll/]);
  });

  it("Sensors", async () => {
    render(Sensors, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry([], [/Add this sensor/, /Save sensor/]);
  });

  it("Stations", async () => {
    render(Stations, { onBack: vi.fn(), onBecameStation: vi.fn() });
    await settle();
    assertErrorWithRetry([], [/Make this a shared device/]);
  });

  it("Labels", async () => {
    render(Labels, {
      onBack: vi.fn(),
      onPrinters: vi.fn(),
      onLabelRolls: vi.fn(),
    });
    await settle();
    assertErrorWithRetry([], [/Save changes/, /Save style/]);
  });

  it("ExternalSignIn", async () => {
    render(ExternalSignIn, {});
    await settle();
    assertErrorWithRetry([], [/Save staff login/, /^Save$/]);
  });

  it("MapSettings", async () => {
    render(MapSettings, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(["The map is showing a street map"], [/Save key/]);
  });

  it("SignInLevel", async () => {
    render(SignInLevel, {});
    await settle();
    assertErrorWithRetry([], []);
    const radios = Array.from(
      host.querySelectorAll<HTMLInputElement>("input[type='radio']"),
    );
    expect(radios.every((r) => r.disabled)).toBe(true);
  });

  it("PrinterAdjust", async () => {
    render(PrinterAdjust, {
      printerId: "p-1",
      onBack: vi.fn(),
      onLabelRolls: vi.fn(),
    });
    await settle();
    assertErrorWithRetry([], [/Save darkness/, /Print a sample/]);
  });

  it("Staff", async () => {
    render(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await settle();
    assertErrorWithRetry([], [/Add this person/]);
  });

  it("Account", async () => {
    render(Account, {
      me: { id: "owner-1", name: "Sam Fielding", isOwner: true, isTeam: false },
      theme: "light",
      onTheme: vi.fn(),
      onBack: vi.fn(),
    });
    await settle();
    assertErrorWithRetry([], [/Change password/, /Save PIN/]);
  });

  it("ApiAccess", async () => {
    render(ApiAccess, { onBack: vi.fn() });
    await settle();
    assertErrorWithRetry(["no active API tokens yet"], [/Create API token/]);
  });
});
