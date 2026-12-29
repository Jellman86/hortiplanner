// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readStartBatchDraft } from "../../lib/startBatchDraft";
import type { Outcome, WorkRequest } from "../../lib/work";
import StartBatch from "./StartBatch.svelte";

// Leaving New batch and coming back must never start the same batch twice.

const apiGetMock = vi.fn();
type BatchRequest = WorkRequest & { body: { quantity?: number } };

const submitMock = vi.fn<(request: BatchRequest) => Promise<Outcome>>();
/** What Recent shows, or null when it can't be loaded. */
let recent: unknown[] | null = null;

vi.mock("../../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: vi.fn(),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../../lib/features.svelte", () => ({ isOn: () => true }));

vi.mock("../../lib/work", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/work")>()),
  submit: (request: WorkRequest) => submitMock(request),
}));

const lists: Record<string, unknown[]> = {
  "/api/plants": [
    {
      id: "plant-1",
      commonName: "Tomato",
      variety: "Moneymaker",
      botanicalName: "Solanum lycopersicum",
      archived: false,
      hasPhoto: false,
      prices: [],
      vatBand: "Zero",
    },
  ],
  "/api/locations": [
    {
      id: "bench-1",
      name: "Bench A",
      path: "Main Nursery / Bench A",
      kind: "Bench",
      parentId: "site-1",
      archived: false,
      code: "P0002",
    },
  ],
};

let host: HTMLDivElement;
let screen: Record<string, unknown> | null = null;
let onDone = vi.fn<(message: string, eventId: string) => void>();

async function settle() {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
  }
}

async function open() {
  onDone = vi.fn<(message: string, eventId: string) => void>();
  screen = mount(StartBatch, {
    target: host,
    props: { userId: "user-1", isOwner: true, onDone, onCancel: vi.fn() },
  });
  await settle();
}

function leave() {
  if (screen) void unmount(screen);
  screen = null;
  host.innerHTML = "";
}

const button = (label: RegExp) =>
  Array.from(host.querySelectorAll("button")).find((item) =>
    label.test(item.textContent?.trim() ?? ""),
  );

async function press(label: RegExp) {
  const found = button(label);
  expect(found, `the ${label} button`).toBeTruthy();
  found!.click();
  await settle();
}

async function goToLastStep() {
  for (let i = 0; i < 8 && !button(/^Start batch$/); i += 1) {
    await press(/^(Next|Skip photos)$/);
  }
}

async function pickTomatoAndGoToLastStep() {
  await press(/Tomato/);
  await goToLastStep();
}

const sentId = (call: number) => submitMock.mock.calls[call][0].body.eventId;
const stored = (request: WorkRequest): Outcome => ({
  kind: "stored",
  eventId: request.body.eventId,
  labelCode: "T0042",
});

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  recent = null;
  submitMock.mockReset();
  apiGetMock.mockReset();
  apiGetMock.mockImplementation((path: string) => {
    if (path === "/api/events/recent") {
      return Promise.resolve({
        data: recent ?? undefined,
        response: new Response("[]", { status: recent ? 200 : 503 }),
      });
    }
    return Promise.resolve({
      data: lists[path] ?? [],
      response: new Response("[]", { status: 200 }),
    });
  });
  sessionStorage.clear();
  localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
});

afterEach(() => {
  leave();
  host.remove();
});

describe("a kept New batch draft that has already been sent", () => {
  it("keeps the same identity after an unclear reply, leaving, coming back and changing it", async () => {
    submitMock.mockResolvedValueOnce({ kind: "unreachable" });
    await open();
    await pickTomatoAndGoToLastStep();
    await press(/^Start batch$/);
    expect(submitMock).toHaveBeenCalledTimes(1);
    expect(readStartBatchDraft("user-1")?.sent?.eventId).toBe(sentId(0));

    leave();
    const kept = readStartBatchDraft("user-1")!;
    sessionStorage.setItem(
      "hortiplanner.startBatch.draft:user-1",
      JSON.stringify({ ...kept, quantity: 9 }),
    );

    submitMock.mockImplementationOnce(async (request) => stored(request));
    await open();
    expect(host.textContent).toContain("brought back");
    await goToLastStep();
    await press(/^Start batch$/);

    expect(submitMock).toHaveBeenCalledTimes(2);
    expect(submitMock.mock.calls[1][0].body.quantity).toBe(9);
    expect(sentId(1)).toBe(sentId(0));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(readStartBatchDraft("user-1")).toBeNull();
  });

  it("doesn't bring the batch back when it saved after the person left", async () => {
    let answer!: (outcome: Outcome) => void;
    submitMock.mockImplementationOnce(
      () => new Promise((resolve) => (answer = resolve)),
    );
    await open();
    await pickTomatoAndGoToLastStep();
    await press(/^Start batch$/);
    leave();

    answer(stored(submitMock.mock.calls[0][0]));
    await settle();

    expect(readStartBatchDraft("user-1")).toBeNull();
  });

  it("keeps the same identity when the person comes back before the first try has answered", async () => {
    let answer!: (outcome: Outcome) => void;
    submitMock.mockImplementationOnce(
      () => new Promise((resolve) => (answer = resolve)),
    );
    await open();
    await pickTomatoAndGoToLastStep();
    await press(/^Start batch$/);
    leave();
    await open();
    answer(stored(submitMock.mock.calls[0][0]));
    await settle();

    submitMock.mockImplementationOnce(async (request) => stored(request));
    await goToLastStep();
    await press(/^Start batch$/);

    expect(sentId(1)).toBe(sentId(0));
  });

  it("leaves a different draft alone when an earlier batch saves late", async () => {
    let answer!: (outcome: Outcome) => void;
    submitMock.mockImplementationOnce(
      () => new Promise((resolve) => (answer = resolve)),
    );
    await open();
    await pickTomatoAndGoToLastStep();
    await press(/^Start batch$/);
    leave();
    const newer = { ...readStartBatchDraft("user-1")!, sent: null };
    sessionStorage.setItem(
      "hortiplanner.startBatch.draft:user-1",
      JSON.stringify(newer),
    );

    answer(stored(submitMock.mock.calls[0][0]));
    await settle();

    expect(readStartBatchDraft("user-1")).toEqual(newer);
  });

  it("brings the already saved notice into view and only starts another batch when asked to", async () => {
    submitMock.mockResolvedValueOnce({ kind: "unreachable" });
    await open();
    await pickTomatoAndGoToLastStep();
    await press(/^Start batch$/);
    recent = [
      { id: sentId(0), labelCode: "T0042", lines: [{ quantityChange: 1 }] },
    ];
    submitMock.mockResolvedValueOnce({ kind: "refused", problem: "IdInUse" });
    const scrolledTo = vi.fn();
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolledTo(this.textContent);
    };
    await press(/^Start batch$/);

    expect(scrolledTo).toHaveBeenLastCalledWith(
      expect.stringContaining("already saved with 1 plant"),
    );
    // The button that was just pressed is gone, so a second impatient tap can't sow it twice.
    expect(button(/^Start batch$/)).toBeUndefined();

    submitMock.mockImplementationOnce(async (request) => stored(request));
    await press(/^Start a separate batch$/);
    expect(submitMock).toHaveBeenCalledTimes(3);
    expect(sentId(2)).not.toBe(sentId(0));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("checks Recent before Start again, and stays put when it can't check", async () => {
    submitMock.mockResolvedValueOnce({ kind: "unreachable" });
    await open();
    await pickTomatoAndGoToLastStep();
    await press(/^Start batch$/);
    leave();
    await open();

    await press(/^Start again$/);
    expect(host.textContent).toContain("couldn't check whether");
    expect(readStartBatchDraft("user-1")?.sent?.eventId).toBe(sentId(0));

    recent = [{ id: sentId(0), labelCode: "T0042", lines: [] }];
    await press(/^Start again$/);
    expect(host.textContent).toContain("already saved as T0042");
    expect(readStartBatchDraft("user-1")).toBeNull();
  });
});
