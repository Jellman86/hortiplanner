import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const batchId = "0193a6f0-0000-7000-8000-0000000000b1";

const initialReport = {
  overallStatus: "ActionNeeded",
  readyCount: 5,
  attentionCount: 1,
  actionNeededCount: 2,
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
      summary:
        "Registered as operator 123456, and authorisation renews on 1 Apr 2027.",
      count: 0,
      where: "nursery",
      items: [],
    },
    {
      key: "health-examinations",
      title: "Crop health checks",
      status: "Pass",
      priority: "Required",
      summary:
        "No active plant health holds, and the latest examination was on 20 Nov 2026.",
      count: 0,
      where: "register",
      items: [],
    },
    {
      key: "xylella-checks",
      title: "Xylella host checks",
      status: "Pass",
      priority: "Required",
      summary: "All active plants have been checked for Xylella fastidiosa.",
      count: 0,
      where: "plants",
      items: [],
    },
    {
      key: "botanical-names",
      title: "Botanical names on growing batches",
      status: "Fail",
      priority: "Required",
      summary:
        "1 active batch needs a full botanical name (genus and species) for Part A of a UK Plant Passport.",
      count: 1,
      where: "plants",
      items: [
        {
          label: "Lavender 'Hidcote'",
          detail:
            'Botanical name "Lavandula" only gives one word. Add species or "sp." under Plants.',
          code: "B000012",
        },
      ],
    },
    {
      key: "received-passports",
      title: "Received seed plant passports",
      status: "Pass",
      priority: "Required",
      summary:
        "All regulated seed lots in store have a valid received plant passport on file.",
      count: 0,
      where: "seed-stock",
      items: [],
    },
    {
      key: "batch-provenance",
      title: "Batch supplier and invoice links",
      status: "Fail",
      priority: "Required",
      summary:
        "1 active growing batch has missing supplier, seed lot or invoice details.",
      count: 1,
      where: "lifecycles",
      items: [
        {
          label: "Lavender 'Hidcote'",
          detail:
            "Missing supplier invoice link (supplier: Premier Seeds Direct Ltd; lot: LOT-77). Link it in Production.",
          code: "B000012",
        },
      ],
    },
    {
      key: "purchase-receipts",
      title: "Supplier purchase receipts",
      status: "Warn",
      priority: "Recommended",
      summary: "1 supplier purchase has no receipt PDF or photo attached.",
      count: 1,
      where: "purchases",
      items: [
        {
          label: "Premier Seeds Direct Ltd",
          detail:
            "Purchased on 1 Oct 2026 (invoice INV-101), with no receipt PDF or photo attached.",
          code: "INV-101",
        },
      ],
    },
    {
      key: "seed-balances",
      title: "Seed store balance checks",
      status: "Pass",
      priority: "Recommended",
      summary: "All active seed lots in store have clear remaining balances.",
      count: 0,
      where: "seed-stock",
      items: [],
    },
  ],
};

const registerPayload = (from: string, to: string) => ({
  operator: {
    nurseryName: "Croft View Nursery",
    registrationNumber: "123456",
    authorisationRenewsOn: "2027-04-01",
  },
  from,
  to,
  issued: [],
  received: [],
  examinations: [],
});

async function setupMockApi(page: Page) {
  let emailSettings = {
    smtpHost: "smtp.example.test",
    smtpPort: 587,
    smtpSecurity: "StartTls",
    smtpUsername: "mailer@example.test",
    hasPassword: true,
    fromAddress: "nursery@example.test",
    fromName: "Croft View Nursery",
    configured: true,
    usingEnvironmentFallback: false,
    disabledByEnvironment: false,
    digestEnabled: false,
    digestFrequency: "Weekly",
    digestRecipients: "owner@example.test",
    lastDigestSentAt: null as string | null,
    recentDeliveries: [] as Array<{
      id: string;
      kind: string;
      recipients: string;
      subject: string;
      status: string;
      errorSummary: string | null;
      sentAt: string;
    }>,
    knownRecipients: [
      {
        userId: "0193a6f0-0000-7000-8000-0000000000a1",
        name: "Steve",
        email: "steve@example.com",
      },
    ],
  };

  const sentChecklists: unknown[] = [];
  const savedSettings: unknown[] = [];
  const sentTests: unknown[] = [];
  const sentDigests: unknown[] = [];

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const method = request.method();

    if (path === "/api/passport-register") {
      const from = url.searchParams.get("from") ?? "";
      const to = url.searchParams.get("to") ?? "";
      await route.fulfill({ json: registerPayload(from, to) });
      return;
    }

    if (path === "/api/where-we-stand" && method === "GET") {
      await route.fulfill({
        json: {
          checkedAt: "2026-12-06T10:15:00Z",
          nurseryName: "Croft View Nursery",
          registrationNumber: "123456",
          passportAuthorisationStatus: "Yes",
          authorisationRenewsOn: "2027-04-01",
          needsDoingToday: [
            {
              id: "botanical-names",
              kind: "BotanicalNames",
              sentence:
                "1 growing plant needs a full botanical name for UK plant passports (Lavender 'Hidcote').",
              basis: "Law",
              why: "Part A of a UK plant passport must show the plant's botanical name.",
              ruleUrl:
                "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain",
              target: "resolve",
              targetId: "PlantBotanicalMissing",
              actionLabel: "Add botanical names",
            },
            {
              id: "legal-provenance",
              kind: "Provenance",
              sentence:
                "Lavender 'Hidcote' (B000012) is missing its supplier needed for plant health traceability.",
              basis: "Law",
              why: "Plant health rules require supplier records for three years.",
              ruleUrl:
                "https://www.legislation.gov.uk/eur/2016/2031/article/69",
              target: "resolve",
              targetId: "BatchProvenanceGap",
              actionLabel: "Add missing details",
            },
          ],
          comingUp: [],
          goodPractice: [
            {
              id: "purchase-receipts",
              kind: "PurchaseReceipts",
              sentence:
                "1 supplier purchase has no receipt PDF or photo attached.",
              basis: "GoodPractice",
              why: "Attaching supplier receipts keeps your cost and tax records together.",
              ruleUrl: null,
              target: "purchases",
              targetId: null,
              actionLabel: "Open Purchases",
            },
          ],
          declarations: [],
          pastGaps: [],
          activeHolds: [],
        },
      });
      return;
    }

    if (path === "/api/inspection-readiness" && method === "GET") {
      await route.fulfill({ json: initialReport });
      return;
    }

    if (path === "/api/inspection-readiness/email" && method === "POST") {
      const body = request.postDataJSON() as {
        recipients: string[];
        recipientName?: string | null;
      };
      sentChecklists.push(body);
      const sentAt = "2026-12-06T10:20:00Z";
      const subject =
        "Croft View Nursery: APHA inspection checklist (3 items to check)";
      emailSettings = {
        ...emailSettings,
        recentDeliveries: [
          {
            id: "0193a6f0-0000-7000-8000-000000000101",
            kind: "InspectionReadiness",
            recipients: body.recipients.join(", "),
            subject,
            status: "Sent",
            errorSummary: null,
            sentAt,
          },
          ...emailSettings.recentDeliveries,
        ],
      };
      await route.fulfill({
        json: {
          deliveryId: "0193a6f0-0000-7000-8000-000000000101",
          sentAt,
          recipients: body.recipients,
          subject,
          actionCount: 3,
        },
      });
      return;
    }

    if (path === "/api/settings/email" && method === "GET") {
      await route.fulfill({ json: emailSettings });
      return;
    }

    if (path === "/api/settings/email" && method === "PUT") {
      const body = request.postDataJSON() as {
        smtpHost: string | null;
        smtpPort: number | null;
        smtpSecurity: string;
        smtpUsername: string | null;
        smtpPassword: string | null;
        clearPassword: boolean;
        fromAddress: string | null;
        fromName: string | null;
        digestEnabled: boolean;
        digestFrequency: string;
        digestRecipients: string | null;
      };
      savedSettings.push(body);
      emailSettings = {
        ...emailSettings,
        smtpHost: body.smtpHost,
        smtpPort: body.smtpPort ?? 587,
        smtpSecurity: body.smtpSecurity,
        smtpUsername: body.smtpUsername,
        hasPassword: body.clearPassword
          ? false
          : !!body.smtpPassword || emailSettings.hasPassword,
        fromAddress: body.fromAddress,
        fromName: body.fromName,
        configured: !!body.smtpHost && !!body.fromAddress,
        digestEnabled: body.digestEnabled,
        digestFrequency: body.digestFrequency,
        digestRecipients: body.digestRecipients,
      };
      await route.fulfill({ status: 204, body: "" });
      return;
    }

    if (path === "/api/settings/email/test" && method === "POST") {
      const body = request.postDataJSON() as { to: string };
      sentTests.push(body);
      const sentAt = "2026-12-06T10:25:00Z";
      const subject = "Croft View Nursery: test email from Hortiplanner";
      emailSettings = {
        ...emailSettings,
        recentDeliveries: [
          {
            id: "0193a6f0-0000-7000-8000-000000000102",
            kind: "Test",
            recipients: body.to,
            subject,
            status: "Sent",
            errorSummary: null,
            sentAt,
          },
          ...emailSettings.recentDeliveries,
        ],
      };
      await route.fulfill({
        json: {
          deliveryId: "0193a6f0-0000-7000-8000-000000000102",
          sentAt,
          recipients: [body.to],
          subject,
          actionCount: 0,
        },
      });
      return;
    }

    if (path === "/api/email/send-digest" && method === "POST") {
      const body = request.postDataJSON();
      sentDigests.push(body);
      const sentAt = "2026-12-06T10:30:00Z";
      const subject =
        "Croft View Nursery: Hortiplanner alerts and inspection digest";
      const recipients = emailSettings.digestRecipients ?? "owner@example.test";
      emailSettings = {
        ...emailSettings,
        lastDigestSentAt: sentAt,
        recentDeliveries: [
          {
            id: "0193a6f0-0000-7000-8000-000000000103",
            kind: "AlertDigest",
            recipients,
            subject,
            status: "Sent",
            errorSummary: null,
            sentAt,
          },
          ...emailSettings.recentDeliveries,
        ],
      };
      await route.fulfill({
        json: {
          deliveryId: "0193a6f0-0000-7000-8000-000000000103",
          sentAt,
          recipients: [recipients],
          subject,
          actionCount: 3,
        },
      });
      return;
    }

    const staticResponses: Record<string, unknown> = {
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
      "/api/alerts": [],
      "/api/batches": [{ id: batchId }],
    };

    await route.fulfill({
      json: Object.hasOwn(staticResponses, path) ? staticResponses[path] : [],
    });
  });

  return { sentChecklists, savedSettings, sentTests, sentDigests };
}

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("owner views Where we stand, emails checklist to Steve on a phone, and manages Email & alerts on a desk", async ({
  page,
}) => {
  const captures = await setupMockApi(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Where we stand").click();

  await expect(
    page.getByRole("heading", { name: "Where we stand" }),
  ).toBeVisible();
  await expect(page.getByTestId("wws-headline")).toHaveText(
    "2 things need doing today",
  );
  await expect(page.getByText("B000012")).toBeVisible();

  await expect(
    page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).resolves.toBe(true);
  await expectAccessible(page, "Where we stand on a phone");

  // Open Email this checklist composer and email Steve.
  await button(page, "Email this checklist").click();
  await page.getByLabel("Recipient name (optional)").fill("Steve");
  await page.getByLabel("Email address(es)").fill("steve@example.com");
  await page
    .getByLabel("Personal note (optional)")
    .fill("Please check Lavender Hidcote before the inspector arrives.");

  await page.getByText("Preview what will be sent").click();
  await expect(page.getByText("Hi Steve,")).toBeVisible();

  await button(page, "Send checklist email").click();
  await expect.poll(() => captures.sentChecklists.length).toBe(1);
  expect(captures.sentChecklists[0]).toMatchObject({
    recipients: ["steve@example.com"],
    recipientName: "Steve",
    includeOptionalTidying: true,
  });
  await expect(
    page.getByText(/Inspection checklist emailed to steve@example\.com/),
  ).toBeVisible();

  // Switch to desktop and test Settings -> Email & alerts.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Settings", exact: true })
    .click();
  await page
    .getByRole("navigation", { name: "Settings" })
    .getByRole("button", { name: "Email & alerts" })
    .click();

  await expect(
    page.getByRole("heading", { name: "Email & alerts" }),
  ).toBeVisible();
  await expect(page.getByText("Password saved.")).toBeVisible();

  for (const width of [1440, 1920, 1024, 390]) {
    await page.setViewportSize({ width, height: 960 });
    await page.screenshot({ path: `build/peek/email-${width}.png` });
    const left = await page.getByLabel("Port", { exact: true }).boundingBox();
    const right = await page
      .getByLabel("Security", { exact: true })
      .boundingBox();
    expect(Math.abs(left!.y - right!.y)).toBeLessThan(2);
    const edge = await page.locator("main .split > :last-child").boundingBox();
    // The panels fill the page, which on a wide desk stops at the ordinary page width beside the list of settings.
    const main = await page.locator("main").boundingBox();
    expect(main!.x + main!.width - edge!.x - edge!.width).toBeLessThan(52);
    expect(main!.width).toBeLessThanOrEqual(76 * 16 + 1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByLabel("SMTP host").fill("smtp.nursery.test");
  await page.getByLabel("Password").fill("new-synthetic-secret");
  await button(page, "Save email settings").click();
  await expect.poll(() => captures.savedSettings.length).toBe(1);
  expect(captures.savedSettings[0]).toMatchObject({
    smtpHost: "smtp.nursery.test",
    smtpPassword: "new-synthetic-secret",
  });

  await page.getByLabel("Test recipient").fill("steve@example.com");
  await button(page, "Send test email").click();
  await expect.poll(() => captures.sentTests.length).toBe(1);
  await expect(
    page.getByText(/Test email sent to steve@example\.com/),
  ).toBeVisible();

  await page
    .getByLabel("Email automatic alerts and inspection summaries")
    .check();
  await button(page, "Daily").click();
  await page.getByLabel("Digest recipients").fill("steve@example.com");
  await button(page, "Save digest settings").click();
  await button(page, "Send digest now").click();
  await expect.poll(() => captures.sentDigests.length).toBe(1);
  await expect(page.getByText("Alert digest").first()).toBeVisible();

  await expect(
    page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).resolves.toBe(true);
  await expectAccessible(page, "Email & alerts settings on a desk");

  // Also verify Where we stand on desktop.
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Plant passports" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Where we stand" }),
  ).toBeVisible();
  await expect(
    page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).resolves.toBe(true);
  await expectAccessible(page, "Where we stand on a desk");
});
