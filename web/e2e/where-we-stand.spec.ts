import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const baseDeclarations = [
  {
    key: "pestPlan",
    title: "Written plan for suspected pests and diseases",
    description:
      "Who contacts APHA (0300 1000 313) and how affected stock is isolated.",
    confirmedOn: null,
    confirmedBy: null,
    note: null,
    confirmedThisYear: false,
  },
  {
    key: "contactPerson",
    title: "Named plant health contact person",
    description: "Who deals with APHA inspectors.",
    confirmedOn: "2026-09-01",
    confirmedBy: "Sam Fielding",
    note: "Sam Fielding",
    confirmedThisYear: true,
  },
];

async function mockOwner(
  page: Page,
  whereWeStandHandler: () => { status: number; body: unknown },
  onDeclare?: (body: unknown) => void,
) {
  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;

    if (path === "/api/where-we-stand") {
      const { status, body } = whereWeStandHandler();
      await route.fulfill({ status, json: body });
      return;
    }

    if (
      path === "/api/settings/compliance-declarations" &&
      req.method() === "PUT"
    ) {
      const sent = req.postDataJSON();
      onDeclare?.(sent);
      await route.fulfill({
        json: baseDeclarations.map((d) =>
          d.key === sent.key
            ? {
                ...d,
                confirmedOn: "2026-12-25",
                confirmedBy: "Sam Fielding",
                note: sent.note ?? null,
                confirmedThisYear: true,
              }
            : d,
        ),
      });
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
      "/api/settings/features": [
        "Passports",
        "Invoices",
        "Purchases",
        "Jobs",
      ].map((feature) => ({ feature, on: true })),
      "/api/money/summary": { months: [], owed: 0, owedToUs: 0 },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

test("Where we stand shows honest clear state when legal checks pass and separates good practice", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockOwner(page, () => ({
    status: 200,
    body: {
      checkedAt: "2026-12-25T06:56:00Z",
      nurseryName: "Meadowbank Nursery",
      registrationNumber: "123456",
      passportAuthorisationStatus: "Yes",
      authorisationRenewsOn: "2027-09-01",
      needsDoingToday: [],
      comingUp: [
        {
          date: "2027-04-30",
          title: "Check your registration details with APHA",
          basis: "Law",
          detail: "Confirm your details by 30 April.",
          target: "nursery",
        },
      ],
      goodPractice: [
        {
          id: "purchase-receipts",
          kind: "PurchaseReceipts",
          sentence:
            "2 supplier purchases have no receipt PDF or photo attached.",
          basis: "GoodPractice",
          why: "Attaching supplier receipts keeps records together.",
          ruleUrl: null,
          target: "purchases",
          targetId: null,
          actionLabel: "Open Purchases",
        },
      ],
      declarations: baseDeclarations,
      pastGaps: [],
      activeHolds: [],
    },
  }));

  await page.goto("/");
  // Owner Home shows the first line of Where we stand without saying "Ready" or "Compliant".
  await expect(
    page.getByText(
      "None of the legal duties we check need doing today. We last looked at",
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open Where we stand" }).click();

  await expect(
    page.getByRole("heading", { name: "Where we stand" }),
  ).toBeVisible();
  await expect(
    page.getByText("These checks are for nurseries in England and Wales."),
  ).toBeVisible();
  await expect(page.getByTestId("wws-headline")).toContainText(
    "None of the legal duties we check need doing today. We last looked at",
  );
  await expect(page.locator("main")).not.toContainText("Ready for inspection");
  await expect(page.getByText("1 to look at")).toBeVisible();
  await expectAccessible(page, "Where we stand: all clear");
});

test("Where we stand lists legal items with Why?, declarations, past gaps, and inspector tools", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const declared: unknown[] = [];
  await mockOwner(
    page,
    () => ({
      status: 200,
      body: {
        checkedAt: "2026-12-25T09:15:00Z",
        nurseryName: "Meadowbank Nursery",
        registrationNumber: "123456",
        passportAuthorisationStatus: "Yes",
        authorisationRenewsOn: "2027-09-01",
        needsDoingToday: [
          {
            id: "consignment-1",
            kind: "ConsignmentPassport",
            sentence:
              "5 Coral bells went to Riverside Landscapes yesterday without a plant passport.",
            basis: "Law",
            why: "A UK plant passport must be attached before regulated plants leave (Article 88).",
            ruleUrl: "https://www.legislation.gov.uk/eur/2016/2031/article/88",
            target: "consignments",
            targetId: "c-1",
            actionLabel: "See what to do",
          },
          {
            id: "received-1",
            kind: "ReceivedPassport",
            sentence:
              "24 Salvia 'Hot Lips' came without a received plant passport. You asked the supplier on 18 December.",
            basis: "Law",
            why: "Bought-in plants need a received UK plant passport kept for three years.",
            ruleUrl: "https://www.legislation.gov.uk/eur/2016/2031/article/69",
            target: "resolve",
            targetId: "SeedPassportMissing",
            actionLabel: "Record passport or ask again",
          },
        ],
        comingUp: [],
        goodPractice: [],
        declarations: baseDeclarations,
        pastGaps: [
          {
            consignmentId: "c-old",
            number: 2,
            sentTo: "Hilltop Garden Centre",
            sentOn: "2026-11-10",
            actionDate: "2026-11-12",
            actionNote: "Spoke to APHA inspector.",
            recordedBy: "Sam Fielding",
          },
        ],
        activeHolds: [],
      },
    }),
    (body) => declared.push(body),
  );

  await page.goto("/");
  await expect(page.getByText("2 things need doing today")).toBeVisible();
  await page.getByRole("button", { name: "Open Where we stand" }).click();

  await expect(page.getByTestId("wws-headline")).toHaveText(
    "2 things need doing today",
  );
  await expect(
    page.getByText(
      "5 Coral bells went to Riverside Landscapes yesterday without a plant passport.",
    ),
  ).toBeVisible();

  // With an inspector standing there, nobody should have to scroll to find this.
  await expect(
    page.getByRole("button", { name: "An inspector is here" }),
  ).toBeInViewport();

  await page.getByRole("button", { name: "Why?" }).first().click();
  await expect(
    page.getByRole("link", { name: /Read the official rule/ }),
  ).toHaveAttribute("href", /^https:\/\/www\.legislation\.gov\.uk\//);

  await page.getByText("What you've told us").click();
  await page.getByRole("button", { name: "Confirm for this year" }).click();
  expect(declared).toHaveLength(1);
  await expect(page.getByText("Saved for this year.")).toBeVisible();

  await page.getByText("Past gaps").click();
  await expect(page.getByText(/Spoke to APHA inspector/)).toBeVisible();

  await page.getByRole("button", { name: "An inspector is here" }).click();
  await expect(
    page.getByRole("heading", { name: "Suspected pest and disease plan" }),
  ).toBeVisible();

  await expectAccessible(page, "Where we stand: action needed on phone");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("Where we stand never claims all is well when checks fail to load, and recovers on retry", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  let fail = true;
  await mockOwner(page, () =>
    fail
      ? { status: 500, body: { error: "down" } }
      : {
          status: 200,
          body: {
            checkedAt: "2026-12-25T10:00:00Z",
            nurseryName: "Meadowbank Nursery",
            registrationNumber: "123456",
            passportAuthorisationStatus: "Yes",
            authorisationRenewsOn: "2027-09-01",
            needsDoingToday: [],
            comingUp: [],
            goodPractice: [],
            declarations: baseDeclarations,
            pastGaps: [],
            activeHolds: [],
          },
        },
  );

  await page.goto("/");
  await expect(
    page.getByText("We couldn't check where we stand just now."),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    "None of the legal duties we check need doing today",
  );

  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Plant passports" })
    .click();
  await expect(
    page
      .locator("main")
      .getByRole("alert")
      .getByText("We couldn't check where we stand just now."),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    "None of the legal duties we check need doing today",
  );

  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByTestId("wws-headline")).toContainText(
    "None of the legal duties we check need doing today. We last looked at",
  );
});

test("Staff Home shows due benches and holds without customers or money", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "staff-1",
        name: "Alex Green",
        isOwner: false,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/settings/features": ["Passports", "Jobs"].map((feature) => ({
        feature,
        on: true,
      })),
      "/api/staff-home-health": {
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
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });

  await page.goto("/");
  await expect(
    page.getByText(/C000006.*on a plant health hold/i),
  ).toBeVisible();
  await expect(
    page.getByText("2 benches are due a plant health check"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Check plant health" }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText("You’re up to date");
  await expectAccessible(page, "Staff Home plant health summary");
});

test("Selling from a tray to a business routes to Plant passports and explains parts A to E", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const trayId = "00000000-0000-0000-0000-000000000151";
  const batchId = "00000000-0000-0000-0000-000000000152";
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "staff-1",
        name: "Alex Green",
        isOwner: false,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/settings/features": ["Passports", "TraySales"].map((feature) => ({
        feature,
        on: true,
      })),
      "/api/containers/by-label/C000151": {
        id: trayId,
        labelCode: "C000151",
        kind: "Tray",
        locationId: null,
        locationName: "Greenhouse 1",
        potSizeId: null,
        potSizeName: null,
        stage: "Ready",
        stageSince: "2026-12-01T10:00:00Z",
        startedAt: "2026-11-01T10:00:00Z",
        contents: [
          {
            batchId,
            traceabilityCode: "B000151",
            plantId: "00000000-0000-0000-0000-000000000501",
            commonName: "Lavender",
            variety: "Hidcote",
            quantity: 20,
            source: "SeedLot",
            notCounted: false,
            rough: false,
            sown: null,
            costMissing: false,
          },
        ],
      },
      [`/api/containers/${trayId}/plant-health`]: {
        onHold: false,
        releaseHoldId: null,
      },
      [`/api/batches/${batchId}/passport-draft`]: {
        partA: "Lavandula angustifolia",
        partB: "123456",
        partC: "B000151",
        partD: "GB",
        available: 20,
        originRule: "Grown here from seed.",
        propagatingMaterial: false,
        problems: [],
        needsActiveGrowthConfirmation: false,
        authorisationNeedsConfirmation: false,
        authorisationWarning: null,
        missingReceivedPassportWarning: null,
        missingReceivedPassportNeedsConfirmation: false,
        pestFreeAreaWarning: null,
      },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });

  await page.goto("/");
  await page.getByLabel("Scan a label").fill("C000151");
  await page.getByRole("button", { name: "Open this label" }).click();
  await page.getByRole("button", { name: "Sold", exact: true }).click();
  await page
    .getByLabel("A business, or an order taken online, by phone or by post")
    .check();
  await expect(
    page.getByText("need a UK plant passport before they go"),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Continue to plant passport" })
    .click();
  await expect(
    page.getByText(
      "A is the botanical name, B is our registration number, C is our batch code and D is the country the plants were grown in. E is left empty.",
    ),
  ).toBeVisible();
});
