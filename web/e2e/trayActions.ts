import type { Page } from "@playwright/test";

// One tray, with everything the app asks for on the way to it answered here, so recording work from it can be tried
// without a nursery behind it. The plants are invented.
const trayId = "0193a6f0-0000-7000-8000-0000000000c1";

export interface SentTransfer {
  eventId: string;
  type: string;
  quantity: number;
  containerKind: string;
  trays?: number;
  cellsPerTray?: number;
  leftInTray: number | null;
  keepUncounted: boolean;
  otherSizes?: {
    eventId: string;
    quantity: number;
    trays: number;
    cellsPerTray?: number;
  }[];
}

/** The same tray, counted or sown without counting. */
export const trayOf = (plants: number | "uncounted") => ({
  id: trayId,
  labelCode: "C000001",
  kind: "Tray",
  contents: [
    {
      batchId: "0193a6f0-0000-7000-8000-0000000000b1",
      traceabilityCode: "B000001",
      plantId: "0193a6f0-0000-7000-8000-0000000000a1",
      commonName: "Cosmos",
      variety: "Purity",
      quantity: plants === "uncounted" ? 0 : plants,
      source: "SeedLot",
      notCounted: plants === "uncounted",
      sown:
        plants === "uncounted"
          ? {
              sownAs: "About",
              sownAmount: 60,
              packetShare: null,
              packetSays: null,
            }
          : null,
      rough: false,
    },
  ],
  locationId: null,
  locationName: "Greenhouse 1",
  potSizeId: null,
  potSizeName: null,
  stage: "Germinated",
  stageSince: "2026-11-20T09:00:00Z",
  startedAt: "2026-11-10T09:00:00Z",
});

/** Answers the app's requests for the tray and keeps what is sent to record. */
export async function standInTray(
  page: Page,
  plants: number | "uncounted",
  answer: { delay?: number; potSizes?: () => boolean } = {},
): Promise<SentTransfer[]> {
  const sent: SentTransfer[] = [];
  await page.route("**/api/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === `/api/containers/${trayId}/transfer`) {
      const body = route.request().postDataJSON() as SentTransfer;
      sent.push(body);
      if (answer.delay)
        await new Promise((resolve) => setTimeout(resolve, answer.delay));
      await route.fulfill({
        status: 201,
        json: {
          eventId: body.eventId,
          containerId: "0193a6f0-0000-7000-8000-0000000000c2",
          labelCode: "C000002",
          otherSizes: body.otherSizes?.map((size, index) => ({
            eventId: size.eventId,
            containerId: `0193a6f0-0000-7000-8000-0000000001c${index}`,
            labelCode: `C00000${index + 3}`,
          })),
        },
      });
      return;
    }
    if (pathname === "/api/pot-sizes" && answer.potSizes?.() === false) {
      await route.abort();
      return;
    }
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/containers/by-label/C000001": trayOf(plants),
      "/api/pot-sizes": [
        { id: "0193a6f0-0000-7000-8000-0000000000d1", name: "9cm" },
      ],
    };
    await route.fulfill({
      json: Object.hasOwn(data, pathname) ? data[pathname] : [],
    });
  });
  return sent;
}

export type Transfer = "Prick out" | "Pot on";

/** Scans the tray and opens the action, going into trays. */
export async function openTransfer(page: Page, action: Transfer) {
  await page.goto("/");
  await page.getByLabel("Scan a label").fill("C000001");
  await page.getByLabel("Scan a label").press("Enter");
  await page.getByRole("heading", { name: "C000001" }).waitFor();
  const start = page.getByRole("button", { name: action, exact: true });
  if (!(await start.isVisible()))
    await page.getByRole("button", { name: /^More actions/ }).click();
  await start.click();
  await page.getByRole("heading", { name: action, exact: true }).waitFor();
  if (action === "Pot on")
    await page.getByLabel("Going into").selectOption("Tray");
}

export const moduleTrays = (page: Page) =>
  page.getByRole("button", { name: "Module trays", exact: true });

export const cellsOf = (page: Page, cells: number) =>
  page
    .getByRole("group", { name: "Cells in each tray" })
    .getByRole("button", { name: String(cells), exact: true });

export const sidewaysScroll = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
