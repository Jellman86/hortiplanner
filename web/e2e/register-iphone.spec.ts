import type { Locator, Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const batchId = "0193a6f0-0000-7000-8000-0000000000b1";

const register = (from: string, to: string, empty = false) => ({
  operator: {
    nurseryName: "Croft View Nursery",
    registrationNumber: "123456",
    authorisationRenewsOn: "2027-04-01",
  },
  from,
  to,
  issued: empty
    ? []
    : [
        {
          id: "0193a6f0-0000-7000-8000-0000000000c1",
          issuedOn: "2026-11-20",
          issuedTo: "Hilltop Garden Centre",
          quantity: 12,
          partA: "Lavandula angustifolia",
          partB: "123456",
          partC: "B000012",
          partD: "GB",
          originRule: "Grown here from seed.",
          activeGrowthConfirmed: null,
          batchId,
          batchCode: "B000012",
          plantName: "Lavender 'Hidcote'",
          trayCode: "C000040",
          consignmentNumber: 3,
          packageNumber: 1,
          examinedAt: "2026-11-20T09:15:00Z",
          examinedBy: "Steve",
          findings: "No pests or diseases seen",
          issuedBy: "Steve",
          boughtFrom: "Premier Seeds Direct Ltd",
          supplierPassportCodes: "LOT-77",
        },
      ],
  received: empty
    ? []
    : [
        {
          id: "0193a6f0-0000-7000-8000-0000000000d1",
          receivedOn: "2026-10-02",
          supplier: "Premier Seeds Direct Ltd",
          supplierRegistration: "98765",
          batchId,
          batchCode: "B000012",
          plantName: "Lavender 'Hidcote'",
          partA: "Lavandula angustifolia",
          partB: "98765",
          partC: "LOT-77",
          partD: "NL",
          partE: null,
          status: "UsedUp",
          recordedBy: "Nicola",
        },
      ],
  examinations: empty
    ? []
    : [
        {
          id: "0193a6f0-0000-7000-8000-0000000000e1",
          examinedAt: "2026-11-20T09:15:00Z",
          trayCode: "C000040",
          batchCodes: ["B000012"],
          examinedBy: "Steve",
          findings: "No pests or diseases seen",
          forPassport: true,
        },
      ],
});

/** Receipts to tidy up, and perhaps a tray on hold. The rest of the checklist passes. */
const readiness = (held: boolean) => ({
  overallStatus: held ? "ActionNeeded" : "NeedsAttention",
  readyCount: held ? 1 : 2,
  attentionCount: 1,
  actionNeededCount: held ? 1 : 0,
  generatedAt: "2026-12-06T10:15:00Z",
  nurseryName: "Croft View Nursery",
  registrationNumber: "123456",
  authorisationRenewsOn: "2027-04-01",
  checks: [
    {
      key: "operator-registration",
      title: "Operator registration",
      status: "Pass",
      priority: "Required",
      summary: "Registered as operator 123456.",
      count: 0,
      where: "nursery",
      items: [],
    },
    {
      key: "health-examinations",
      title: "Crop health checks",
      status: held ? "Fail" : "Pass",
      priority: "Required",
      summary: held
        ? "1 tray is on a plant health hold."
        : "The latest examination was on 20 Nov 2026.",
      count: held ? 1 : 0,
      where: "register",
      items: held
        ? [
            {
              label: "Lavender 'Hidcote'",
              detail: "C000040 has suspected aphids.",
              code: "C000040",
            },
          ]
        : [],
    },
    {
      key: "purchase-receipts",
      title: "Supplier purchase receipts",
      status: "Warn",
      priority: "Recommended",
      summary: "2 purchases have no invoice attached.",
      count: 2,
      where: "purchases",
      items: [],
    },
  ],
});

/** Stands in for the server: the owner signed in, passports on, and the register asked for. */
async function standIn(page: Page, asked: string[]) {
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    if (path.endsWith("/trace")) {
      asked.push(path);
      await route.fulfill({ status: 404, body: "" });
      return;
    }

    if (path === "/api/passport-register") {
      const from = url.searchParams.get("from") ?? "";
      const to = url.searchParams.get("to") ?? "";
      asked.push(`${from}..${to}`);
      await route.fulfill({ json: register(from, to, from === "2020-01-01") });
      return;
    }

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/settings/features": ["Passports", "Invoices", "Purchases"].map(
        (feature) => ({ feature, on: true }),
      ),
      "/api/money/summary": { months: [], owed: 0, owedToUs: 0 },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("the owner shows an inspector the plant health register on a phone", async ({
  page,
}) => {
  const asked: string[] = [];
  await standIn(page, asked);
  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Plant health register").click();

  await expect(
    page.getByRole("heading", { name: "Plant health register" }),
  ).toBeVisible();
  await expect(page.getByText("Authorised to issue passports")).toBeVisible();
  await expect(button(page, "Update in Nursery details")).toBeVisible();
  await expect(
    page.getByText(
      "Croft View Nursery is registered as a plant health professional operator with the number 123456.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Its authorisation to issue plant passports renews on 1 April 2027.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText("2026-11-20", { exact: false }).first(),
  ).toHaveCount(0);
  await expect(page.getByText("12 to Hilltop Garden Centre")).toBeVisible();
  await expect(
    page.getByText(/: from Premier Seeds Direct Ltd$/),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Examinations" }),
  ).toBeVisible();

  // Each section downloads as a spreadsheet for the dates shown.
  const [from, to] = asked[0].split("..");
  await expect(
    page.getByRole("link", { name: "Download as a spreadsheet (CSV)" }).first(),
  ).toHaveAttribute(
    "href",
    `/api/passport-register/issued.csv?from=${from}&to=${to}`,
  );
  await expectAccessible(page, "Plant health register");

  // Other dates, with nothing in them, say so in sentences and offer a link to Consignments.
  await expect(page.getByLabel("From")).toBeHidden();
  await button(page, "Choose other dates").click();
  await page.getByLabel("From").fill("2020-01-01");
  await button(page, "Show these dates").click();
  await expect(
    page.getByText("No passports were issued in these dates."),
  ).toBeVisible();
  await expect(button(page, "Open consignments")).toBeVisible();
  await expect(
    page.getByText("No examinations were recorded in these dates."),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Download as a spreadsheet (CSV)" }),
  ).toHaveCount(0);
});

// An inspector standing in the tunnel asks to see the passports: what's needed for that comes before the paperwork.
for (const held of [false, true]) {
  test(`the first phone screen gets on with the register, with ${held ? "a tray on hold" : "nothing on hold"}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await standIn(page, []);
    await page.route("**/api/inspection-readiness", (route) =>
      route.fulfill({ json: readiness(held) }),
    );
    await page.goto("/");
    await button(page, "More").click();
    await button(page, "Plant health register").click();
    const counts = page.locator(".register-kpi");
    await expect(counts).toHaveCount(3);
    await expect(button(page, "Show the checklist")).toBeVisible();

    // A held tray is named without opening anything. Receipts to tidy up can wait until someone asks.
    await expect(
      page.getByText("1 tray is on a plant health hold."),
    ).toHaveCount(held ? 1 : 0);
    const tidying = page.getByText("2 purchases have no invoice attached.");
    await expect(tidying).toHaveCount(0);

    await page.screenshot({
      path: `build/peek/register-phone${held ? "-held" : ""}.png`,
    });
    const nav = (await page.locator(".bottom-nav").boundingBox())!;
    const expectOnScreen = async (locator: Locator) => {
      const box = (await locator.boundingBox())!;
      expect(box.y + box.height).toBeLessThan(nav.y);
    };
    await expectOnScreen(button(page, "Print the register"));
    await expectOnScreen(button(page, "Trace a batch"));
    // The two share a line, each with its words on one line.
    const print = (await button(page, "Print the register").boundingBox())!;
    const trace = (await button(page, "Trace a batch").boundingBox())!;
    expect(print.y).toBe(trace.y);
    expect(print.height).toBeLessThan(60);
    if (!held) await expectOnScreen(counts.last());

    // The whole checklist is one press away, and folds up again.
    await button(page, "Show the checklist").click();
    await expect(tidying).toBeVisible();
    await expectAccessible(page, "Register with the checklist open");
    await button(page, "Hide the checklist").click();
    await expect(tidying).toHaveCount(0);

    if (held) {
      // On the narrowest phones the words go above the button rather than into a sliver beside it.
      await page.setViewportSize({ width: 320, height: 844 });
      const words = page.getByText("1 tray is on a plant health hold.");
      expect((await words.boundingBox())!.width).toBeGreaterThan(100);
      await page.setViewportSize({ width: 390, height: 844 });
      await button(page, "See which trays").click();
      await expect(
        page.getByText("C000040 has suspected aphids."),
      ).toBeVisible();
    }

    await button(page, "Trace a batch").click();
    await expect(
      page.getByRole("heading", { name: "Trace a batch" }),
    ).toBeVisible();
  });
}

test("on a desk the register is three tables, and a batch opens its trace", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const asked: string[] = [];
  await standIn(page, asked);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Plant passports" })
    .click();

  await expect(
    page.getByRole("table", { name: "Passports issued" }),
  ).toBeVisible();
  await expect(
    page.getByRole("table", { name: "Passports received" }),
  ).toBeVisible();
  await expect(page.getByRole("table", { name: "Examinations" })).toBeVisible();
  await expectAccessible(page, "Plant health register on a desk");

  await page
    .getByRole("table", { name: "Passports issued" })
    .getByRole("button", { name: "B000012" })
    .click();
  await expect.poll(() => asked).toContain(`/api/batches/${batchId}/trace`);
});
