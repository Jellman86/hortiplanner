// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LanguagePicker from "./LanguagePicker.svelte";
import Overview from "./Overview.svelte";
import Sidebar from "./Sidebar.svelte";
import Climate from "./manage/Climate.svelte";
import Consignments from "./manage/Consignments.svelte";
import Customers from "./manage/Customers.svelte";
import Invoices from "./manage/Invoices.svelte";
import Jobs from "./manage/Jobs.svelte";
import MotherPlants from "./manage/MotherPlants.svelte";
import Register from "./manage/Register.svelte";
import Staff from "./settings/Staff.svelte";
import HomeComplianceBar from "./work/HomeComplianceBar.svelte";
import JobsDue from "./work/JobsDue.svelte";
import { needs } from "../lib/needs.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();
const offFeatures = new Set<string>();

vi.mock("../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    DELETE: (...args: unknown[]) => apiDeleteMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../lib/features.svelte", () => ({
  isOn: (feature: string) => !offFeatures.has(feature),
  anyOn: (...features: string[]) =>
    features.some((feature) => !offFeatures.has(feature)),
}));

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
  await new Promise((resolve) => setTimeout(resolve, 0));
  flushSync();
}

function findButton(label: string | RegExp) {
  return Array.from(host.querySelectorAll("button")).find((button) => {
    const text = (
      button.getAttribute("aria-label") ||
      button.textContent ||
      ""
    ).trim();
    const visible = (button.textContent || "").trim();
    return typeof label === "string"
      ? visible === label || text === label
      : label.test(visible) || label.test(text);
  });
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  offFeatures.clear();
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiDeleteMock.mockReset();
  needs.alerts = [];
  needs.loaded = true;
  needs.failed = false;
  needs.offline = false;
  apiGetMock.mockResolvedValue({
    data: [],
    response: new Response("[]", { status: 200 }),
  });
});

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host.remove();
});

describe("Desktop and mobile polish (#237 & #128)", () => {
  it("Overview links owed to suppliers to unpaid Purchases and titles slow sown trays Slow to germinate", async () => {
    const onUnpaidPurchases = vi.fn();
    const onMoney = vi.fn();
    const oldDate = new Date(Date.now() - 40 * 86_400_000).toISOString();

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/money/summary") {
        return Promise.resolve({
          data: { owed: 145.5 },
          response: new Response("{}", { status: 200 }),
        });
      }
      if (path === "/api/events/recent") {
        return Promise.resolve({
          data: [],
          response: new Response("[]", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(Overview, {
      production: [
        {
          containerId: "c1",
          labelCode: "C000010",
          batchId: "b1",
          plantId: "p1",
          commonName: "Lavender",
          variety: "Hidcote",
          stage: "Sown",
          stageSince: oldDate,
          quantity: 40,
          purpose: "ForSale",
        },
      ],
      onOpen: vi.fn(),
      onUnpaidPurchases,
      onMoney,
    });
    await settle();

    expect(host.textContent).toContain("Slow to germinate");
    expect(host.textContent).not.toContain("Worth a look");

    const owedButton = findButton(/owed to suppliers/);
    expect(owedButton).toBeTruthy();
    owedButton!.click();
    expect(onUnpaidPurchases).toHaveBeenCalledTimes(1);
    expect(onMoney).not.toHaveBeenCalled();
  });

  it("HomeComplianceBar reports covered passport alerts so JobsDue omits duplicates", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/where-we-stand") {
        return Promise.resolve({
          data: {
            checkedAt: "2026-12-28T09:00:00Z",
            needsDoingToday: [
              { id: "hold-1", kind: "Hold", sentence: "Tray C1 is on hold." },
              {
                id: "reg-missing",
                kind: "Registration",
                sentence: "Add your registration number.",
              },
              {
                id: "botanical-names",
                kind: "BotanicalNames",
                sentence: "Add botanical names.",
              },
            ],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    let covered: ReadonlySet<string> = new Set();
    render(HomeComplianceBar, {
      isOwner: true,
      onOpenWhereWeStand: vi.fn(),
      onCoveredAlertsChange: (next: ReadonlySet<string>) => {
        covered = next;
      },
    });
    await settle();

    expect(covered.has("PlantHealthHold")).toBe(true);
    expect(covered.has("OperatorRegistrationMissing:Problem")).toBe(true);
    expect(covered.has("BotanicalNamesMissing")).toBe(true);

    needs.alerts = [
      {
        kind: "PlantHealthHold",
        title: "1 tray is on a plant health hold",
        why: "Hold active.",
        where: "register",
        count: 1,
        level: "Problem",
      },
      {
        kind: "OperatorRegistrationMissing",
        title: "Registration number missing",
        why: "Needed for passports.",
        where: "nursery",
        count: 1,
        level: "Problem",
      },
      {
        kind: "InvoicesOverdue",
        title: "2 invoices are overdue",
        why: "Chase customers.",
        where: "invoices",
        count: 2,
        level: "Soon",
      },
    ];

    render(JobsDue, {
      owner: true,
      coveredByComplianceBar: covered,
      onGo: vi.fn(),
    });
    await settle();

    expect(host.textContent).not.toContain("1 tray is on a plant health hold");
    expect(host.textContent).not.toContain("Registration number missing");
    expect(host.textContent).toContain("2 invoices are overdue");
  });

  it("Sidebar shows Jobs under Daily work for owners when enabled, and hides it for staff or when disabled", () => {
    const owner = {
      id: "owner-1",
      name: "Sam Fielding",
      isOwner: true,
      isTeam: false,
    };
    const staff = {
      id: "staff-1",
      name: "Alex Green",
      isOwner: false,
      isTeam: false,
    };

    render(Sidebar, {
      me: owner,
      current: "jobs",
      collapsed: false,
      onHome: vi.fn(),
      onHub: vi.fn(),
      onToggleCollapsed: vi.fn(),
      onSettings: vi.fn(),
    });
    const jobsBtn = findButton("Jobs");
    expect(jobsBtn).toBeTruthy();
    expect(jobsBtn?.getAttribute("aria-current")).toBe("page");

    unmount(mounted.pop()!);
    offFeatures.add("Jobs");
    render(Sidebar, {
      me: owner,
      current: "home",
      collapsed: false,
      onHome: vi.fn(),
      onHub: vi.fn(),
      onToggleCollapsed: vi.fn(),
      onSettings: vi.fn(),
    });
    expect(findButton("Jobs")).toBeUndefined();

    unmount(mounted.pop()!);
    offFeatures.clear();
    render(Sidebar, {
      me: staff,
      current: "home",
      collapsed: false,
      onHome: vi.fn(),
      onHub: vi.fn(),
      onToggleCollapsed: vi.fn(),
      onSettings: vi.fn(),
    });
    expect(findButton("Jobs")).toBeUndefined();
  });

  it("Staff keeps each person's card to Invite by phone and a More panel for secondary actions", async () => {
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
      return Promise.resolve({
        data: {},
        response: new Response("{}", { status: 200 }),
      });
    });

    render(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await settle();

    const card = host.querySelector(".staff-card")!;
    expect(card).toBeTruthy();
    expect(findButton("Invite by phone")).toBeTruthy();
    const moreBtn = findButton("More options for Alex Green");
    expect(moreBtn).toBeTruthy();
    expect(moreBtn?.getAttribute("aria-expanded")).toBe("false");
    expect(findButton("Set password")).toBeUndefined();
    expect(findButton("Mark as left")).toBeUndefined();

    moreBtn!.click();
    flushSync();
    expect(moreBtn?.getAttribute("aria-expanded")).toBe("true");
    expect(findButton("Set password")).toBeTruthy();
    expect(findButton("New PIN")).toBeTruthy();
    expect(findButton("Picture and tune")).toBeTruthy();
    expect(findButton(/Make owner/)).toBeTruthy();
    expect(findButton("Mark as left")).toBeTruthy();
  });

  it("Register groups same-day mobile entries under one day heading with a count pill", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/passport-register") {
        return Promise.resolve({
          data: {
            from: "2026-01-01",
            to: "2026-12-31",
            operator: {
              nurseryName: "Example Nursery",
              registrationNumber: "123456",
              passportAuthorisationStatus: "Yes",
              authorisationRenewsOn: "2027-04-01",
            },
            issued: [
              {
                id: "iss-1",
                issuedOn: "2026-11-20",
                sentOn: "2026-11-20",
                sentOnChanges: [],
                issuedTo: "Hilltop Garden Centre",
                quantity: 12,
                plantName: "Lavender",
                partA: "Lavandula angustifolia",
                partB: "123456",
                partC: "B001",
                partD: "GB",
                originRule: "Grown in GB.",
                batchCode: "B001",
              },
              {
                id: "iss-2",
                issuedOn: "2026-11-20",
                sentOn: "2026-11-20",
                sentOnChanges: [],
                issuedTo: "Valley Landscapes",
                quantity: 24,
                plantName: "Rosemary",
                partA: "Salvia rosmarinus",
                partB: "123456",
                partC: "B002",
                partD: "GB",
                originRule: "Grown in GB.",
                batchCode: "B002",
              },
            ],
            received: [],
            phytosanitaryCertificates: [],
            examinations: [],
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    render(Register, { onBack: vi.fn(), onTrace: vi.fn() });
    await settle();

    const groups = host.querySelectorAll(
      "#register-section-issued .register-day-group",
    );
    expect(groups).toHaveLength(1);
    expect(
      groups[0].querySelector(".register-day-heading")?.textContent,
    ).toContain("2");
    expect(groups[0].querySelectorAll(".register-row-card")).toHaveLength(2);
    expect(groups[0].textContent).toContain("12 to Hilltop Garden Centre");
    expect(groups[0].textContent).toContain("24 to Valley Landscapes");
  });

  it("Climate gives owners styled sensor buttons without plain-text Settings instructions", async () => {
    const onOpenSensors = vi.fn();
    render(Climate, { onBack: vi.fn(), onOpenSensors });
    await settle();

    expect(host.textContent).not.toContain("Settings, Sensors");
    expect(host.querySelector(".empty-state")).toBeTruthy();
    const setupBtn = findButton("Set up sensors");
    expect(setupBtn).toBeTruthy();
    setupBtn!.click();
    expect(onOpenSensors).toHaveBeenCalledTimes(1);

    unmount(mounted.pop()!);
    apiGetMock.mockResolvedValue({
      data: [
        {
          locationId: "loc-1",
          place: "Greenhouse 1",
          latest: {
            takenAt: new Date().toISOString(),
            temperature: 18.5,
            humidity: 64,
          },
          today: { lowestTemperature: 12, highestTemperature: 21 },
        },
      ],
      response: new Response("[]", { status: 200 }),
    });
    render(Climate, { onBack: vi.fn(), onOpenSensors });
    await settle();

    const manageBtn = findButton("Manage sensors");
    expect(manageBtn).toBeTruthy();
    manageBtn!.click();
    expect(onOpenSensors).toHaveBeenCalledTimes(2);
  });

  it("LanguagePicker renders inside a form-card section on My account", () => {
    render(LanguagePicker, { compact: false });
    const section = host.querySelector("section.language-picker-section");
    expect(section?.classList.contains("form-card")).toBe(true);
  });

  it("EmptyState renders calm guidance cards with distinct first-item actions on empty screens", async () => {
    const cases = [
      {
        component: Invoices,
        props: { onBack: vi.fn() },
        button: "Write your first invoice",
      },
      {
        component: Customers,
        props: { onBack: vi.fn() },
        button: "Add your first customer",
      },
      {
        component: Consignments,
        props: { onBack: vi.fn() },
        button: "Record your first consignment",
      },
      {
        component: MotherPlants,
        props: { onBack: vi.fn(), onTrace: vi.fn() },
        button: "Add your first mother plant",
      },
      {
        component: Jobs,
        props: { onBack: vi.fn() },
        button: "Add your first job",
      },
    ];

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: "Example Nursery",
            address: "1 Lane",
            vatRegistered: false,
            paymentTermsDays: 30,
          },
          response: new Response("{}", { status: 200 }),
        });
      }
      return Promise.resolve({
        data: [],
        response: new Response("[]", { status: 200 }),
      });
    });

    for (const item of cases) {
      render(item.component, item.props);
      await settle();
      expect(host.querySelector(".empty-state")).toBeTruthy();
      expect(findButton(item.button)).toBeTruthy();
      unmount(mounted.pop()!);
    }
  });
});
