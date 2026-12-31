// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Settings from "../Settings.svelte";
import ApiAccess from "./ApiAccess.svelte";
import AssistantSettings from "./AssistantSettings.svelte";
import CopyButton from "./CopyButton.svelte";
import ImportSpreadsheet from "./ImportSpreadsheet.svelte";
import Labels from "./Labels.svelte";
import Sensors from "./Sensors.svelte";
import SignInLevel from "./SignInLevel.svelte";
import Staff from "./Staff.svelte";

const { apiGetMock, apiPostMock, apiPutMock } = vi.hoisted(() => ({
  apiGetMock: vi.fn(),
  apiPostMock: vi.fn(),
  apiPutMock: vi.fn(),
}));

vi.mock("../../api/client", () => ({
  api: {
    GET: apiGetMock,
    POST: apiPostMock,
    PUT: apiPutMock,
    DELETE: vi.fn(),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

const ok = (data: unknown) => ({
  data,
  response: new Response("{}", { status: 200 }),
});
const refused = (status: number, problem = "") => ({
  data: undefined,
  error: { problem },
  response: new Response("{}", { status }),
});

let host: HTMLDivElement;
let answers: Record<string, unknown>;
const mounted: Record<string, unknown>[] = [];

function render(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: any,
  props: Record<string, unknown> = {},
) {
  mounted.push(mount(Component, { target: host, props }));
  flushSync();
}

async function settle() {
  for (let i = 0; i < 5; i++) {
    await new Promise((done) => setTimeout(done, 0));
    flushSync();
  }
}

const words = (element: Element | null | undefined) =>
  (element?.textContent ?? "").replace(/\s+/g, " ").trim();

const findButton = (label: string | RegExp, within: ParentNode = host) =>
  [...within.querySelectorAll("button")].find((button) =>
    typeof label === "string"
      ? words(button) === label
      : label.test(words(button)),
  );

async function press(label: string | RegExp) {
  const button = findButton(label);
  expect(button, `a button called ${label}`).toBeTruthy();
  button!.click();
  await settle();
}

/** The window as a desk or a phone sees it. */
function screenIs(desk: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: () => ({
      matches: desk,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  answers = {};
  apiGetMock.mockReset();
  apiPostMock.mockReset();
  apiPutMock.mockReset();
  apiGetMock.mockImplementation((path: string) =>
    Promise.resolve(ok(answers[path] ?? [])),
  );
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal(
    "confirm",
    vi.fn(() => true),
  );
  screenIs(false);
});

afterEach(() => {
  while (mounted.length > 0) unmount(mounted.pop()!);
  host.remove();
  vi.unstubAllGlobals();
});

describe("Settings answers where the person is looking", () => {
  it("takes the owner to a sensor's new key, which is shown only once", async () => {
    answers["/api/sensors"] = [
      { id: "s-1", name: "Propagator", locationId: "p-1", archived: false },
    ];
    apiPostMock.mockResolvedValue(ok({ key: "glk_example" }));
    render(Sensors, { onBack: vi.fn() });
    await settle();

    await press("Give it a new key");

    const heading = document.activeElement;
    expect(heading?.tagName).toBe("H2");
    expect(words(heading)).toBe("The key for Propagator");
    expect(host.textContent).toContain("glk_example");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("takes the owner to each new token, even while the last one is still showing", async () => {
    const token = (id: string, name: string) =>
      ok({ id, name, token: `hp_example_${id}`, readOnly: true });
    apiPostMock
      .mockResolvedValueOnce(token("1", "First"))
      .mockResolvedValueOnce(token("2", "Second"));
    render(ApiAccess, { onBack: vi.fn() });
    await settle();
    const create = async (name: string) => {
      const input = host.querySelector<HTMLInputElement>("form input")!;
      input.value = name;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      flushSync();
      await press("Create API token");
      return words(document.activeElement);
    };

    expect(await create("First")).toContain("First");
    expect(await create("Second")).toContain("Second");
    expect(host.textContent).toContain("hp_example_2");
  });

  it("puts the sign-in choice back, and says why under it, when a change is refused", async () => {
    answers["/api/staff/sign-in-settings"] = { level: "Personal" };
    apiPutMock.mockResolvedValue(refused(500));
    render(SignInLevel);
    await settle();
    const option = (level: string) =>
      host.querySelector<HTMLInputElement>(`input[value="${level}"]`)!;
    expect(option("Personal").checked).toBe(true);

    option("Strict").click();
    await settle();

    expect(option("Personal").checked).toBe(true);
    expect(option("Strict").checked).toBe(false);
    const alert = option("Strict").closest("label")!.nextElementSibling;
    expect(alert?.getAttribute("role")).toBe("alert");
  });

  it("puts the sign-in choice back when the owner changes their mind", async () => {
    answers["/api/staff/sign-in-settings"] = { level: "Personal" };
    vi.stubGlobal(
      "confirm",
      vi.fn(() => false),
    );
    render(SignInLevel);
    await settle();

    host.querySelector<HTMLInputElement>('input[value="Open"]')!.click();
    await settle();

    expect(apiPutMock).not.toHaveBeenCalled();
    expect(
      host.querySelector<HTMLInputElement>('input[value="Personal"]')!.checked,
    ).toBe(true);
  });

  it("opens the people who have left, and says so there, when someone is marked as left", async () => {
    const person = {
      id: "p-1",
      name: "Alex Green",
      archived: false,
      isOwner: false,
      nameOnly: false,
      hasPassword: true,
    };
    answers["/api/staff"] = [person];
    answers["/api/account/me"] = { id: "o-1", name: "Sam", isOwner: true };
    apiPostMock.mockImplementation(() => {
      answers["/api/staff"] = [{ ...person, archived: true }];
      return Promise.resolve(ok({}));
    });
    render(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await settle();

    await press(/^More/);
    await press("Mark as left");

    const left = host.querySelector<HTMLDetailsElement>("details.archived")!;
    expect(left.open).toBe(true);
    expect(words(left.querySelector('[role="status"]'))).toContain(
      "Alex Green",
    );
  });

  it("says when a copy worked, and when the browser wouldn't allow it", async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(CopyButton, { text: "abc", label: "Copy the key" });

    await press("Copy the key");
    expect(writeText).toHaveBeenCalledWith("abc");
    expect(findButton("Copied")).toBeTruthy();
    expect(host.querySelector('[role="alert"]')).toBeNull();

    writeText.mockRejectedValueOnce(new Error("not allowed"));
    await press("Copied");
    expect(findButton("Copy the key")).toBeTruthy();
    expect(host.querySelector('[role="alert"]')).toBeTruthy();
  });
});

describe("Long Settings lists start short", () => {
  it("shows a few models, with the one in use first", async () => {
    answers["/api/assistant/settings"] = {
      hasKey: true,
      model: "maker/model-30",
      forStaff: false,
      shareBusinessData: false,
      people: [],
    };
    answers["/api/assistant/settings/models"] = Array.from(
      { length: 40 },
      (_, index) => ({
        id: `maker/model-${index + 1}`,
        name: `Model ${index + 1}`,
        promptPerMillion: 1,
        completionPerMillion: 1,
        readsImages: false,
      }),
    );
    render(AssistantSettings, { onBack: vi.fn() });
    await settle();

    const names = () =>
      [...host.querySelectorAll(".model-choice strong")].map(words);
    expect(names()[0]).toBe("Model 30");
    expect(names()).toHaveLength(9);

    // Choosing another doesn't move the list under a finger.
    host.querySelector<HTMLInputElement>('[value="maker/model-3"]')!.click();
    await settle();
    expect(names()[0]).toBe("Model 30");

    await press("Show 25 more");
    expect(names().length).toBeGreaterThan(30);
  });

  it("shows the first spreadsheet problems, then all of them", async () => {
    answers["/api/import/fields"] = [
      {
        kind: "Plants",
        fields: [
          { key: "commonName", label: "Name", required: true, aliases: [] },
        ],
      },
    ];
    apiPostMock.mockResolvedValue(
      ok({
        saved: false,
        adding: 0,
        alreadyThere: [],
        problems: Array.from({ length: 60 }, (_, index) => ({
          row: index + 1,
          problem: "This row needs a name.",
        })),
      }),
    );
    render(ImportSpreadsheet);
    await settle();
    const file = new File(["Name\nLavender\nMint\n"], "plants.csv");
    const input = host.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(input, "files", { value: [file] });
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await settle();

    await press("Check the rows");
    expect(host.querySelectorAll(".plain-list li")).toHaveLength(20);

    await press("Show all 60");
    expect(host.querySelectorAll(".plain-list li")).toHaveLength(60);
  });
});

describe("Settings on a phone", () => {
  it("lists every page once, with one card to a group", async () => {
    render(Settings, {
      me: { id: "o-1", name: "Sam Fielding", isOwner: true, isTeam: false },
      page: null,
      theme: "system",
      onPage: vi.fn(),
      onTheme: vi.fn(),
      onBack: vi.fn(),
      onSignOut: vi.fn(),
      onBecameStation: vi.fn(),
    });
    await settle();

    const groups = [...host.querySelectorAll(".settings-menu > section")];
    for (const group of groups) {
      expect(group.querySelectorAll(".card")).toHaveLength(1);
    }
    const pages = [...host.querySelectorAll(".settings-menu button")].map(
      words,
    );
    expect(new Set(pages).size).toBe(pages.length);
    expect(pages).toContain("Nursery details");
    expect(pages.at(-1)).toBe("Sign out");
  });

  it("keeps only Save at the foot of Labels, so the label being arranged stays in sight", async () => {
    answers["/api/settings/nursery"] = { name: "Example nursery" };
    answers["/api/settings/labels"] = {
      PlantLabel: { layout: "Standard", widthMm: 51, heightMm: 34 },
    };
    answers["/api/printers"] = [
      { id: "z-1", name: "Potting shed", labels: ["PlantLabel"] },
    ];
    const show = async (desk: boolean) => {
      screenIs(desk);
      render(Labels, {
        onBack: vi.fn(),
        onNurseryDetails: vi.fn(),
        onPrinters: vi.fn(),
      });
      await settle();
      const test = findButton("Test on Potting shed");
      expect(test).toBeTruthy();
      return test!.closest(".form-footer") !== null;
    };

    expect(await show(false)).toBe(false);
    unmount(mounted.pop()!);
    expect(await show(true)).toBe(true);
  });
});
