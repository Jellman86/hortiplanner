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

interface Server {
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
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
  page.on("dialog", (dialog) => void dialog.accept());

  return server;
}

async function openInvoices(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Invoices", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Invoices", exact: true }),
  ).toBeVisible();
}

async function writeInvoice(page: Page) {
  await page.getByRole("button", { name: "New invoice" }).click();
  await page.getByLabel("Description").fill("Mixed herbs");
  await page.getByLabel("Price each (£)").fill("10");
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
  await page.getByRole("button", { name: "Issue invoice" }).click();
  await expect(page.getByRole("alert")).toBeVisible();

  // Changed before trying again, so it isn't the invoice the server already has.
  await page.getByLabel("Quantity").fill("2");
  await page.getByRole("button", { name: "Issue invoice" }).click();

  await expect(page.getByRole("alert")).toContainText(
    "Invoice 0007 was already issued the first time, before your latest changes",
  );
  await expect(
    page.getByRole("heading", { name: "Invoices", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Invoice 0007: £12.00")).toBeVisible();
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
  await page.getByRole("button", { name: "Issue invoice" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();

  await expect(page.getByText("Invoice 0007: £12.00")).toBeVisible();
});

test("a missing VAT number is asked for without losing what was written", async ({
  page,
}) => {
  const server = await standIn(page, { vatNumber: null });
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

  server.vatNumber = "GB123456789";
  await page.goBack();
  await expect(page.getByLabel("Description")).toHaveValue("Mixed herbs");
  await expect(page.getByLabel("Price each (£)")).toHaveValue("10");
  await expect(page.getByText(/isn't filled in yet/)).toHaveCount(0);
});

test("with no customers, New invoice offers to add one", async ({ page }) => {
  await standIn(page, { customers: [] });
  await openInvoices(page);
  await page.getByRole("button", { name: "New invoice" }).click();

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
  await page.getByRole("button", { name: "Cancel the invoice" }).click();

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
