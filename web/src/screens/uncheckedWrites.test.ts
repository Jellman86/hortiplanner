// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import Bench from "./Bench.svelte";
import Customers from "./manage/Customers.svelte";
import Jobs from "./manage/Jobs.svelte";
import Money from "./manage/Money.svelte";
import MotherPlants from "./manage/MotherPlants.svelte";
import Purchases from "./manage/Purchases.svelte";
import MapSettings from "./settings/MapSettings.svelte";
import Sensors from "./settings/Sensors.svelte";
import SignInLevel from "./settings/SignInLevel.svelte";
import Staff from "./settings/Staff.svelte";
import Stations from "./settings/Stations.svelte";
import SignIn from "./SignIn.svelte";
import Passports from "./work/Passports.svelte";

const ok = <T>(data: T) => ({
  data,
  error: undefined,
  response: new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  }),
});

const fail500 = () => ({
  data: undefined,
  error: { title: "Server error" },
  response: new Response("error", { status: 500 }),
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

afterEach(() => {
  while (mounted.length) unmount(mounted.pop()!);
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("Writes must report failures and never claim success", () => {
  it("Customers Forget shows an alert on 500 instead of silently leaving details behind", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.spyOn(api, "GET").mockResolvedValue(
      ok([
        {
          id: "cust-1",
          name: "Meadow Farm Shop",
          address: "12 High Street",
          email: "orders@meadow.example",
          phone: "01234 567890",
          vatNumber: null,
        },
      ]) as never,
    );
    vi.spyOn(api, "POST").mockResolvedValue(fail500() as never);

    const host = show(Customers, { onBack: vi.fn() });
    await waitFor(() => expect(host.textContent).toContain("Meadow Farm Shop"));

    Array.from(host.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Change"))!
      .click();
    await waitFor(() =>
      expect(
        Array.from(host.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Forget contact details"),
        ),
      ).toBe(true),
    );

    const btn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Forget contact details"),
    )!;
    btn.click();

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be forgotten|try again/i);
    });
  });

  it("MapSettings usePicture and removePicture show an alert and do not claim success on 500", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.spyOn(api, "GET").mockResolvedValue(
      ok({
        imageryKey: null,
        onPicture: false,
        pictureChangedAt: "2026-12-01T10:00:00Z",
      }) as never,
    );
    vi.spyOn(api, "PUT").mockResolvedValue(fail500() as never);
    vi.spyOn(api, "DELETE").mockResolvedValue(fail500() as never);

    const host = show(MapSettings, { onBack: vi.fn() });
    await waitFor(() =>
      expect(host.textContent).toContain("Remove the picture"),
    );

    const useBtn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("This picture"),
    )!;
    useBtn.click();

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't|try again/i);
    });
    expect(host.textContent).not.toContain("Places are drawn on your picture.");

    const removeBtn = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Remove the picture"),
    )!;
    removeBtn.click();

    await waitFor(() => {
      const alert = host.querySelector('[role="alert"]');
      expect(alert?.textContent).toMatch(/couldn't be removed|try again/i);
    });
    expect(host.textContent).not.toContain("The picture has been removed");
  });

  it("Money void, MotherPlants archive, Jobs stop, Sensors stop/newKey, Stations revoke, SignInLevel and Passports show alerts on 500", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);

    // 1. Money void
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/money/takings") {
        return ok([
          { id: "t-1", takenOn: "2026-12-20", amount: 55, notes: "Gate" },
        ]);
      }
      if (url === "/api/money/summary") {
        return ok({
          vatRegistered: false,
          owed: 0,
          unpaidInvoices: 0,
          unpaidBills: 0,
          owedToSuppliers: 0,
          months: [],
          spendingMix: [],
        });
      }
      return ok([]);
    }) as never);
    vi.spyOn(api, "POST").mockResolvedValue(fail500() as never);

    const moneyHost = show(Money, { onBack: vi.fn() });
    await waitFor(() => expect(moneyHost.textContent).toContain("Gate"));
    const voidBtn = Array.from(moneyHost.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Void"),
    )!;
    voidBtn.click();
    await waitFor(() => {
      expect(moneyHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't|try again/i,
      );
    });
    unmount(mounted.pop()!);

    // 2. Jobs stop
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/jobs") {
        return ok([
          {
            id: "j-1",
            title: "Water glasshouse",
            everyDays: 2,
            nextDue: "2026-12-26",
            locationId: null,
            locationName: null,
            notes: null,
          },
        ]);
      }
      return ok([]);
    }) as never);
    const jobsHost = show(Jobs, { onBack: vi.fn() });
    await waitFor(() =>
      expect(jobsHost.textContent).toContain("Water glasshouse"),
    );
    Array.from(jobsHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Change"))!
      .click();
    await waitFor(() =>
      expect(
        Array.from(jobsHost.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Stop the job"),
        ),
      ).toBe(true),
    );
    Array.from(jobsHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Stop the job"))!
      .click();
    await waitFor(() => {
      expect(jobsHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't|try again/i,
      );
    });
    unmount(mounted.pop()!);

    // 3. MotherPlants archive
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/mother-plants") {
        return ok([
          {
            id: "m-1",
            name: "Mother Rose",
            plantId: "p-1",
            commonName: "Rose",
            variety: null,
            locationId: null,
            locationName: null,
            notes: null,
            cuttingCount: 0,
          },
        ]);
      }
      return ok([]);
    }) as never);
    const motherHost = show(MotherPlants, {
      onBack: vi.fn(),
      onTrace: vi.fn(),
    });
    await waitFor(() =>
      expect(motherHost.textContent).toContain("Mother Rose"),
    );
    Array.from(motherHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Change"))!
      .click();
    await waitFor(() =>
      expect(
        Array.from(motherHost.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("Stop using"),
        ),
      ).toBe(true),
    );
    Array.from(motherHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Stop using"))!
      .click();
    await waitFor(() => {
      expect(motherHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't|try again/i,
      );
    });
    unmount(mounted.pop()!);

    // 4. Sensors stop and newKey
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/sensors") {
        return ok([
          {
            id: "s-1",
            name: "Tunnel sensor",
            locationId: "loc-1",
            locationName: "Tunnel 1",
            lastSeenAt: null,
          },
        ]);
      }
      return ok([]);
    }) as never);
    const sensorHost = show(Sensors, { onBack: vi.fn() });
    await waitFor(() =>
      expect(sensorHost.textContent).toContain("Tunnel sensor"),
    );
    Array.from(sensorHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Give it a new key"))!
      .click();
    await waitFor(() => {
      expect(sensorHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /new key|couldn't|try again/i,
      );
    });
    Array.from(sensorHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Stop using"))!
      .click();
    await waitFor(() => {
      expect(sensorHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't|try again/i,
      );
    });
    unmount(mounted.pop()!);

    // 5. Stations revoke
    vi.spyOn(api, "GET").mockResolvedValue(
      ok([{ id: "st-1", name: "Potting bench", revoked: false }]) as never,
    );
    const stationsHost = show(Stations, {
      onBack: vi.fn(),
      onBecameStation: vi.fn(),
    });
    await waitFor(() =>
      expect(stationsHost.textContent).toContain("Potting bench"),
    );
    Array.from(stationsHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Remove"))!
      .click();
    await waitFor(() => {
      expect(stationsHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't|try again/i,
      );
    });
    unmount(mounted.pop()!);

    // 6. SignInLevel PUT failure reverts selection and shows alert
    vi.spyOn(api, "GET").mockResolvedValue(ok({ level: "Personal" }) as never);
    vi.spyOn(api, "PUT").mockResolvedValue(fail500() as never);
    const levelHost = show(SignInLevel, {});
    await waitFor(() => {
      const radios = levelHost.querySelectorAll('input[type="radio"]');
      expect(radios.length).toBeGreaterThan(1);
      expect((radios[0] as HTMLInputElement).disabled).toBe(false);
    });
    const radios = Array.from(
      levelHost.querySelectorAll('input[type="radio"]'),
    ) as HTMLInputElement[];
    const initialChecked = radios.find((r) => r.checked)!;
    const openRadio = radios.find((r) => !r.checked)!;
    openRadio.checked = true;
    openRadio.dispatchEvent(new Event("change", { bubbles: true }));
    await waitFor(() => {
      expect(levelHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't|try again/i,
      );
      expect(openRadio.checked).toBe(false);
      expect(initialChecked.checked).toBe(true);
    });
    unmount(mounted.pop()!);

    // 7. Passports setStatus failure
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/received-passports") {
        return ok([
          {
            id: "rp-1",
            supplierName: "Seed Co",
            receivedOn: "2026-12-01",
            partA: "Lavandula",
            partB: "GB-123",
            partC: "L1",
            partD: "GB",
            partE: null,
            status: "Held",
          },
        ]);
      }
      return ok([]);
    }) as never);
    const passHost = show(Passports, {
      container: {
        id: "c-1",
        labelCode: "T001",
        contents: [
          {
            batchId: "b-1",
            commonName: "Lavender",
            variety: null,
            quantity: 10,
          },
        ],
      },
      onCancel: vi.fn(),
    });
    await waitFor(() => expect(passHost.textContent).toContain("Used up"));
    Array.from(passHost.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Used up")!
      .click();
    await waitFor(() => {
      expect(passHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't|try again/i,
      );
    });
    unmount(mounted.pop()!);

    // 8. Bench leave failure shows an alert instead of reloading blindly
    const benchHost = show(Bench, { people: [], onSignedIn: vi.fn() });
    await waitFor(() =>
      expect(benchHost.textContent).toContain("Stop being a shared device"),
    );
    Array.from(benchHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Stop being a shared device"))!
      .click();
    await waitFor(() => {
      expect(benchHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't be left|try again/i,
      );
    });
    unmount(mounted.pop()!);

    // 9. Purchases setPaid failure shows an alert
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/purchases") {
        return ok([
          {
            id: "pur-1",
            supplierId: "sup-1",
            supplierName: "Seed Co",
            purchasedOn: "2026-12-01",
            reference: "INV-1",
            paidOn: null,
            voided: false,
            creditNote: false,
            total: 24,
            totalGross: 24,
            totalNet: 20,
            totalVat: 4,
            lines: [],
            receiptIds: [],
            receipts: [],
          },
        ]);
      }
      if (url === "/api/settings/vat-rates")
        return ok({ standard: 20, reduced: 5 });
      return ok([]);
    }) as never);
    const purHost = show(Purchases, { onBack: vi.fn(), onSuppliers: vi.fn() });
    await waitFor(() => expect(purHost.textContent).toContain("Seed Co"));
    Array.from(purHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Seed Co"))!
      .click();
    await waitFor(() => expect(purHost.textContent).toContain("Mark paid"));
    Array.from(purHost.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Mark paid"))!
      .click();
    await waitFor(() => {
      expect(purHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't be saved|try again/i,
      );
    });
  });

  it("Staff QR code and SignIn passkey-options report 500 failures clearly instead of failing silently", async () => {
    vi.spyOn(api, "GET").mockImplementation((async (url: string) => {
      if (url === "/api/staff") {
        return ok([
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
        ]);
      }
      if (url === "/api/account/me") {
        return ok({ id: "owner-1", name: "Sam", isOwner: true, isTeam: false });
      }
      if (url === "/api/staff/sign-in-settings") {
        return ok({ level: "Personal" });
      }
      return ok([]);
    }) as never);
    vi.spyOn(api, "POST").mockImplementation((async (url: string) => {
      if (url === "/api/staff/{id}/invite") {
        return ok({ token: "tok-123" });
      }
      if (url === "/api/staff/qr") {
        return fail500();
      }
      if (url === "/api/account/passkey-options") {
        return fail500();
      }
      return fail500();
    }) as never);

    const staffHost = show(Staff, { onBack: vi.fn(), onSigningIn: vi.fn() });
    await waitFor(() =>
      expect(staffHost.textContent).toContain("Invite by phone"),
    );
    Array.from(staffHost.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Invite by phone")!
      .click();
    await waitFor(() => {
      expect(staffHost.textContent).toContain("tok-123");
      expect(staffHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /QR code couldn't be drawn/i,
      );
    });
    unmount(mounted.pop()!);

    // SignIn passkey-options 500 shows a clear error
    const signInHost = show(SignIn, {
      people: [
        {
          id: "u-1",
          name: "Sam",
          nameOnly: false,
          hasPassword: true,
          pictureAt: null,
        },
      ],
      externalSignInName: null,
      onSignedIn: vi.fn(),
    });
    await waitFor(() =>
      expect(signInHost.textContent).toMatch(/Sign in with passkey/i),
    );
    Array.from(signInHost.querySelectorAll("button"))
      .find((b) => /passkey/i.test(b.textContent ?? ""))!
      .click();
    await waitFor(() => {
      expect(signInHost.querySelector('[role="alert"]')?.textContent).toMatch(
        /couldn't start/i,
      );
    });
  });
});
