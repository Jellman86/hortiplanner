// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import * as loadState from "../lib/loadState";
import {
  clearOtherStartBatchDrafts,
  readStartBatchDraft,
  writeStartBatchDraft,
  type StartBatchDraft,
} from "../lib/startBatchDraft";
import Bench from "./Bench.svelte";
import Overview from "./Overview.svelte";
import SupplierWizard from "./manage/SupplierWizard.svelte";
import NurseryDetails from "./settings/NurseryDetails.svelte";
import LifecycleBenchBar from "./work/LifecycleBenchBar.svelte";
import Lose from "./work/Lose.svelte";
import MoveMany from "./work/MoveMany.svelte";

const ok = <T>(data: T) => ({
  data,
  error: undefined,
  response: new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  }),
});

async function waitFor(check: () => void, tries = 40) {
  let lastError: unknown;
  for (let i = 0; i < tries; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
    flushSync();
    try {
      check();
      return;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const mounted: Array<ReturnType<typeof mount>> = [];

function show(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: any,
  props: Record<string, unknown>,
) {
  const target = document.createElement("div");
  document.body.appendChild(target);
  const instance = mount(component, { target, props });
  mounted.push(instance);
  return target;
}

function makeDraft(userId: string): StartBatchDraft {
  return {
    version: 2,
    userId,
    stage: 2,
    picked: {
      kind: "plant",
      id: "p-1",
      commonName: "Lavender",
      variety: null,
      botanicalName: null,
      photoUrl: null,
    },
    variety: "",
    plantId: "p-1",
    plantMadeFor: "",
    quantity: 12,
    sownAs: "Counted",
    packetShare: "Part",
    packetCount: 1,
    aboutSeeds: 20,
    grams: "",
    packetSays: "",
    purpose: "ForSale",
    containerKind: "Tray",
    trays: 1,
    traysChosen: false,
    moduleTrays: false,
    customCellSize: null,
    cellsPerTray: null,
    potSizeId: "",
    source: "SeedLot",
    startedOn: null,
    startedOnChosen: false,
    supplierId: "",
    newSupplier: "",
    newPassport: "",
    newOther: "",
    sourceReference: "",
    sowBy: "",
    originCountry: "GB",
    otherCountry: false,
    cost: "",
    costNothing: false,
    locationId: "",
    cuttingsMode: false,
    motherId: "",
    newMother: "",
    chosenStock: null,
    chosenInvoiceLine: null,
    seedPassport: null,
    packet: null,
    fromPhoto: {},
    madeSeed: false,
    photoKinds: [],
  };
}

afterEach(() => {
  while (mounted.length) unmount(mounted.pop()!);
  document.body.innerHTML = "";
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe("Items 10, 11, 13-Lose and 14 polish fixes", () => {
  it("Item 10: MoveMany tells staff to ask the owner when there are no places", async () => {
    vi.spyOn(api, "GET").mockResolvedValue(ok([]) as never);

    const host = show(MoveMany, { isOwner: false, onFinished: vi.fn() });
    await waitFor(() => {
      expect(host.textContent).toMatch(/Ask the owner/i);
    });
    expect(host.textContent).not.toContain("You haven't added any places");
  });

  it("Item 11: NurseryDetails scrolls and focuses the registration-clear confirmation card", async () => {
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;

    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/settings/nursery") {
        return ok({
          name: "Oakleaf Nursery",
          address: "",
          phone: "",
          email: "",
          website: "",
          registrationNumber: "UK-98765",
          vatNumber: "",
          vatRegistered: false,
          paymentTermsDays: 30,
          countNotForNurserySpending: false,
          hasLogo: false,
          authorisationRenewsOn: null,
        });
      }
      if (url === "/api/settings/vat-rates") {
        return ok({ standard: 20, reduced: 5, changes: [] });
      }
      return ok([]);
    }) as never);

    const host = show(NurseryDetails, { onBack: vi.fn() });
    await waitFor(() => {
      const reg = Array.from(host.querySelectorAll("input")).find((i) =>
        i.closest("label")?.textContent?.includes("Plant health registration"),
      );
      expect(reg?.value).toBe("UK-98765");
    });

    const regInput = Array.from(host.querySelectorAll("input")).find((i) =>
      i.closest("label")?.textContent?.includes("Plant health registration"),
    ) as HTMLInputElement;
    regInput.value = "";
    regInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    const form = regInput.closest("form")!;
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );

    await waitFor(() => {
      expect(host.textContent).toContain(
        "Remove the plant health registration number",
      );
    });

    const card = host.querySelector(
      '.card.caution[role="alert"]',
    ) as HTMLElement;
    expect(card).toBeTruthy();
    expect(scrollSpy).toHaveBeenCalled();
    expect(document.activeElement).toBe(card);
  });

  it("Item 13: Lose shows one clear question and no bare dash when an oversized number is typed", () => {
    const host = show(Lose, {
      container: {
        id: "c-1",
        labelCode: "T001",
        contents: [
          {
            batchId: "b-1",
            commonName: "Lavender",
            variety: "Hidcote",
            quantity: 13,
            notCounted: false,
            purpose: "ForSale",
          },
        ],
      },
      onDone: vi.fn(),
      onCancel: vi.fn(),
    });

    Array.from(host.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Type a number instead"))!
      .click();
    flushSync();

    const input = host.querySelector(
      'input[type="number"]',
    ) as HTMLInputElement;
    input.value = "200";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();

    // No bare dash and no duplicate "How many?" + "How many"
    expect(host.querySelector('[data-testid="quantity"]')).toBeNull();
    expect(host.textContent).not.toContain("–");
    const visibleText = Array.from(host.querySelectorAll("p, label"))
      .map((el) => {
        const clone = el.cloneNode(true) as HTMLElement;
        clone.querySelectorAll(".visually-hidden").forEach((n) => n.remove());
        return clone.textContent?.trim() ?? "";
      })
      .join(" ");
    const matches = visibleText.match(/how many/gi) ?? [];
    expect(matches.length).toBe(1);
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      "There are only 13 here",
    );
  });

  it("Item 14: Overview skeleton never renders a show-more button while loading", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/events/recent") {
        const now = new Date().toISOString();
        return ok([
          { id: "1", occurredAt: now, type: "Moved", labelCode: "T1" },
          { id: "2", occurredAt: now, type: "Moved", labelCode: "T2" },
          { id: "3", occurredAt: now, type: "Moved", labelCode: "T3" },
          { id: "4", occurredAt: now, type: "Moved", labelCode: "T4" },
        ]);
      }
      return ok({ owed: 0 });
    }) as never);

    // Parent production is still null (loading), while recent events already resolved with 4 items.
    const host = show(Overview, {
      production: null,
      productionFailed: false,
      onOpen: vi.fn(),
    });

    await new Promise((r) => setTimeout(r, 30));
    flushSync();

    expect(host.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(host.textContent).not.toContain("Show all of today");
  });

  it("Item 14: Bench clears kept drafts on mount, and loadState drops unused helpers", async () => {
    vi.spyOn(api, "GET").mockResolvedValue(
      ok({ benchNeedsPin: true }) as never,
    );
    writeStartBatchDraft("user-a", makeDraft("user-a"));
    expect(readStartBatchDraft("user-a")).not.toBeNull();

    show(Bench, { people: [], onSignedIn: vi.fn() });
    await waitFor(() => {
      expect(readStartBatchDraft("user-a")).toBeNull();
    });

    // Switching users clears the previous person's draft while keeping the same person's draft after a timeout.
    writeStartBatchDraft("user-a", makeDraft("user-a"));
    writeStartBatchDraft("user-b", makeDraft("user-b"));
    clearOtherStartBatchDrafts("user-a");
    expect(readStartBatchDraft("user-a")).not.toBeNull();
    expect(readStartBatchDraft("user-b")).toBeNull();

    clearOtherStartBatchDrafts("user-b");
    expect(readStartBatchDraft("user-a")).toBeNull();

    expect("isServerFailure" in loadState).toBe(false);
    expect("expectOk" in loadState).toBe(false);
  });

  it("Item 10: SupplierWizard keeps the wizard open and shows the error when logo upload fails", async () => {
    const onSaved = vi.fn();
    vi.spyOn(api, "POST").mockResolvedValue({
      data: { id: "sup-new" },
      error: undefined,
      response: new Response(JSON.stringify({ id: "sup-new" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    } as never);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("too large", { status: 413 }),
    );
    const prevCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:logo-preview");
    const prevRevokeObjectURL = URL.revokeObjectURL;
    URL.revokeObjectURL = vi.fn();

    try {
      const host = show(SupplierWizard, {
        editing: null,
        onSaved,
        onCancel: vi.fn(),
      });

      const nameInput =
        host.querySelector<HTMLInputElement>("input[required]")!;
      nameInput.value = "Meadow Seeds";
      nameInput.dispatchEvent(new Event("input", { bubbles: true }));
      flushSync();

      const fileInput =
        host.querySelector<HTMLInputElement>('input[type="file"]')!;
      const file = new File(["fake"], "logo.png", { type: "image/png" });
      Object.defineProperty(fileInput, "files", {
        configurable: true,
        value: [file],
      });
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
      flushSync();

      // Step through to step 4 and submit.
      for (let i = 0; i < 3; i++) {
        Array.from(host.querySelectorAll("button"))
          .find((b) => b.textContent?.includes("Next"))!
          .click();
        flushSync();
      }

      const form = host.querySelector("form")!;
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );

      await waitFor(() => {
        expect(host.querySelector('[role="alert"]')?.textContent).toMatch(
          /larger than 2 MB|couldn't be uploaded/i,
        );
      });

      // Wizard MUST stay open so the person sees the message!
      expect(onSaved).not.toHaveBeenCalled();
    } finally {
      URL.createObjectURL = prevCreateObjectURL;
      URL.revokeObjectURL = prevRevokeObjectURL;
    }
  });

  it("Item 12: LifecycleBenchBar does not show 0 on tiles while the first load is running", () => {
    const host = show(LifecycleBenchBar, {
      counts: {
        buyingWaitingCount: 0,
        loggedInvoiceCount: 0,
        seedStoreCount: 0,
        uncertainSeedCount: 0,
        growingTrayCount: 0,
        readyTrayCount: 0,
      },
      loading: true,
      showBuying: true,
      onOpenPurchases: vi.fn(),
      onOpenSeedStock: vi.fn(),
      onOpenGrowing: vi.fn(),
      onOpenReady: vi.fn(),
    });

    const countNodes = Array.from(
      host.querySelectorAll(".bench-stage-count"),
    ).map((el) => el.textContent?.trim());
    expect(countNodes.length).toBe(4);
    for (const value of countNodes) {
      expect(value).not.toBe("0");
    }
  });
});
