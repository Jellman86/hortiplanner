import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const customer = {
  id: "0193a6f0-0000-7000-8000-0000000000e1",
  name: "Harbour Garden Centre",
  address: "1 Quay Road",
  email: null,
  phone: null,
  vatNumber: null,
};

const trayId = "0193a6f0-0000-7000-8000-0000000000c1";
const batchId = "0193a6f0-0000-7000-8000-0000000000b1";
const plantId = "0193a6f0-0000-7000-8000-0000000000a1";
const potSizeId = "0193a6f0-0000-7000-8000-0000000000d1";

interface Server {
  /** Whether there's a plant with a price and a tray of it to sell from. */
  growing: boolean;
  customers: unknown[];
  vatNumber: string | null;
  invoices: Record<string, unknown>[];
  /** What happens to each invoice sent, in turn. */
  replies: ("lost" | "idInUse" | "issued")[];
  sent: Record<string, unknown>[];
}

const summary = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  number: 7,
  kind: "Invoice",
  customerName: customer.name,
  issuedOn: "2026-11-10",
  dueOn: null,
  paidOn: null,
  credited: false,
  creditsInvoiceId: null,
  total: 12,
  ...overrides,
});

/** Stands in for the server: the nursery's details, its customers, and what happens to an invoice sent. */
async function standIn(page: Page, overrides: Partial<Server> = {}) {
  const server: Server = {
    growing: false,
    customers: [customer],
    vatNumber: "GB123456789",
    invoices: [],
    replies: [],
    sent: [],
    ...overrides,
  };

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;

    if (path === "/api/invoices" && request.method() === "POST") {
      const body = request.postDataJSON() as Record<string, unknown>;
      server.sent.push(body);
      const reply = server.replies.shift() ?? "issued";

      // However the reply fares, the server has the invoice from the first time it's sent.
      if (server.invoices.length === 0) {
        server.invoices = [summary(String(body.id))];
      }

      if (reply === "lost") {
        await route.abort("internetdisconnected");
      } else if (reply === "idInUse") {
        await route.fulfill({ status: 409, json: { problem: "IdInUse" } });
      } else {
        await route.fulfill({ status: 201, json: { id: body.id, number: 7 } });
      }
      return;
    }

    if (path === "/api/settings/nursery" && request.method() === "PUT") {
      const body = request.postDataJSON() as { vatNumber?: string | null };
      server.vatNumber = body.vatNumber?.trim() || null;
      await route.fulfill({ status: 204 });
      return;
    }

    if (path.endsWith("/credit")) {
      const [cancelled] = server.invoices;
      server.invoices = [
        summary("credit", {
          number: 8,
          kind: "CreditNote",
          creditsInvoiceId: cancelled.id,
        }),
        { ...cancelled, credited: true },
      ];
      await route.fulfill({ status: 201, json: { id: "credit", number: 8 } });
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
      "/api/settings/nursery": {
        name: "Fern Lane Nursery",
        address: "Fern Lane",
        phone: null,
        email: null,
        website: null,
        registrationNumber: null,
        vatNumber: server.vatNumber,
        hasLogo: false,
        vatRegistered: true,
        paymentTermsDays: 30,
        authorisationRenewsOn: null,
      },
      "/api/settings/vat-rates": { standard: 20, reduced: 5, changes: [] },
      "/api/customers": server.customers,
      "/api/invoices": server.invoices,
    };
    if (server.growing) {
      data["/api/pot-sizes"] = [{ id: potSizeId, name: "9cm" }];
      data["/api/plants"] = [
        {
          id: plantId,
          commonName: "Foxglove",
          variety: null,
          botanicalName: "Digitalis purpurea",
          xylellaHost: false,
          protectedVariety: false,
          vatBand: "Standard",
          archived: false,
          prices: [{ potSizeId, price: 4.5 }],
          hasPhoto: false,
        },
      ];
      data["/api/production"] = [
        {
          containerId: trayId,
          labelCode: "C000001",
          batchId,
          traceabilityCode: "B000001",
          plantId,
          commonName: "Foxglove",
          variety: null,
          botanicalName: "Digitalis purpurea",
          quantity: 20,
          stage: "Ready",
          stageSince: "2026-12-01",
          locationName: "Bench 1",
          potSizeName: "9cm",
          supplierName: null,
          hasPhoto: false,
          locationId: null,
          notCounted: false,
          sown: null,
          purpose: "ForSale",
          containerKind: "PotGroup",
          trays: null,
          cellsPerTray: null,
        },
      ];
    }
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
  page.on("dialog", (dialog) => void dialog.accept());

  return server;
}

async function openInvoices(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page
    .getByRole("button", { name: "Trade invoices", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Trade invoices", exact: true }),
  ).toBeVisible();
}

/** What an invoice asks before it's issued. */
const question = (page: Page) =>
  page.getByRole("group", { name: /^Issue this invoice for/ });

/** Presses Issue invoice, then agrees to what it asks. */
async function issueInvoice(page: Page) {
  await page.getByRole("button", { name: "Issue invoice" }).click();
  await expect(question(page)).toBeFocused();
  await question(page).getByRole("button", { name: "Issue invoice" }).click();
}

async function writeInvoice(page: Page) {
  await page.getByRole("button", { name: "New trade invoice" }).click();
  await page.getByLabel("Description").fill("Mixed herbs");
  await page.getByLabel("Price each (£)").fill("10");
}

/** Invoice 0007 in the phone's list, with its total and where it stands. */
async function expectInvoiceCard(page: Page) {
  const card = page
    .locator(".narrow-only .card")
    .filter({ hasText: /\b0007 ·/ });
  await expect(card).toContainText("£12.00");
  await expect(card.locator(".status-pill")).toBeVisible();
}

test("an invoice whose reply was lost is never issued twice", async ({
  page,
}) => {
  const server = await standIn(page, {
    replies: ["lost", "idInUse"],
  });
  await openInvoices(page);
  await writeInvoice(page);
  // Nursery details has all an invoice must show, so nothing is asked for.
  await expect(page.getByText(/filled in yet/)).toHaveCount(0);
  await issueInvoice(page);
  await expect(page.getByRole("alert")).toBeVisible();

  // Changed before trying again, so it isn't the invoice the server already has.
  await page.getByLabel("Quantity").fill("2");
  await issueInvoice(page);

  await expect(page.getByRole("alert")).toContainText(
    "Invoice 0007 was already issued the first time, before your latest changes",
  );
  await expect(
    page.getByRole("heading", { name: "Trade invoices", exact: true }),
  ).toBeVisible();
  await expectInvoiceCard(page);
  expect(server.sent[0].id).toBe(server.sent[1].id);
  // The server dates it, not the phone.
  expect(server.sent[0].issuedOn).toBeNull();
  await expectAccessible(page, "Invoices after an invoice was already issued");
});

test("cancelling after a lost reply shows the invoice that was issued", async ({
  page,
}) => {
  await standIn(page, { replies: ["lost"] });
  await openInvoices(page);
  await writeInvoice(page);
  await issueInvoice(page);
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();

  await expectInvoiceCard(page);
});

test("an invoice line about a plant has to say which tray it comes from", async ({
  page,
}) => {
  const server = await standIn(page, { growing: true });
  await openInvoices(page);
  await page.getByRole("button", { name: "New trade invoice" }).click();
  await page.getByLabel("From the plant list").selectOption("Foxglove, 9cm");
  await page.getByLabel("Quantity").fill("6");
  const tray = page.getByLabel("Which tray are these from?");
  const issue = page.getByRole("button", { name: "Issue invoice" });

  // Nobody has said, so nothing is asked yet and nothing is sent.
  await issue.click();
  await expect(tray).toBeFocused();
  await expect(question(page)).toHaveCount(0);

  await tray.selectOption("C000001 · 9cm · 20 in the tray · Bench 1");
  await issue.click();
  await expect(question(page)).toBeFocused();
  await expect(question(page)).toContainText(
    "6 plants will come off tray C000001.",
  );
  await expect(question(page)).toContainText(
    "You can't change it once it's issued, only cancel it with a credit note.",
  );
  await expectAccessible(page, "Asking before an invoice is issued");

  // Changing the invoice takes the question away, so nobody agrees to something else.
  await page.getByLabel("Quantity").fill("7");
  await expect(question(page)).toHaveCount(0);
  await tray.selectOption("Don't change any tray's count");
  await issue.click();
  await expect(question(page)).toContainText(
    "No plants will come off your trays.",
  );
  await question(page).getByRole("button", { name: "Go back" }).click();
  await expect(question(page)).toHaveCount(0);
  expect(server.sent).toHaveLength(0);

  await tray.selectOption("C000001 · 9cm · 20 in the tray · Bench 1");
  await issueInvoice(page);
  await expect.poll(() => server.sent.length).toBe(1);
  expect(server.sent[0].lines).toMatchObject([
    { quantity: 7, containerId: trayId, batchId },
  ]);
  expect(Object.keys((server.sent[0].lines as object[])[0])).not.toContain(
    "noTray",
  );
});

test("a missing VAT number is asked for without losing what was written", async ({
  page,
}) => {
  await standIn(page, { vatNumber: null });
  await openInvoices(page);
  await writeInvoice(page);
  await expect(
    page.getByText("The nursery's VAT number isn't filled in yet."),
  ).toBeVisible();
  await expectAccessible(page, "New invoice without a VAT number");

  await page.getByRole("button", { name: "Go to Nursery details" }).click();
  await expect(
    page.getByRole("heading", { name: "Nursery details" }).first(),
  ).toBeVisible();
  // The rates are there, so nothing says they couldn't be fetched.
  await expect(page.getByText(/couldn't be fetched/)).toHaveCount(0);

  await page.getByLabel("VAT number").fill("GB123456789");
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.getByLabel("Description")).toHaveValue("Mixed herbs");
  await expect(page.getByLabel("Price each (£)")).toHaveValue("10");
  await expect(page.getByText(/isn't filled in yet/)).toHaveCount(0);
});

test("with no customers, New invoice offers to add one", async ({ page }) => {
  await standIn(page, { customers: [] });
  await openInvoices(page);
  await page.getByRole("button", { name: "New trade invoice" }).click();

  await expect(page.getByLabel("Description")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Issue invoice" })).toHaveCount(
    0,
  );
  await expectAccessible(page, "New invoice with no customers");
  await page.getByRole("button", { name: "Add a customer" }).click();
  await expect(
    page.getByRole("heading", { name: "Customers", exact: true }),
  ).toBeVisible();
});

test("cancelling an invoice names the credit note and the invoice", async ({
  page,
}) => {
  await standIn(page, { invoices: [summary("first")] });
  await openInvoices(page);
  await page
    .locator(".narrow-only")
    .getByRole("button", { name: /^More/ })
    .click();
  await page.getByRole("button", { name: /Cancel invoice 0007/ }).click();
  await expect(
    page.getByText(/Cancel invoice 0007 with a credit note\?/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Yes, cancel invoice 0007" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Credit note 0008 cancels invoice 0007",
  );
  await expect(
    page.getByRole("link", { name: "Open the credit note" }),
  ).toBeVisible();
  await expect(
    page.locator(".narrow-only").getByText("Credit note for invoice 0007"),
  ).toBeVisible();
});
