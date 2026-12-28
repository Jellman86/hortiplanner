// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Consignments from "./manage/Consignments.svelte";
import Home from "./Home.svelte";
import Jobs from "./manage/Jobs.svelte";
import NurseryDetails from "./settings/NurseryDetails.svelte";
import Register from "./manage/Register.svelte";
import SeedStockDetail from "./manage/SeedStockDetail.svelte";
import Treatments from "./manage/Treatments.svelte";
import LifecycleTimeline from "./manage/LifecycleTimeline.svelte";
import ContainerView from "./work/ContainerView.svelte";
import { needs } from "../lib/needs.svelte";
import { tooltipState } from "../lib/tooltip.svelte";

const apiGetMock = vi.fn();
const apiPostMock = vi.fn();
const apiPutMock = vi.fn();
const apiDeleteMock = vi.fn();
const recordWorkMock = vi.fn();

vi.mock("../api/client", () => ({
  api: {
    GET: (...args: unknown[]) => apiGetMock(...args),
    POST: (...args: unknown[]) => apiPostMock(...args),
    PUT: (...args: unknown[]) => apiPutMock(...args),
    DELETE: (...args: unknown[]) => apiDeleteMock(...args),
  },
  sessionEnded: "hortiplanner:session-ended",
}));

vi.mock("../lib/queue", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/queue")>()),
  recordWork: (...args: unknown[]) => recordWorkMock(...args),
  undoWork: (...args: unknown[]) => recordWorkMock(...args),
  queue: { waiting: 0, failed: [] },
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
  await new Promise((r) => setTimeout(r, 0));
  flushSync();
}

function findButton(label: string | RegExp) {
  return Array.from(host.querySelectorAll("button")).find((button) => {
    const text = button.textContent?.trim() ?? "";
    return typeof label === "string" ? text === label : label.test(text);
  });
}

describe("Batch D compliance review fixes UI", () => {
  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    apiGetMock.mockReset();
    apiPostMock.mockReset();
    apiPutMock.mockReset();
    apiDeleteMock.mockReset();
    recordWorkMock.mockReset();
  });

  afterEach(() => {
    for (const instance of mounted.splice(0)) {
      unmount(instance);
    }
    host.remove();
  });

  it("Item 4: hides Remove after a package passport is marked not used, offers never-went & date change, and shows inline alert beside the button", async () => {
    const consignmentId = "11111111-1111-1111-1111-111111111111";
    const packageId = "22222222-2222-2222-2222-222222222222";
    const today = new Date().toISOString().slice(0, 10);

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/consignments") {
        return Promise.resolve({
          data: [
            {
              id: consignmentId,
              number: 1,
              kind: "TradeSale",
              sentTo: "Cancelled Order Ltd",
              sentOn: today,
              passportNeeded: true,
              packages: 1,
              packagesPassported: 0,
              latePassportActionDate: null,
              notSentAt: null,
            },
          ],
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/consignments/{id}") {
        return Promise.resolve({
          data: {
            id: consignmentId,
            number: 1,
            kind: "TradeSale",
            sentTo: "Cancelled Order Ltd",
            sentOn: today,
            passportNeeded: true,
            why: "Plants moved to another business need a UK plant passport.",
            notes: null,
            recipientWarning: null,
            latePassportActionDate: null,
            latePassportActionNote: null,
            latePassportRecordedBy: null,
            notSentAt: null,
            notSentBy: null,
            notSentReason: null,
            packages: [
              {
                id: packageId,
                number: 1,
                lines: [
                  {
                    quantity: 5,
                    plantName: "Lavender",
                    traceabilityCode: "LAV-01",
                    labelCode: "T001",
                    propagatingMaterial: false,
                  },
                ],
                passport: null,
                voidedPassports: [
                  {
                    issuedOn: today,
                    voidedOn: today,
                    voidReason: "Order cancelled",
                  },
                ],
              },
            ],
          },
          response: { ok: true, status: 200 },
        });
      }
      if (
        path === "/api/consignments/{id}/packages/{packageId}/passport-draft"
      ) {
        return Promise.resolve({
          data: { fingerprint: null, problems: ["Not ready"] },
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    apiPutMock.mockResolvedValue({
      error: { problem: "Issued" },
      response: { ok: false, status: 409 },
    });

    render(Consignments, {
      onBack: () => {},
      initialConsignmentId: consignmentId,
    });
    await settle();
    await settle();

    // Remove must NOT be offered once any passport (even not-used) exists on the consignment.
    expect(findButton("Remove this consignment")).toBeUndefined();
    expect(findButton("These plants never went")).toBeDefined();
    const changeDateBtn = findButton("Change the date sent");
    expect(changeDateBtn).toBeDefined();

    changeDateBtn!.click();
    flushSync();

    const saveDateBtn = findButton("Save date sent");
    expect(saveDateBtn).toBeDefined();
    const dateForm = saveDateBtn!.closest("form")!;
    dateForm.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await settle();

    // Error alert must be inside the date form right next to the pressed button, announced to screen readers.
    const alert = dateForm.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(alert!.textContent).toContain("These plants have a passport");
  });

  it("lets a sent consignment with a passport have its date corrected, or be marked as never sent with a reason", async () => {
    const consignmentId = "11111111-1111-1111-1111-111111111112";
    const packageId = "22222222-2222-2222-2222-222222222223";
    const day = (back: number) =>
      new Date(Date.now() - back * 86_400_000).toISOString().slice(0, 10);
    apiGetMock.mockImplementation((path: string) =>
      Promise.resolve({
        data:
          path === "/api/consignments/{id}"
            ? {
                id: consignmentId,
                number: 7,
                kind: "TradeSale",
                sentTo: "Hilltop Garden Centre",
                sentOn: day(3),
                passportNeeded: true,
                why: "Plants moved to another business need a UK plant passport.",
                notes: null,
                sentOnChanges: [
                  {
                    before: day(4),
                    after: day(3),
                    changedAt: `${day(2)}T10:00:00Z`,
                    changedBy: "Sam Fielding",
                    reason: "The courier came a day late",
                  },
                ],
                packages: [
                  {
                    id: packageId,
                    number: 1,
                    lines: [],
                    passport: {
                      partB: "GB-123456",
                      issuedOn: day(5),
                      lines: [],
                    },
                    voidedPassports: [],
                  },
                ],
              }
            : [],
        response: { ok: true, status: 200 },
      }),
    );
    apiPutMock.mockResolvedValue({ response: { ok: true, status: 204 } });
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);

    render(Consignments, {
      onBack: () => {},
      initialConsignmentId: consignmentId,
    });
    await settle();
    await settle();

    expect(host.textContent).toContain("Changes to the date sent");
    expect(host.textContent).toContain("Reason: The courier came a day late");
    // The day it went has passed, so its passport was used.
    expect(findButton("Mark not used")).toBeUndefined();
    expect(findButton("Remove this consignment")).toBeUndefined();

    findButton("Change the date sent")!.click();
    flushSync();
    expect(host.textContent).toContain("The passport was issued on");
    const dateForm = findButton("Save date sent")!.closest("form")!;
    const why = dateForm.querySelector("input[maxlength='500']");
    (why as HTMLInputElement).value = "Collected later";
    why!.dispatchEvent(new Event("input", { bubbles: true }));
    dateForm.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await settle();
    expect(apiPutMock).toHaveBeenCalledWith(
      "/api/consignments/{id}/sent-on",
      expect.objectContaining({
        body: { sentOn: day(3), reason: "Collected later" },
      }),
    );

    findButton("These plants never went")!.click();
    flushSync();
    expect(host.textContent).toContain(
      "Its passports will be marked as not used, with today's date",
    );
    const neverForm = findButton("Confirm plants never went")!.closest("form")!;
    const send = async () => {
      neverForm.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      await settle();
    };
    await send();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(neverForm.querySelector('[role="alert"]')?.textContent).toContain(
      "Say why the plants didn't go",
    );
    const reason = neverForm.querySelector("input")!;
    reason.value = "Customer cancelled";
    reason.dispatchEvent(new Event("input", { bubbles: true }));
    await send();
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/consignments/${consignmentId}/not-sent`,
      expect.objectContaining({
        body: JSON.stringify({ reason: "Customer cancelled" }),
      }),
    );
    vi.unstubAllGlobals();
  });

  it("Item 5: keeps displaying a recorded late-passport note as history after the consignment is redated to today or later", async () => {
    const consignmentId = "33333333-3333-3333-3333-333333333333";
    const tomorrow = new Date(Date.now() + 86_400_000)
      .toISOString()
      .slice(0, 10);

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/consignments") {
        return Promise.resolve({
          data: [],
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/consignments/{id}") {
        return Promise.resolve({
          data: {
            id: consignmentId,
            number: 2,
            kind: "TradeSale",
            sentTo: "Redated Buyer Ltd",
            sentOn: tomorrow,
            passportNeeded: true,
            why: "Plants moved to another business need a UK plant passport.",
            notes: null,
            recipientWarning: null,
            latePassportActionDate: "2026-12-27",
            latePassportActionNote:
              "Spoke to APHA inspector before fixing the date.",
            latePassportRecordedBy: "Sam Fielding",
            latePassportRecordedAt: "2026-12-27T10:15:00Z",
            notSentAt: null,
            notSentBy: null,
            notSentReason: null,
            packages: [],
          },
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    render(Consignments, {
      onBack: () => {},
      initialConsignmentId: consignmentId,
    });
    await settle();
    await settle();

    expect(host.textContent).toContain(
      "Spoke to APHA inspector before fixing the date.",
    );
    expect(host.textContent).toContain("Sam Fielding");
  });

  it("Item 9: staff Home does not say you are up to date when holds or due benches are showing", async () => {
    needs.alerts = [];
    needs.loaded = true;
    needs.failed = false;
    needs.offline = false;

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/features") {
        return Promise.resolve({
          data: [
            { feature: "Passports", on: true },
            { feature: "Jobs", on: true },
          ],
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/staff-home-health") {
        return Promise.resolve({
          data: {
            duePlacesCount: 2,
            dueTraysCount: 5,
            duePlaces: [
              { name: "Greenhouse 1, Bench 1", trayCount: 3 },
              { name: "Tunnel 1", trayCount: 2 },
            ],
            activeHolds: [
              {
                containerId: "00000000-0000-0000-0000-000000000111",
                labelCode: "C000006",
                place: "Greenhouse 1, Bench 2",
              },
            ],
          },
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/assistant/status") {
        return Promise.resolve({
          data: { canAsk: false, ready: false, readsImages: false, spent: 0 },
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    render(Home, {
      me: {
        id: "staff-1",
        name: "Alex Green",
        isOwner: false,
        isTeam: false,
        pictureAt: null,
      },
      atBench: false,
      onSignedOut: () => {},
    });
    await settle();
    await settle();

    expect(host.textContent).toContain("C000006 is on a plant health hold");
    expect(host.textContent).toContain(
      "2 benches are due a plant health check",
    );
    expect(host.textContent).not.toContain("You’re up to date");
    expect(host.textContent).not.toContain("There are no jobs due today.");
  });

  it("Item 9: staff Home says there are no jobs due when nothing on the page needs doing", async () => {
    needs.alerts = [];
    needs.loaded = true;
    needs.failed = false;
    needs.offline = false;

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/features") {
        return Promise.resolve({
          data: [
            { feature: "Passports", on: true },
            { feature: "Jobs", on: true },
          ],
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/staff-home-health") {
        return Promise.resolve({
          data: {
            duePlacesCount: 0,
            dueTraysCount: 0,
            duePlaces: [],
            activeHolds: [],
          },
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/assistant/status") {
        return Promise.resolve({
          data: { canAsk: false, ready: false, readsImages: false, spent: 0 },
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    render(Home, {
      me: {
        id: "staff-1",
        name: "Alex Green",
        isOwner: false,
        isTeam: false,
        pictureAt: null,
      },
      atBench: false,
      onSignedOut: () => {},
    });
    await settle();
    await settle();

    expect(host.textContent).toContain("There are no jobs due today.");
  });

  it("Item 16: NurseryDetails payment details hint says invoices only, not credit notes", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/settings/nursery") {
        return Promise.resolve({
          data: {
            name: "Meadowbank Nursery",
            address: "1 Lane",
            phone: "",
            email: "",
            website: "",
            registrationNumber: "123456",
            vatNumber: "",
            vatRegistered: false,
            paymentTermsDays: 30,
            paymentDetails: "",
            hasLogo: false,
            countNotForNurserySpending: false,
            sellsTradeOrDistance: true,
            passportAuthorisationStatus: "Yes",
            authorisationRenewsOn: "2027-09-01",
          },
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/settings/vat-rates") {
        return Promise.resolve({
          data: { standard: 20, reduced: 5, zero: 0, changes: [] },
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    render(NurseryDetails, { onBack: () => {} });
    await settle();
    await settle();

    expect(host.textContent).toContain(
      "Printed on every invoice you issue from now on.",
    );
    expect(host.textContent).not.toContain("invoice and credit note");
  });

  it("Item 17: staff can open Treated on a held tray to record a treatment dated before the hold", async () => {
    const trayId = "44444444-4444-4444-4444-444444444444";
    const batchId = "55555555-5555-5555-5555-555555555555";
    const holdAt = new Date().toISOString();
    const startedAt = new Date(Date.now() - 5 * 86_400_000).toISOString();

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/containers/by-label/{label}") {
        return Promise.resolve({
          data: {
            id: trayId,
            labelCode: "C000044",
            kind: "Tray",
            startedAt,
            locationId: null,
            locationName: "Greenhouse 1",
            potSizeId: null,
            potSizeName: null,
            stage: "PottedOn",
            stageSince: startedAt,
            contents: [
              {
                batchId,
                traceabilityCode: "B000044",
                plantId: "66666666-6666-6666-6666-666666666666",
                commonName: "Lavender",
                variety: "Hidcote",
                quantity: 20,
                notCounted: false,
                source: "SeedLot",
                purpose: "ForSale",
                costMissing: false,
              },
            ],
          },
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/containers/{id}/plant-health") {
        return Promise.resolve({
          data: {
            onHold: true,
            holdStartedAt: holdAt,
            holdFindings: "Suspected Xylella symptoms",
            holdOriginContainerId: trayId,
            holdOriginTrayCode: "C000044",
            holdContext: {
              originContainerId: trayId,
              originTrayCode: "C000044",
              holdStartedAt: holdAt,
              holdFindings: "Suspected Xylella symptoms",
              relatedTrays: [
                {
                  containerId: trayId,
                  labelCode: "C000044",
                  place: "Greenhouse 1",
                  isOrigin: true,
                },
              ],
              onwardRecipients: null,
              aphaReport: null,
            },
          },
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/treatments/choices") {
        return Promise.resolve({
          data: {
            products: ["SB Plant Invigorator"],
            doses: ["2ml/L"],
            areas: ["Bench 1"],
          },
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    recordWorkMock.mockResolvedValue({ kind: "stored", eventId: "ev-treat-1" });
    const onDone = vi.fn();

    render(ContainerView, {
      label: "C000044",
      onDone,
      onCancel: () => {},
      onNotFound: () => {},
    });
    await settle();
    await settle();

    const treatedButton = findButton("Treated");
    expect(treatedButton).toBeDefined();
    expect(treatedButton!.disabled).toBe(false);

    treatedButton!.click();
    flushSync();
    await settle();

    expect(host.textContent?.replace(/\s+/g, " ")).toContain("before the hold");
    // Today must NOT be offered in the date picker when the hold started today.
    expect(findButton("Today")).toBeUndefined();
    expect(findButton("Yesterday")).toBeDefined();

    // Fill Product, Dose, Area and submit: recorded work must be dated before holdAt.
    const inputs = Array.from(host.querySelectorAll("input"));
    const fill = (labelText: string, value: string) => {
      const label = Array.from(host.querySelectorAll("label")).find((l) =>
        l.textContent?.includes(labelText),
      );
      const input = label?.querySelector("input") as HTMLInputElement | null;
      expect(input, `input for ${labelText}`).not.toBeNull();
      input!.value = value;
      input!.dispatchEvent(new Event("input", { bubbles: true }));
    };
    expect(inputs.length).toBeGreaterThan(0);
    fill("Product", "Neem oil");
    fill("Dose", "2ml/L");
    fill("Area treated", "Bench 1");
    flushSync();

    const doneButton = findButton("Done");
    expect(doneButton).toBeDefined();
    expect(doneButton!.disabled).toBe(false);
    doneButton!
      .closest("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settle();

    expect(recordWorkMock).toHaveBeenCalledTimes(1);
    const submitted = recordWorkMock.mock.calls[0][0] as {
      body: { occurredAt: string; product: string };
    };
    expect(submitted.body.product).toBe("Neem oil");
    expect(Date.parse(submitted.body.occurredAt)).toBeLessThan(
      Date.parse(holdAt),
    );
  });

  it("Item 18: issuing a passport with a business tray sale updates the tray count instead of leaving it stale", async () => {
    const trayId = "77777777-7777-7777-7777-777777777777";
    const batchId = "88888888-8888-8888-8888-888888888888";
    const startedAt = new Date(Date.now() - 10 * 86_400_000).toISOString();
    let remaining = 20;
    let issuedRows: Record<string, unknown>[] = [];

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/containers/by-label/{label}") {
        return Promise.resolve({
          data: {
            id: trayId,
            labelCode: "C000077",
            kind: "Tray",
            startedAt,
            locationId: null,
            locationName: "Bench 1",
            potSizeId: null,
            potSizeName: null,
            stage: "Ready",
            stageSince: startedAt,
            contents: [
              {
                batchId,
                traceabilityCode: "B000077",
                plantId: "99999999-9999-9999-9999-999999999999",
                commonName: "Lavender",
                variety: "Hidcote",
                quantity: remaining,
                notCounted: false,
                source: "SeedLot",
                purpose: "ForSale",
                costMissing: false,
              },
            ],
          },
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/containers/{id}/plant-health") {
        return Promise.resolve({
          data: { onHold: false },
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/batches/{id}/passport-draft") {
        return Promise.resolve({
          data: {
            partA: "Lavandula angustifolia",
            partB: "123456",
            partC: "B000077",
            partD: "GB",
            originRule: "Raised here from seed.",
            available: remaining,
            problems: [],
            xylellaHost: true,
            propagatingMaterial: false,
            needsActiveGrowthConfirmation: false,
            authorisationNeedsConfirmation: false,
            authorisationWarning: null,
            pestFreeAreaWarning: null,
            missingReceivedPassportWarning: null,
          },
          response: { ok: true, status: 200 },
        });
      }
      if (path === "/api/passports") {
        return Promise.resolve({
          data: issuedRows,
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    apiPostMock.mockImplementation((path: string) => {
      if (path === "/api/passports") {
        const created = {
          id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
          issuedOn: new Date().toISOString().slice(0, 10),
          quantity: 5,
          issuedTo: "Hilltop Garden Centre",
          partA: "Lavandula angustifolia",
          partB: "123456",
          partC: "B000077",
          partD: "GB",
          originRule: "Raised here from seed.",
        };
        issuedRows = [created];
        return Promise.resolve({
          data: { id: created.id },
          response: { ok: true, status: 201 },
        });
      }
      return Promise.resolve({ data: {}, response: { ok: true, status: 200 } });
    });

    recordWorkMock.mockImplementation(() => {
      remaining = 10;
      return Promise.resolve({ kind: "stored", eventId: "ev-sale-1" });
    });

    render(ContainerView, {
      label: "C000077",
      onTrace: () => {},
      onDone: () => {},
      onCancel: () => {},
      onNotFound: () => {},
    });
    await settle();
    await settle();

    findButton("Sold")!.click();
    flushSync();
    await settle();

    const businessRadio = Array.from(host.querySelectorAll("label"))
      .find((l) =>
        l.textContent?.includes("A business, or an order taken online"),
      )
      ?.querySelector("input") as HTMLInputElement;
    businessRadio.click();
    flushSync();

    const halfBtn = findButton("Half (10)");
    expect(halfBtn).toBeDefined();
    halfBtn!.click();
    flushSync();

    const continueBtn = findButton(/Continue to plant passport/);
    expect(continueBtn).toBeDefined();
    continueBtn!
      .closest("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settle();
    await settle();

    const goingToLabel = Array.from(host.querySelectorAll("label")).find((l) =>
      l.textContent?.includes("Going to"),
    );
    const goingToInput = goingToLabel!.querySelector(
      "input",
    ) as HTMLInputElement;
    goingToInput.value = "Hilltop Garden Centre";
    goingToInput.dispatchEvent(new Event("input", { bubbles: true }));

    const examinedLabel = Array.from(host.querySelectorAll("label")).find((l) =>
      l.textContent?.includes("I've examined these plants just now"),
    );
    const examinedInput = examinedLabel!.querySelector(
      "input",
    ) as HTMLInputElement;
    examinedInput.click();
    flushSync();

    const issueBtn = findButton("Issue passport");
    expect(issueBtn).toBeDefined();
    expect(issueBtn!.disabled).toBe(false);
    issueBtn!.click();
    await settle();
    await settle();

    expect(recordWorkMock).toHaveBeenCalledTimes(1);
    // Issued passport confirmation stays visible, AND the tray count header updates from 20 to 15!
    expect(host.textContent).toContain("The passport has been issued.");
    expect(host.textContent).toContain("10 Lavender");
    expect(host.textContent).not.toContain("20 Lavender");
  });

  it("Item 20: SeedStockDetail and LifecycleTimeline offer asked-supplier and phytosanitary certificate options for owners", async () => {
    const stockId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
    const supplierId = "cccccccc-cccc-cccc-cccc-cccccccccccc";
    const seedStockItem = {
      id: stockId,
      description: "Tomato 'Moneymaker' 50 seeds",
      unit: "Packets",
      initialAmount: 1,
      usedAmount: 0,
      remainingAmount: 1,
      remainingUncertain: false,
      status: "Held",
      plantId: "dddddddd-dddd-dddd-dddd-dddddddddddd",
      plantName: "Tomato 'Moneymaker'",
      botanicalName: "Solanum lycopersicum",
      supplierId,
      supplierName: "Premier Seeds",
      locationId: null,
      locationName: null,
      seedsPerPacket: 50,
      packetSays: "50 seeds",
      sourceReference: "LOT-99",
      sowBy: "2027-12-31",
      originCountry: "NL",
      supplierDocumentRef: null,
      notes: null,
      acquiredOn: "2026-12-20",
      purchaseLineId: null,
      purchaseId: null,
      purchaseReference: null,
      purchaseLineDescription: null,
      financialVoided: false,
      setAside: false,
      ownSavedSeed: false,
      parentBatchId: null,
      parentBatchCode: null,
      passportRequirement: "Required",
      hasValidPassport: false,
      phytosanitaryCertificateNumber: null,
      phytosanitaryCertificateDate: null,
      supplierPassportAskedOn: null,
      supplierPassportAskedNote: null,
      batchCount: 0,
      costWithVat: null,
      costBeforeVat: null,
      costSource: null,
      costAnswer: null,
      photoCount: 0,
      mainPhotoId: null,
      mainPhotoSource: null,
      speciesPhotoUrl: null,
      speciesPhotoCredit: null,
      hideSpeciesPhoto: false,
    };

    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/seed-stock/{id}/received-passport-draft") {
        return Promise.resolve({
          data: {
            supplierId,
            partA: "Solanum lycopersicum",
            partB: "UK-12345",
            partC: "LOT-99",
            partD: "NL",
          },
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    apiPostMock.mockResolvedValue({
      data: {},
      response: { ok: true, status: 204 },
    });

    render(SeedStockDetail, {
      detail: {
        item: seedStockItem,
        batches: [],
        adjustments: [],
        certificateChanges: [],
        passports: [],
        germinationChecks: [],
        photos: [],
      },
      plants: [],
      suppliers: [{ id: supplierId, name: "Premier Seeds", archivedAt: null }],
      locations: [],
      isOwner: true,
      onBack: () => {},
      onRefresh: async () => {},
      onSow: () => {},
    });
    await settle();

    findButton("Record received passport")!.click();
    await settle();
    expect(host.textContent).toContain("No, I've asked the supplier for it");
    expect(host.textContent).toContain(
      "Came with a phytosanitary certificate (direct import)",
    );

    // Choose "No, I've asked the supplier for it" and save -> posts to /api/seed-stock/{id}/missing-passport.
    const askedRadio = host.querySelector(
      'input[name="seed-pp-mode"][value="asked"]',
    ) as HTMLInputElement;
    askedRadio.click();
    flushSync();
    expect(host.textContent).toContain("Copy message");
    findButton("Save date asked")!
      .closest("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settle();
    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/seed-stock/{id}/missing-passport",
      expect.objectContaining({
        params: { path: { id: stockId } },
        body: expect.objectContaining({ action: "AskedSupplier" }),
      }),
    );

    // Mount LifecycleTimeline and verify it also offers both options and submits PhytosanitaryCertificate.
    apiPostMock.mockClear();
    for (const instance of mounted.splice(0)) {
      unmount(instance);
    }
    host.innerHTML = "";

    render(LifecycleTimeline, {
      detail: {
        summary: {
          id: stockId,
          kind: "seed-stock",
          plantId: seedStockItem.plantId,
          plantName: seedStockItem.plantName,
          botanicalName: seedStockItem.botanicalName,
          supplierId,
          supplierName: "Premier Seeds",
          source: "SeedLot",
          sourceReference: "LOT-99",
          stage: "Seed",
          liveTotal: 0,
          sownTotal: 0,
          emergedTotal: 0,
          soldTotal: 0,
          lostTotal: 0,
          uncountedTrays: 0,
          hasProvenanceGap: false,
          needsSeedPassport: true,
          passportReady: false,
          onHold: false,
          batchCount: 0,
          containerCount: 0,
          purpose: "ForSale",
          ownSavedSeed: false,
          purchasedOn: "2026-12-20",
          startedAt: "2026-12-20T09:00:00Z",
          lastWorkAt: "2026-12-20T09:00:00Z",
          seedRemainingText: "1 packet",
          places: [],
          batchCodes: [],
          trayCodes: [],
          gaps: ["SeedPassportMissing"],
        },
        seedStock: seedStockItem,
        batches: [],
        containers: [],
        timeline: [],
        milestones: [],
      },
      plants: [],
      suppliers: [{ id: supplierId, name: "Premier Seeds", archivedAt: null }],
      locations: [],
      isOwner: true,
      onBack: () => {},
      onRefresh: async () => {},
      onOpenTray: () => {},
    });
    await settle();

    findButton("Record received seed passport")!.click();
    await settle();
    expect(host.textContent).toContain("No, I've asked the supplier for it");
    expect(host.textContent).toContain(
      "Came with a phytosanitary certificate (direct import)",
    );

    const phytoRadio = host.querySelector(
      'input[name="lifecycle-pp-mode"][value="phyto"]',
    ) as HTMLInputElement;
    phytoRadio.click();
    flushSync();
    const certLabel = Array.from(host.querySelectorAll("label")).find((l) =>
      l.textContent?.includes("Phytosanitary certificate number"),
    );
    const certInput = certLabel!.querySelector("input") as HTMLInputElement;
    certInput.value = "NL-PHYTO-2026-42";
    certInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    findButton("Save certificate")!
      .closest("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settle();
    expect(apiPostMock).toHaveBeenCalledWith(
      "/api/seed-stock/{id}/missing-passport",
      expect.objectContaining({
        params: { path: { id: stockId } },
        body: expect.objectContaining({
          action: "PhytosanitaryCertificate",
          certificateNumber: "NL-PHYTO-2026-42",
        }),
      }),
    );
  });

  it("Item 12: Register displays phytosanitary certificates clearly named as certificates, not passports", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/passport-register") {
        return Promise.resolve({
          data: {
            operator: {
              nurseryName: "Meadowbank Nursery",
              registrationNumber: "123456",
              authorisationRenewsOn: "2027-09-01",
              passportAuthorisationStatus: "Yes",
            },
            from: "2024-01-01",
            to: "2026-12-27",
            issued: [],
            received: [],
            examinations: [],
            certificateChanges: [],
            phytosanitaryCertificates: [
              {
                certificateDate: "2026-12-20",
                certificateNumber: "NL-PHYTO-2026-88",
                supplier: "Dutch Plugs BV",
                batchId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
                batchCode: "B000088",
                plantName: "Lavender 'Hidcote'",
                originCountry: "NL",
              },
            ],
          },
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    render(Register, { onBack: () => {}, onTrace: () => {} });
    await settle();
    await settle();

    const text = host.textContent?.replace(/\s+/g, " ") ?? "";
    expect(text).toContain("Phytosanitary certificates");
    expect(text).toContain("NL-PHYTO-2026-88");
    expect(text).toContain("Dutch Plugs BV");
    expect(text).toContain("not UK plant passports");
    // CSV link must be offered when phytosanitary certificates exist even if received passports is empty.
    const csvLink = Array.from(host.querySelectorAll("a")).find((a) =>
      a.getAttribute("href")?.includes("/api/passport-register/received.csv"),
    );
    expect(csvLink).toBeDefined();
  });

  it("Item 10: Treatments list shows inspector name, instruction date and note", async () => {
    apiGetMock.mockImplementation((path: string) => {
      if (path === "/api/treatments") {
        return Promise.resolve({
          data: [
            {
              eventId: "12121212-1212-1212-1212-121212121212",
              treatedAt: "2026-12-27T09:00:00Z",
              trayCode: "C000010",
              crop: "Lavender",
              product: "Approved Spray",
              mappNumber: "MAPP 11111",
              dose: "5ml/L",
              area: "Quarantine",
              recordedBy: "Sam Fielding",
              inspectorWho: "Inspector Morgan",
              inspectorInstructedOn: "2026-12-27",
              inspectorNote: "Spray and keep isolated",
            },
          ],
          response: { ok: true, status: 200 },
        });
      }
      return Promise.resolve({ data: [], response: { ok: true, status: 200 } });
    });

    render(Treatments, { onBack: () => {} });
    await settle();
    await settle();

    const text = host.textContent?.replace(/\s+/g, " ") ?? "";
    expect(text).toContain("Inspector Morgan");
    expect(text).toContain("27 Dec");
    expect(text).toContain("Spray and keep isolated");
  });

  it("Item 21: Jobs intro explains owner-only jobs stay hidden from staff", async () => {
    apiGetMock.mockResolvedValue({
      data: [],
      response: { ok: true, status: 200 },
    });

    render(Jobs, { onBack: () => {} });
    await settle();
    await settle();

    const helpBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label*="repeating jobs" i]',
    );
    expect(helpBtn).toBeTruthy();
    helpBtn?.click();
    await settle();

    const text = (tooltipState.text ?? "").replace(/\s+/g, " ");
    expect(text).not.toContain("and anyone can tick them off.");
    expect(text).toContain("hidden from staff");
  });
});
