import { type Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

/** Gives this browser context a built-in passkey that approves requests by itself. */
async function addPasskeySupport(page: Page) {
  const session = await page.context().newCDPSession(page);
  await session.send("WebAuthn.enable");
  await session.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
}

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

// A drop-down's accessible name includes its options, so find it by the label's start.
const chooser = (page: Page, name: string) =>
  page
    .locator("label")
    .filter({ hasText: new RegExp(`^\\s*${name}`) })
    .locator("select");

// A page of the owner's on a phone: Trace a batch from the Tools menu on Production, the rest from More.
async function openManage(page: Page, section: string, heading = section) {
  if (section === "Trace a batch") {
    await button(page, "Production").click();
    await expect(
      page.getByRole("heading", { name: "Production", exact: true }),
    ).toBeVisible();
    await expect(page.locator("main .loading-line")).toHaveCount(0);
    const more = page
      .locator("main")
      .getByRole("button", { name: "More", exact: true });
    if (await more.isVisible()) {
      await more.click();
    }
  } else {
    await button(page, "More").click();
  }
  await button(page, section).click();
  // The page's own heading: a card further down, such as "Where the money went", can hold the same word.
  await expect(
    page.getByRole("heading", { name: heading, level: 1 }),
  ).toBeVisible();
  await expect(page.locator("main .loading-line")).toHaveCount(0);

  // On a phone, long forms wait behind a button.
  const showForm = page.locator(".panel-toggle");
  if (await showForm.isVisible()) {
    await showForm.click();
  }
}

async function openSettings(page: Page, item: string, heading = item) {
  await button(page, "Settings").click();
  await button(page, item).click();
  await expect(
    page.getByRole("heading", { name: heading, exact: true }),
  ).toBeVisible();
  await expect(page.locator("main .loading-line")).toHaveCount(0);

  const showForm = page.locator(".panel-toggle");
  if (await showForm.isVisible()) {
    await showForm.click();
  }
}

// On a phone, the compact "< Parent" bar replaces the stacked Back button, and bottom-bar roots (More, Settings) use Record.
async function goBack(page: Page) {
  await expect(page.locator("main .loading-line")).toHaveCount(0);
  const crumb = page.locator(".crumb-back").first();
  if (await crumb.isVisible()) {
    const label = await crumb.getAttribute("aria-label");
    await crumb.click();
    if (label) {
      await expect(
        page.locator(`.crumb-back[aria-label="${label}"]`),
      ).toHaveCount(0);
    }
    return;
  }
  const back = button(page, "Back");
  if (await back.isVisible()) {
    await back.click();
    return;
  }
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "Record", exact: true })
    .click();
}

// Back from a page to its list, then Back from the list to Record work.
async function leaveManage(page: Page) {
  await goBack(page);
  await goBack(page);
}

// One story, in order: each step relies on what the last one set up.
test("the owner sets up the nursery and staff can sign in", async ({
  page,
  browser,
}) => {
  // Every screen is checked for accessibility on the way, which takes a while.
  test.setTimeout(900_000);
  await addPasskeySupport(page);
  page.on("dialog", (dialog) => void dialog.accept());

  // Owner setup, refused with the wrong code first.
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Set up Hortiplanner" }),
  ).toBeVisible();
  await expectAccessible(page, "Set up");
  await page.getByLabel("Setup code").fill("wrong");
  await page.getByLabel("Your name").fill("Sam Fielding");
  await button(page, "Create my passkey").click();
  await expect(page.getByRole("alert")).toHaveText(
    "That setup code isn't right.",
  );
  await expectAccessible(page, "Set up, refused");

  await page.getByLabel("Setup code").fill("e2e-setup-code");
  await button(page, "Create my passkey").click();
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();
  // The owner's view of the whole nursery is for a desk, not a phone.
  await expect(
    page.getByRole("region", { name: "The nursery at a glance" }),
  ).toBeHidden();
  await expectAccessible(page, "Record work");

  // Signing out and back in uses the passkey just made.
  await button(page, "Settings").click();
  await button(page, "Sign out").click();
  await expectAccessible(page, "Sign in");
  await button(page, "Sign in with passkey").click();
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();

  // A reload keeps the session.
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();

  // Catalogue.
  await openManage(page, "Pot sizes");
  await page.getByLabel("New pot size").fill("9cm");
  await button(page, "Add this pot size").click();
  await expect(page.getByText("9cm", { exact: true })).toBeVisible();
  await expect(page.getByText("These haven't been counted yet.")).toBeVisible();
  await button(page, "More options for 9cm").click();
  await page.getByLabel("Add a photo").setInputFiles({
    name: "pot.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64",
    ),
  });
  await expect(page.getByAltText("The pot")).toBeVisible();
  await button(page, "Count 9cm").click();
  await page.getByLabel("How many we've got", { exact: true }).fill("120");
  await button(page, "Save count").click();
  await expect(page.getByText("120 in stock")).toBeVisible();
  await expectAccessible(page, "Pot sizes");
  await page.screenshot({ path: "build/peek/pot-sizes.png", fullPage: true });
  await button(page, "Add a pot size").click();
  await page.getByLabel("New pot size").fill("9CM");
  await button(page, "Add this pot size").click();
  await expect(page.getByRole("alert")).toHaveText(
    "That pot size is already on the list.",
  );
  await leaveManage(page);

  await openManage(page, "Consumables");
  await page.getByLabel("Item name").fill("Seed compost");
  await page.getByLabel("Unit", { exact: true }).fill("litres");
  await button(page, "Add to stock").click();
  await expect(page.getByText("Needs a count")).toBeVisible();
  await button(page, "Count Seed compost").click();
  await page.getByLabel("Amount in stock (litres)").fill("52.5");
  await button(page, "Save count").click();
  await expect(page.getByText("52.5 litres")).toBeVisible();
  await expectAccessible(page, "Consumables");
  await leaveManage(page);

  // Plants start from a search, and fall back to typing them in.
  await openManage(page, "Plants");
  await page.getByLabel("Find or add a plant").fill("Lavender");
  await button(page, "Not listed? Add it by hand").click();
  await expectAccessible(page, "Plants, add by hand");
  await page.getByLabel("Variety (if there is one)").fill("Hidcote");
  await page
    .getByLabel("Botanical name (if you know it)")
    .fill("Lavandula angustifolia");
  await button(page, "Next").click();
  await page.getByLabel("Price for 9cm (£)").fill("4.50");
  await button(page, "Add this plant").click();
  await expect(page.getByText("Lavender 'Hidcote'")).toBeVisible();

  // The plant's card holds what we know, and growing notes anyone can add to.
  await page.locator(".plant-card", { hasText: "Lavender 'Hidcote'" }).click();
  await page.getByLabel("Add a growing note").fill("Cut back hard in August.");
  await button(page, "Add note").click();
  await expect(page.getByText("Cut back hard in August.")).toBeVisible();
  await expectAccessible(page, "Plant card");
  await button(page, "Change this plant's details").click();
  await expect(page.getByLabel("Price for 9cm (£)")).toHaveValue("4.5");
  await page.getByLabel("Variety", { exact: true }).fill("Munstead");
  // Every plant starts at the standard rate of VAT, and the owner can change it.
  const vatBand = page.getByRole("group", { name: "VAT when it's sold" });
  await expect(
    vatBand.getByRole("radio", { name: "The standard rate, 20%" }),
  ).toBeChecked();
  await vatBand.getByRole("radio", { name: "No VAT (the zero rate)" }).check();
  await expect(
    page.getByText(
      "The nursery isn't registered for VAT, so no VAT is charged on anything it sells.",
    ),
  ).toBeVisible();
  await expectAccessible(page, "Plant details, VAT when it's sold");
  await button(page, "Save changes").click();
  await expect(
    page.getByRole("heading", { name: "Lavender 'Munstead'" }),
  ).toBeVisible();
  await button(page, "Change this plant's details").click();
  await expect(
    page.getByRole("radio", { name: "No VAT (the zero rate)" }),
  ).toBeChecked();
  await button(page, "Cancel").click();
  await goBack(page);
  await leaveManage(page);

  await openManage(page, "Suppliers");
  await button(page, "Add a supplier").click();
  await page.getByLabel("Name", { exact: true }).fill("Hillside Plants");
  await button(page, "Next").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await button(page, "Add this supplier").click();
  await expect(
    page.getByRole("heading", { name: "Hillside Plants", exact: true }),
  ).toBeVisible();
  await expectAccessible(page, "Suppliers");
  await goBack(page);
  await leaveManage(page);

  // Places: a site, a greenhouse in it, then numbered benches in one go. A single new place goes on the map next,
  // drawn by tapping its corners. Map pictures aren't fetched in tests.
  await page.route(
    (url) =>
      url.hostname === "tile.openstreetmap.org" ||
      url.hostname === "api.postcodes.io",
    (route) => route.abort(),
  );
  await openManage(page, "Places");
  await page.getByLabel("Type").selectOption("Site");
  await page.getByLabel("Name", { exact: true }).fill("Meadowbrook");
  await button(page, "Add this place").click();
  await expect(
    page.getByRole("heading", { name: "Where is Meadowbrook?" }),
  ).toBeVisible();
  await expectAccessible(page, "Place map");
  await button(page, "Skip the map for now").click();
  await expect(
    page.locator(".place-row strong", { hasText: "Meadowbrook" }),
  ).toBeVisible();
  // On a phone the form waits behind its button again.
  await button(page, "Add a place").click();
  await page.getByLabel("Type").selectOption("Greenhouse");
  await page.getByLabel("Inside").selectOption({ label: "Meadowbrook" });
  await page.getByLabel("Name", { exact: true }).fill("Greenhouse 2");
  await button(page, "Add this place").click();
  await expect(
    page.getByRole("heading", { name: "Where is Greenhouse 2?" }),
  ).toBeVisible();
  await expect(button(page, "Finish")).toBeEnabled();
  const canvas = page.locator(".place-map-canvas");
  // Nothing says where it is yet, so the page starts at the search and they move down to the map themselves.
  await canvas.evaluate((map) => map.scrollIntoView());
  const area = (await canvas.boundingBox())!;
  for (const [x, y] of [
    [0.3, 0.3],
    [0.7, 0.3],
    [0.7, 0.7],
    [0.3, 0.7],
  ]) {
    await page.mouse.click(area.x + area.width * x, area.y + area.height * y);
  }
  await button(page, "Finish").click();
  await expect(page.getByText("Is that the right shape?")).toBeVisible();
  await expectAccessible(page, "Place outline check");
  await button(page, "Save the outline").click();
  await expect(
    page.locator(".place-row strong", { hasText: "Greenhouse 2" }),
  ).toBeVisible();
  await button(page, "Add a place").click();
  await page.getByLabel("Type").selectOption("Bench");
  await page.getByLabel("Inside").selectOption({ label: "Greenhouse 2" });
  // "Bench 1" typed first, as people do, still numbers them Bench 1, Bench 2 and so on.
  await page.getByLabel("Name", { exact: true }).fill("Bench 1");
  await page.getByLabel("Add several, numbered").check();
  await expect(page.getByLabel("Name before the number")).toHaveValue("Bench");
  await expect(page.getByLabel("From", { exact: true })).toHaveValue("1");
  await page.getByLabel("To", { exact: true }).fill("3");
  await button(page, "Add these places").click();
  await expect(
    page.locator(".place-row strong", { hasText: "Bench 3" }),
  ).toBeVisible();
  await expectAccessible(page, "Places");

  // Each place has its own page, with what's inside it and a label to print.
  await page.locator(".place-row strong", { hasText: "Greenhouse 2" }).click();
  await expect(
    page.getByRole("heading", { name: "Greenhouse 2" }),
  ).toBeVisible();
  await expect(page.getByText("Bench 2", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Print place label" }),
  ).toBeVisible();
  await expectAccessible(page, "Place page");

  // On a phone the compact breadcrumb steps back one parent at a time: Greenhouse 2 -> Meadowbrook -> Places.
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(
    crumbs.getByRole("button", { name: "Back to Meadowbrook" }),
  ).toBeVisible();
  await crumbs.getByRole("button", { name: "Back to Meadowbrook" }).click();
  await expect(
    page.getByRole("heading", { name: "Meadowbrook" }),
  ).toBeVisible();
  await crumbs.getByRole("button", { name: "Back to Places" }).click();
  await expect(page.getByRole("heading", { name: "Places" })).toBeVisible();
  await page.locator(".place-row strong", { hasText: "Greenhouse 2" }).click();
  await button(page, "Change it on the map").click();
  await expect(
    page.getByRole("heading", { name: "Where is Greenhouse 2?" }),
  ).toBeVisible();
  await expect(button(page, "Adjust corners")).toBeVisible();
  await button(page, "Cancel").click();
  await expect(
    page.getByRole("heading", { name: "Greenhouse 2" }),
  ).toBeVisible();
  await crumbs.getByRole("button", { name: "Back to Meadowbrook" }).click();
  await expect(
    page.getByRole("heading", { name: "Meadowbrook" }),
  ).toBeVisible();
  await crumbs.getByRole("button", { name: "Back to Places" }).click();
  await expect(page.getByRole("heading", { name: "Places" })).toBeVisible();
  await leaveManage(page);

  // Money out: a purchase with its VAT, then paying it.
  await openManage(page, "Supplier invoices");
  await button(page, "Add a supplier invoice").click();
  await chooser(page, "Supplier").selectOption({ label: "Hillside Plants" });
  await page.getByLabel("Invoice reference").fill("INV-204");
  await button(page, "Next").click();
  await page.getByLabel("Item").fill("Compost");
  await page.getByLabel("Cost of all of these, before VAT (£)").fill("45.50");
  // The VAT is worked out at the standard rate, and the totals are there to check against the invoice.
  await expect(chooser(page, "VAT rate")).toHaveValue("20");
  await expect(page.getByLabel("VAT (£)", { exact: true })).toHaveValue("9.10");
  await button(page, "Next").click();
  await expect(page.getByText("VAT at 20%: £9.10")).toBeVisible();
  await expect(page.getByText("Total with VAT: £54.60")).toBeVisible();
  await button(page, "Save supplier invoice").click();
  await expect(
    page.getByRole("heading", { name: "Hillside Plants", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("£54.60").first()).toBeVisible();
  await button(page, "Invoice").click();
  await page
    .getByLabel("Add a receipt")
    .first()
    .setInputFiles({
      name: "receipt.png",
      mimeType: "image/png",
      buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1]),
    });
  await expect(
    page.getByRole("link", { name: "Download the invoice" }),
  ).toBeVisible();
  await expectAccessible(page, "Purchases");
  await button(page, "Overview").click();
  await button(page, "Mark paid").click();
  await expect(button(page, "Mark paid")).toHaveCount(0);
  await goBack(page);
  await expect(page.getByText("Nothing is owed to suppliers.")).toBeVisible();
  await leaveManage(page);

  // Money in: a day's takings show in the month's figures, with the purchase.
  await openManage(page, "Money");
  await page.getByLabel("Amount taken (£)").fill("123.45");
  await button(page, "Save takings").click();
  const thisMonth = page.locator(".ledger-mobile-list li").first();
  const figure = (label: string) =>
    thisMonth.locator("dl > div").filter({ hasText: label });
  await expect(figure("Income")).toContainText("£123.45");
  await expect(figure("Spending")).toContainText("£54.60");
  await expect(
    page.locator(".stat-tile", { hasText: /don't owe suppliers anything/i }),
  ).toContainText("£0.00");
  await button(page, "Add a day's takings").click();
  await page.getByLabel("Amount taken (£)").fill("10");
  await button(page, "Save takings").click();
  await expect(page.getByRole("alert")).toContainText("already entered");
  await expectAccessible(page, "Money");
  await leaveManage(page);

  // Trade sales: a customer, then an invoice that prints as a PDF.
  await openManage(page, "Customers");
  await page.getByLabel("Name", { exact: true }).fill("Hilltop Garden Centre");
  await page.getByLabel("Address").fill("1 High Street\nAnytown");
  await button(page, "Add this customer").click();
  await expect(
    page
      .locator(".narrow-only")
      .getByText("Hilltop Garden Centre", { exact: true }),
  ).toBeVisible();
  await expectAccessible(page, "Customers");
  await leaveManage(page);

  await openManage(page, "Trade invoices");
  await button(page, "New trade invoice").click();
  await page.getByLabel("Description").fill("Mixed perennials");
  await page.getByLabel("Quantity").fill("12");
  await page.getByLabel("Price each (£)").fill("4.50");
  await expect(page.getByText("Total £54.00").first()).toBeVisible();

  // An invoice has to say who it's from, so the nursery's name and address come first. What's written so far is kept.
  await expect(button(page, "Issue invoice")).toHaveCount(0);
  await expect(button(page, "Open Nursery details")).toBeVisible();
  await button(page, "Go to Nursery details").click();
  await page.getByLabel("Name", { exact: true }).fill("Example Nursery");
  await page
    .getByLabel("Address", { exact: true })
    .fill("1 Example Lane\nExampletown\nEX1 1EX");
  await button(page, "Save details").click();
  // Saving Nursery details brings you straight back to the invoice being written, not the list.
  await expect(
    page.getByRole("heading", { name: "New trade invoice", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("saved");
  await expect(page.getByLabel("Description")).toHaveValue("Mixed perennials");
  await expect(page.getByText("Total £54.00").first()).toBeVisible();
  await button(page, "Issue invoice").click();
  await page
    .getByRole("group", { name: "Issue this invoice for £54.00 to" })
    .getByRole("button", { name: "Issue invoice" })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Invoice 0001 has been issued.",
  );
  await expectAccessible(page, "Invoice issued");
  const invoicePdf = await page.request.get(
    (await page
      .getByRole("status")
      .getByRole("link", { name: "Open the PDF" })
      .getAttribute("href"))!,
  );
  expect((await invoicePdf.body()).subarray(0, 4).toString()).toBe("%PDF");
  await leaveManage(page);

  // Figures open, with nothing recorded yet.
  await openManage(page, "Figures");
  await expect(
    page.getByText("There are no growing figures yet."),
  ).toBeVisible();
  await expectAccessible(page, "Figures");
  await leaveManage(page);

  // Tracing finds nothing before any batch is started.
  await openManage(page, "Trace a batch");
  await expect(page.getByText("There are no batches yet.")).toBeVisible();
  await page
    .getByLabel("Batch, tray, plant, seed lot, supplier or customer")
    .fill("B000001");
  await button(page, "Find").click();
  await expect(page.getByText("No batch matches that.")).toBeVisible();
  await expectAccessible(page, "Trace a batch");
  await goBack(page);
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Record", exact: true })
    .click();

  // Staff, with a refused PIN first.
  await openSettings(page, "Staff");
  await page.getByLabel("Name", { exact: true }).fill("Alex Moss");
  await page.getByLabel("PIN for a shared phone or tablet").fill("12");
  await button(page, "Add and invite them").click();
  await expect(page.getByRole("alert")).toHaveText(
    "A PIN must be 4 to 6 digits.",
  );
  await page.getByLabel("PIN for a shared phone or tablet").fill("4821");
  await button(page, "Add and invite them").click();
  await expect(page.getByText("Alex Moss", { exact: true })).toBeVisible();

  // Their invitation opens in their own card, and is opened on their own phone.
  const link = await page
    .locator(".card", { hasText: "Alex Moss" })
    .getByTestId("invite-link")
    .innerText();
  await expectAccessible(page, "Staff invitation");

  const phone = await browser.newContext();
  const phonePage = await phone.newPage();
  await addPasskeySupport(phonePage);
  await phonePage.goto(link);
  await button(phonePage, "Set up my passkey").click();
  await expect(
    phonePage.getByRole("heading", { name: "Hello, Alex Moss" }),
  ).toBeVisible();
  await expectAccessible(phonePage, "Staff home on their phone");
  expect(new URL(phonePage.url()).search).toBe("");
  await button(phonePage, "More").click();
  await expect(button(phonePage, "Seed store")).toBeVisible();
  await expect(button(phonePage, "Plants")).toBeVisible();
  await expect(button(phonePage, "Suppliers")).toHaveCount(0);
  await button(phonePage, "Record").click();

  await phonePage.goto(link);
  await expect(phonePage.getByRole("alert")).toContainText(
    "expired or been used",
  );
  await expect(button(phonePage, "Set up my passkey")).toBeDisabled();
  await expectAccessible(phonePage, "Invitation used");

  await leaveManage(page);

  // A desktop screen gets a sidebar with the same sections and no Back buttons.
  await page.setViewportSize({ width: 1280, height: 800 });
  const sidebar = page.getByRole("navigation", { name: "Main" });
  await expect(sidebar).toBeVisible();
  await sidebar.getByRole("button", { name: "Plants", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Plants", exact: true }),
  ).toBeVisible();
  await expect(button(page, "Back")).toHaveCount(0);
  // Figures is in Money and figures, by the row of buttons under its heading.
  await sidebar.getByRole("button", { name: "Money and figures" }).click();
  await expect(
    page.getByRole("heading", { name: "Money", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Money and figures" })
    .getByRole("button", { name: "Figures" })
    .click();
  await expect(page.getByRole("heading", { name: "Figures" })).toBeVisible();
  await expectAccessible(page, "Figures, with plants");

  // Settings keep their own list beside the page, and say which Hortiplanner this is.
  await button(page, "Settings").click();
  const settings = page.getByRole("navigation", { name: "Settings" });
  await expect(page.getByRole("heading", { name: "My account" })).toBeVisible();
  await settings.getByRole("button", { name: "About Hortiplanner" }).click();
  await expect(page.getByText("development", { exact: true })).toBeVisible();
  await expectAccessible(page, "About Hortiplanner");
  await expect(page.getByRole("link", { name: "Source code" })).toHaveAttribute(
    "href",
    "https://github.com/Jellman86/hortiplanner",
  );
  await settings.getByRole("button", { name: "Signing in" }).click();
  await expect(page.getByTestId("redirect-uri")).toBeVisible();
  await expectAccessible(page, "Signing in, desk");
  await expect(button(page, "Back")).toHaveCount(0);
  await sidebar
    .getByRole("button", { name: "Record work", exact: true })
    .click();
  await expect(page.getByLabel("Scan a label")).toBeFocused();

  // The sidebar folds down to icons, and stays that way after a reload.
  const rail = page.locator("aside.sidebar");
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect
    .poll(() => rail.evaluate((node) => node.getBoundingClientRect().width))
    .toBeLessThan(100);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Expand sidebar" }),
  ).toBeVisible();

  // Hortiplanner is light until someone chooses dark, or to follow the device.
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "light");
  // Their picture at the top right opens their account, how Hortiplanner looks and Sign out.
  await page
    .getByRole("button", { name: "Your account, signed in as Sam Fielding" })
    .click();
  await expect(
    page.getByText("You're signed in as Sam Fielding."),
  ).toBeVisible();
  await expect(button(page, "Light")).toHaveAttribute("aria-pressed", "true");
  await expectAccessible(page, "Your account, on a desk");
  await button(page, "Dark").click();
  await page.keyboard.press("Escape");
  await expect(
    page.getByText("You're signed in as Sam Fielding."),
  ).toBeHidden();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await sidebar.getByRole("button", { name: "Plants", exact: true }).click();
  await expect(page.getByText("Lavender 'Munstead'")).toBeVisible();
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await expect
    .poll(() => rail.evaluate((node) => node.getBoundingClientRect().width))
    .toBeGreaterThan(200);
  await expectAccessible(page, "Plants, desk, dark");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");

  // On a phone the sidebar gives way to a bar along the bottom.
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(sidebar).toBeHidden();
  await button(page, "More").click();
  await button(page, "Plants").click();
  await expect(page.getByText("Lavender 'Munstead'")).toBeVisible();
  await expect(page.getByLabel("Find or add a plant")).toBeVisible();
  await goBack(page);
  await openSettings(page, "My account");
  await expect(page.getByRole("heading", { name: "Appearance" })).toBeVisible();
  await button(page, "Match device").click();
  await expect(root).not.toHaveAttribute("data-theme");
  await button(page, "Record").click();
  await expect(page.getByLabel("Scan a label")).toBeVisible();

  // The owner adds a password in settings, alongside the passkey.
  await openSettings(page, "My account");
  await page.getByLabel("New password").fill("correct horse battery");
  await button(page, "Set a password").click();
  await expect(page.getByRole("status")).toHaveText(
    "Your password has been saved.",
  );
  await expectAccessible(page, "My account");

  // The owner chooses how much signing in the nursery wants, and can set someone to just tap their name.
  await openSettings(page, "Signing in");
  await expect(page.getByLabel(/Each person's own way/)).toBeChecked();
  await leaveManage(page);
  await openSettings(page, "Staff");
  await page.getByLabel("Name", { exact: true }).fill("Jo Reed");
  await chooser(page, "How they sign in").selectOption("name");
  await button(page, "Add this person").click();
  await expect(
    page.getByText("They sign in by tapping their name."),
  ).toBeVisible();
  await expectAccessible(page, "Staff, name tap");
  await leaveManage(page);
  await button(page, "Settings").click();
  await button(page, "Sign out").click();
  await expectAccessible(page, "Sign-in names");
  await button(page, "Jo Reed").click();
  await expect(
    page.getByRole("heading", { name: "Hello, Jo Reed" }),
  ).toBeVisible();
  await button(page, "More").click();
  await expect(button(page, "Seed store")).toBeVisible();
  await expect(button(page, "Plants")).toBeVisible();
  await expect(button(page, "Suppliers")).toHaveCount(0);
  await button(page, "Record").click();

  // The owner has a password, so tapping their name asks for it.
  await button(page, "Settings").click();
  await button(page, "Sign out").click();
  await button(page, "Sam Fielding").click();
  await expectAccessible(page, "Sign-in password");
  await page.getByLabel("Password", { exact: true }).fill("not the one");
  await button(page, "Sign in").click();
  await expect(page.getByRole("alert")).toHaveText(
    "That password isn't right.",
  );
  await page
    .getByLabel("Password", { exact: true })
    .fill("correct horse battery");
  await button(page, "Sign in").click();
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();

  // The owner can set up a shared staff login, and bad settings are refused.
  await openSettings(page, "Signing in");
  await expect(page.getByTestId("redirect-uri")).toContainText("/signin-oidc");
  await page.getByLabel("Offer this on the sign-in page").check();
  await page.getByLabel("Provider address").fill("http://not-secure.test");
  await page.getByLabel("Client ID").fill("hortiplanner");
  await button(page, "Save staff login").click();
  await expect(page.getByRole("alert")).toContainText("https address");
  await expectAccessible(page, "Signing in, refused");
  await leaveManage(page);

  // A network label printer; a test print to the server's own address is refused.
  await openSettings(page, "Printers");
  await button(page, "Set up a printer").click();
  await page.getByLabel("Printer name").fill("Potting shed");
  await button(page, "Continue").click();
  await page.getByLabel("IP address or network name").fill("127.0.0.1");
  await button(page, "Continue").click();
  await page.getByLabel("Place labels").check();
  await button(page, "Save printer").click();
  await expect(page.getByText("Potting shed saved.")).toBeVisible();
  // Each kind of label has a tick for each printer, and the kind chosen in the wizard is already ticked.
  await expect(
    page.getByLabel("Print place labels on Potting shed"),
  ).toBeChecked();
  await page.getByLabel("Print bench cards on Potting shed").check();
  await expect(
    page.getByText("Saved. These now print on Potting shed."),
  ).toBeVisible();
  await page.getByLabel("Print bench cards on Potting shed").uncheck();
  await expect(
    page.getByText("Saved. These no longer print on Potting shed."),
  ).toBeVisible();
  await expectAccessible(page, "Printers");
  await button(page, "Adjust and test Potting shed").click();
  await expect(
    page.getByRole("heading", { name: "Adjust and test Potting shed" }),
  ).toBeVisible();
  await button(page, "Print sample").click();
  await expect(page.getByText("belongs to the server itself")).toBeVisible();
  await expectAccessible(page, "Adjust and test");
  await goBack(page);
  await expect(
    page.getByRole("heading", { level: 1, name: "Printers" }),
  ).toBeVisible();
  await leaveManage(page);

  // A place label now prints on that printer, with a PDF still offered.
  await openManage(page, "Places");
  await page.locator(".place-row strong", { hasText: "Greenhouse 2" }).click();
  await expect(button(page, "Print place label")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open the PDF instead" }),
  ).toBeVisible();
  await expectAccessible(page, "Place label printing");
  await page.getByRole("button", { name: "Back to Meadowbrook" }).click();
  await expect(
    page.getByRole("heading", { name: "Meadowbrook" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Back to Places" }).click();
  await expect(page.getByRole("heading", { name: "Places" })).toBeVisible();
  await leaveManage(page);

  // Plants come in from a spreadsheet: problem rows are named first, and everything comes out in one download.
  await openSettings(page, "Data and backups");
  await page.getByLabel("Choose the spreadsheet (CSV)").setInputFiles({
    name: "plants.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "Plant,Latin name,Xylella\r\nRosemary,Salvia rosmarinus,yes\r\nThyme,,perhaps\r\nLavender,,\r\n",
    ),
  });
  await expect(chooser(page, "Botanical name")).toHaveValue("1");
  await button(page, "Check the rows").click();
  await expect(page.locator("li", { hasText: "Row 3:" })).toContainText(
    "yes or no",
  );
  await expectAccessible(page, "Import rows to check");
  await page.screenshot({ path: "build/peek/import.png", fullPage: true });
  await button(page, "Leave out those rows").click();
  await button(page, "Bring in 2 plants").click();
  await expect(page.getByRole("status")).toContainText(
    "2 plants were brought in from plants.csv",
  );
  await expectAccessible(page, "Import done");
  const records = await page.request.get(
    (await page
      .getByRole("link", { name: "Download everything" })
      .getAttribute("href"))!,
  );
  expect((await records.body()).subarray(0, 2).toString()).toBe("PK");
  await goBack(page);

  // Sending plants to a business says a passport is needed, and there's nothing counted to send yet.
  await openManage(page, "Consignments");
  await expect(page.getByText("There are no consignments yet.")).toBeVisible();
  await button(page, "Send plants").click();
  await expect(page.getByText("A passport is needed.")).toBeVisible();
  await button(page, "To a home gardener in person").click();
  await expect(page.getByText("No passport is needed.")).toBeVisible();
  await expect(
    page.getByText("There are no counted trays to send from."),
  ).toBeVisible();
  await expectAccessible(page, "New consignment");
  await expect(button(page, "Record the consignment")).toBeDisabled();
  await page.screenshot({
    path: "build/peek/consignment-new.png",
    fullPage: true,
  });
  await button(page, "Cancel").click();
  await leaveManage(page);

  // A sensor sends readings with its own key, and Climate charts them for its place.
  await openSettings(page, "Sensors");
  await page.getByLabel("Name", { exact: true }).fill("Greenhouse sensor");
  await chooser(page, "Place").selectOption({ index: 1 });
  await button(page, "Add this sensor").click();
  const sensorKey = (await page.locator(".sensor-key").innerText()).trim();
  expect(sensorKey).toMatch(/^glk_/);
  await expectAccessible(page, "New sensor key");
  for (let hour = 22; hour >= 0; hour--) {
    // Retired sensors supply historical samples; each sensor still sends at most once a minute.
    let key = sensorKey;
    let historicalId: string | null = null;
    if (hour > 0) {
      const locations = await (await page.request.get("/api/locations")).json();
      const active = await (await page.request.get("/api/sensors")).json();
      const locationId = active.find(
        (sensor: { name: string }) => sensor.name === "Greenhouse sensor",
      ).locationId;
      expect(
        locations.some((place: { id: string }) => place.id === locationId),
      ).toBe(true);
      const created = await page.request.post("/api/sensors", {
        data: { name: `Historical sensor ${hour}`, locationId },
      });
      const sensor = await created.json();
      historicalId = sensor.id;
      key = sensor.key;
    }
    const sent = await page.request.post("/api/sensor-readings", {
      headers: { authorization: `Bearer ${key}` },
      data: {
        temperature: 14 + 8 * Math.sin(hour / 4),
        humidity: 75 - 15 * Math.sin(hour / 4),
        takenAt: new Date(Date.now() - hour * 3_600_000).toISOString(),
      },
    });
    expect(sent.status()).toBe(204);
    if (historicalId)
      await page.request.post(`/api/sensors/${historicalId}/stop`);
  }
  const burst = await page.request.post("/api/sensor-readings", {
    headers: { authorization: `Bearer ${sensorKey}` },
    data: {
      temperature: 20,
      takenAt: new Date(Date.now() - 10000).toISOString(),
    },
  });
  expect(burst.status()).toBe(429);
  await button(page, "Done").click();
  await expect(page.getByText("Last heard just now")).toBeVisible();
  await goBack(page);

  await openManage(page, "Climate");
  await page.locator(".climate-card").first().click();
  await button(page, "7 days").click();
  await expect(page.locator(".climate-chart .series").first()).toBeVisible();
  const chart = page.locator(".climate-chart svg").first();
  const box = (await chart.boundingBox())!;
  await page.mouse.move(box.x + box.width - 30, box.y + box.height / 2);
  await expect(page.locator(".chart-tip").first()).toContainText("°");
  await expectAccessible(page, "Climate chart");
  await page.screenshot({
    path: "build/peek/climate-light.png",
    fullPage: true,
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.screenshot({
    path: "build/peek/climate-dark.png",
    fullPage: true,
  });
  await page.emulateMedia({ colorScheme: "light" });
  await goBack(page);
  await leaveManage(page);

  // A nursery without sensors turns them off: Climate goes from More until it's turned back on.
  await openSettings(page, "Features");
  const climateSwitch = page.getByRole("switch", {
    name: /Sensors and climate/,
  });
  await expect(climateSwitch).toBeChecked();
  await climateSwitch.click();
  await expect(climateSwitch).not.toBeChecked();
  await expect(page.getByText("New readings aren't being kept.")).toBeVisible();
  await expectAccessible(page, "Features");
  await leaveManage(page);
  await button(page, "More").click();
  await expect(button(page, "Places")).toBeVisible();
  await expect(button(page, "Climate")).toHaveCount(0);
  await goBack(page);
  await openSettings(page, "Features");
  await climateSwitch.click();
  await expect(climateSwitch).toBeChecked();
  await leaveManage(page);
  await openManage(page, "Climate");
  await leaveManage(page);

  // This device becomes a bench station, which signs the owner out of it.
  await openSettings(page, "Shared devices");
  await page.getByLabel("Name for this device").fill("Potting shed");
  await button(page, "Make this a shared device").click();
  await expect(
    page.getByRole("heading", { name: "Who's working?" }),
  ).toBeVisible();
  await expectAccessible(page, "Bench station names");

  // Tap a name, then the PIN: wrong first, then right.
  await button(page, "Alex Moss").click();
  await expectAccessible(page, "Bench PIN");
  for (const digit of "1111") {
    await button(page, digit).click();
  }
  await button(page, "Sign in").click();
  await expect(page.getByRole("alert")).toHaveText(
    "That PIN isn't right. Please try again.",
  );
  await expectAccessible(page, "Bench PIN refused");

  for (const digit of "4821") {
    await button(page, digit).click();
  }
  await button(page, "Sign in").click();
  await expect(
    page.getByRole("heading", { name: "Hello, Alex Moss" }),
  ).toBeVisible();
  await expectAccessible(page, "Bench home");

  // Start a batch (going into a tray never asks for a pot size).
  await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
  await expectAccessible(page, "New batch: plant");
  await page.locator(".plant-card", { hasText: "Lavender 'Munstead'" }).click();
  await button(page, "40").click();
  await expect(page.getByLabel("Pot size")).toHaveCount(0);
  await button(page, "Next").click();
  await expectAccessible(page, "New batch: count");
  await chooser(page, "Supplier").selectOption({ label: "Hillside Plants" });
  // Sown yesterday, written up today: the calendar goes no further than today.
  await expect(button(page, "Today")).toHaveAttribute("aria-pressed", "true");
  await button(page, "Another day").click();
  await expect(page.getByRole("button", { name: "Next month" })).toBeDisabled();
  await expectAccessible(page, "New batch: calendar");
  await button(page, "Yesterday").click();
  await expect(button(page, "Yesterday")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await button(page, "Next").click();
  await page.getByLabel("Seed packet").setInputFiles({
    name: "packet.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64",
    ),
  });
  await expectAccessible(page, "New batch: photos");
  await expect(button(page, "Next")).toBeVisible();
  await button(page, "Next").click();
  await page.getByRole("button", { name: "Greenhouse 2, Bench 1" }).click();
  await button(page, "Next").click();
  await expectAccessible(page, "New batch: place");

  // Everything is shown to check before it's recorded, and can be changed.
  const check = page.locator(".batch-check");
  await expect(check).toContainText("Lavender 'Munstead'");
  await expect(check).toContainText("Hillside Plants");
  await expect(check).toContainText("yesterday");
  await expect(check).toContainText(/Seed cost\s*Not added yet/);
  await expectAccessible(page, "New batch: check");
  await page.getByRole("button", { name: "Change how many" }).click();
  await button(page, "+10").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await expect(check).toContainText("50, in 1 seed tray");
  await page.getByRole("button", { name: "Change how many" }).click();
  await button(page, "40").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await expect(check).toContainText("40, in 1 seed tray");
  await expect(check).not.toContainText("9cm");
  await button(page, "Start batch").click();
  const started = page.getByRole("status");
  await expect(started).toContainText("Started 40 Lavender 'Munstead'");
  const label = /Label: (C\d+)/.exec((await started.innerText()) ?? "")![1];

  await expectAccessible(page, "Batch started");
  // A new batch's label goes to the shed's printer, which can't be reached here, and is always a PDF too.
  await button(page, "Print label").click();
  await expect(page.getByText("belongs to the server itself")).toBeVisible();
  await expectAccessible(page, "Label printing");
  const pdf = await page.request.get(
    (await page
      .getByRole("link", { name: "Open the PDF instead" })
      .getAttribute("href"))!,
  );
  expect(pdf.status()).toBe(200);
  expect((await pdf.body()).subarray(0, 4).toString()).toBe("%PDF");

  // The scan box is ready straight away, as a USB scanner needs it to be.
  await expect(page.getByLabel("Scan a label")).toBeFocused();

  async function scan(code: string) {
    await page.getByLabel("Scan a label").fill(code);
    await page.getByLabel("Scan a label").press("Enter");
  }

  async function openTrayAction(targetPage: Page, name: string) {
    await expect(targetPage.locator("main .loading-line")).toHaveCount(0);
    const actionButton = button(targetPage, name);
    if (!(await actionButton.isVisible())) {
      await targetPage
        .getByRole("button", { name: /^More actions \(\d+\)$/ })
        .click();
    }
    await actionButton.click();
  }

  // A batch's details can be corrected; the change is shown to check first.
  await scan(label);
  await button(page, "Edit batch").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await page.getByLabel("Lot or reference").fill("Packet 12");
  await button(page, "Check the changes").click();
  await expect(page.locator(".batch-check")).toContainText(
    "Not set → Packet 12",
  );
  await expectAccessible(page, "Edit batch: check");
  await button(page, "Save changes").click();
  await expect(page.getByRole("status")).toContainText("corrected");
  await goBack(page);

  // A batch can be moved from Edit batch too, straight away, and back again.
  await scan(label);
  await button(page, "Edit batch").click();
  const where = page.getByRole("region", { name: "Where it is" });
  await expect(where).toContainText(label);
  await where.getByRole("button", { name: "Move", exact: true }).click();
  await where.getByLabel("Move to").selectOption({ index: 1 });
  await where.getByRole("button", { name: "Move it" }).click();
  await expect(where.getByRole("status")).toContainText(`Moved ${label} to`);
  await expectAccessible(page, "Edit batch: moved");
  await where.getByRole("button", { name: "Move", exact: true }).click();
  await where
    .getByLabel("Move to")
    .selectOption({ label: "Greenhouse 2, Bench 1" });
  await where.getByRole("button", { name: "Move it" }).click();
  await expect(where.getByRole("status")).toContainText(
    `Moved ${label} to Greenhouse 2, Bench 1`,
  );
  // Back to the tray, then back to Record.
  await button(page, "Cancel").click();
  await goBack(page);

  // Scan, Lost, how many, why. Then undo it.
  await scan(label);
  await expect(page.getByRole("heading", { name: label })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /Lavender 'Munstead'.*\b40\b/,
  );
  await expectAccessible(page, "Tray");
  await expect(
    page
      .getByText("Greenhouse 2, Bench 1")
      .or(page.getByText("Bench 1, 9cm"))
      .first(),
  ).toBeVisible();
  await button(page, "Lost").click();
  await button(page, "+1").click();
  await button(page, "+1").click();
  await expect(page.getByTestId("quantity")).toHaveText("3");
  await expectAccessible(page, "Lost: how many");
  await button(page, "Pest").click();
  await expect(page.getByRole("status")).toContainText(
    "Lost 3 Lavender 'Munstead' (Pest)",
  );
  await expectAccessible(page, "Lost: done");

  await scan(label);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /Lavender 'Munstead'.*\b37\b/,
  );
  await goBack(page);

  await scan(label);
  await button(page, "Lost").click();
  await button(page, "Frost").click();
  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("status")).toContainText("Undone:");
  await scan(label);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /Lavender 'Munstead'.*\b37\b/,
  );

  // More than are there can't be lost: the stepper stops at what's there.
  await button(page, "Lost").click();
  await button(page, "+10").click();
  await button(page, "+10").click();
  await button(page, "+10").click();
  await button(page, "+10").click();
  await expect(page.getByTestId("quantity")).toHaveText("37");
  await expect(page.locator(".action-for")).toContainText(label);
  await expectAccessible(page, "Lost: no more than there");

  // The phone's Back button steps back to the tray, and a reload stays there.
  await page.goBack();
  await expect(page.getByRole("heading", { name: label })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: label })).toBeVisible();

  // Move it. The scan box is ready for a USB scanner straight away.
  await openTrayAction(page, "Move");
  await expect(page.getByLabel("Scan the place's label")).toBeFocused();
  await expectAccessible(page, "Move");
  await button(page, "Greenhouse 2").click();
  await expect(page.getByRole("status")).toContainText(
    `Moved ${label} to Greenhouse 2`,
  );

  // Pot on part of it, which makes a new label. It starts at the whole tray.
  await scan(label);
  await openTrayAction(page, "Pot on");
  await expect(page.getByTestId("quantity")).toHaveText("37");
  await button(page, "Type a number instead").click();
  await page.getByLabel("How many", { exact: true }).fill("11");
  await expectAccessible(page, "Pot on: typed");
  await page.getByLabel("How many", { exact: true }).press("Tab");
  await expect(page.getByTestId("quantity")).toHaveText("11");
  await button(page, "Done").click();
  await expect(page.getByRole("status")).toContainText("Potted on 11");
  const newLabel = /New label: (C\d+)/.exec(
    await page.getByRole("status").innerText(),
  )![1];
  expect(newLabel).not.toBe(label);

  await scan(newLabel);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /Lavender 'Munstead'.*\b11\b/,
  );
  await goBack(page);

  // Count what's left.
  await scan(label);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /Lavender 'Munstead'.*\b26\b/,
  );
  await openTrayAction(page, "Count");
  await expect(page.getByTestId("quantity")).toHaveText("26");
  await button(page, "−1").click();
  await button(page, "Done").click();
  await expect(page.getByRole("status")).toContainText("Counted 25");
  await expectAccessible(page, "Counted");

  // A treatment, then a note.
  await scan(label);
  await openTrayAction(page, "Treated");
  await page.getByLabel("Product").fill("Neem oil");
  await page.getByLabel("Dose").fill("5ml per litre");
  await page.getByLabel("Area treated").fill("Tray");
  await expectAccessible(page, "Treated");
  await button(page, "Done").click();
  await expect(page.getByRole("status")).toContainText("with Neem oil");

  await scan(label);
  await openTrayAction(page, "Note");
  await page.getByLabel("Note", { exact: true }).fill("Looking strong");
  await expectAccessible(page, "Note");
  await button(page, "Done").click();
  await expect(page.getByRole("status")).toContainText("Note added");

  // A photo of the plants joins the batch's strip with the day and stage, and a wrong one can be removed.
  await scan(label);
  await expect(page.getByText("Day 2 · Seed packet")).toBeVisible();
  await page.getByLabel("The plants").setInputFiles({
    name: "plants.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64",
    ),
  });
  await page.getByRole("button", { name: "Day 2 · Sown" }).click();
  await expectAccessible(page, "Photo viewer");
  await page.screenshot({ path: "build/peek/photo-viewer.png" });
  await button(page, "Remove this photo").click();
  await expect(page.getByRole("button", { name: "Day 2 · Sown" })).toHaveCount(
    0,
  );
  await goBack(page);

  // Issuing a passport shows it as it would print, and says what's missing first.
  await scan(label);
  await openTrayAction(page, "Plant passports");
  await expect(
    page.getByText("No passports have been issued for these plants yet."),
  ).toBeVisible();
  await button(page, "Issue a passport").click();
  await expect(page.locator(".passport").first()).toContainText(
    "Lavandula angustifolia",
  );
  await expect(page.getByText("registration number, for part B")).toBeVisible();
  await expectAccessible(page, "Issue a passport");
  await expect(button(page, "Issue passport")).toBeDisabled();
  await button(page, "Cancel").click();

  // A received passport, copied directly from the supplier's label.
  await expect(
    page.getByText("No received passports have been recorded"),
  ).toBeVisible();
  await button(page, "Add a received passport").click();
  await expect(page.getByLabel("A: Botanical name")).toHaveValue(
    "Lavandula angustifolia",
  );
  await expect(page.getByLabel("D: Origin (from label)")).toHaveValue("");
  await expect(
    page.getByText(
      "Tick the box above to confirm you copied this from the supplier's plant passport label before saving.",
    ),
  ).toBeVisible();
  await expect(button(page, "Save passport")).toBeDisabled();
  await expectAccessible(page, "Received passport form");
  await page.getByLabel("B: Registration number (from label)").fill("12345");
  await page.getByLabel("C: Traceability code").fill("LOT-77");
  await page.getByLabel("D: Origin (from label)").fill("GB");
  await page
    .getByLabel("I copied this from the supplier's plant passport label")
    .check();
  await button(page, "Save passport").click();
  await expect(page.locator(".passport", { hasText: "12345" })).toBeVisible();
  await expect(page.getByText("potted on since")).toBeVisible();
  await button(page, "Used up").click();
  await expect(
    page.locator(".passport strong", { hasText: "Used up" }),
  ).toBeVisible();
  await expectAccessible(page, "Passports");
  await goBack(page);
  await goBack(page);

  // An unknown label says so and goes back to scanning.
  await scan("NOPE");
  await expect(page.getByRole("alert")).toContainText(
    "No tray or pot has the label NOPE",
  );
  await expectAccessible(page, "Unknown label");

  // Bench stations show the full list so older work can be repeated in one press.
  const repeatSowing = page
    .locator(".home-recent .recent", {
      hasText: "Sowed 40 Lavender 'Munstead'",
    })
    .getByRole("button", { name: "Do it again" });
  await expect(repeatSowing).toBeVisible();
  await expect(button(page, "Show more recent work")).toHaveCount(0);
  await repeatSowing.click();
  await expect(page.getByRole("status")).toContainText("Again: Sowed 40");
  const repeated = /Label: (C\d+)/.exec(
    await page.getByRole("status").innerText(),
  )![1];
  expect(repeated).not.toBe(label);

  // Marking a tray ready moves it along in the production view.
  await scan(label);
  await openTrayAction(page, "Ready");
  await expect(page.getByRole("status")).toContainText(`${label} marked ready`);
  await button(page, "Production").click();
  await expect(page.getByRole("heading", { name: "Production" })).toBeVisible();
  await page
    .locator("main")
    .getByRole("button", { name: "More", exact: true })
    .click();
  await page.getByRole("button", { name: "Trays & bulk work" }).click();
  const trayRow = page.locator(".production-row", { hasText: label });
  await expect(trayRow).toContainText("Ready");
  await expectAccessible(page, "Production");
  const traysFilters = page.getByRole("button", { name: /^Filters/ });
  if (await traysFilters.isVisible()) await traysFilters.click();
  await page.locator(".chips button", { hasText: "Sown" }).click();
  await expect(trayRow).toHaveCount(0);
  await page.locator(".chips button", { hasText: "Ready" }).click();
  await trayRow.click();
  await expect(page.getByRole("heading", { name: label })).toBeVisible();
  await goBack(page);
  await expect(
    page.getByRole("heading", { name: "Trays & bulk work" }),
  ).toBeVisible();
  await button(page, "Back to Production").click();
  await button(page, "Back").click();

  // A plant not on any list can be added by hand, in the same steps.
  await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
  await page.getByLabel("What are you planting?").fill("Cosmos");
  await button(page, "Not listed? Add it by hand").click();
  await expect(page.getByLabel("Common name")).toHaveValue("Cosmos");
  await expectAccessible(page, "New batch by hand");
  await button(page, "Next").click();
  await button(page, "Next").click();
  await button(page, "Next").click();
  await button(page, "Skip photos").click();
  await button(page, "Next").click();
  await button(page, "Start batch").click();
  await expect(page.getByRole("status")).toContainText("Started 1 Cosmos");

  // On someone's own phone with no signal: the app still opens and work waits to send.
  await phonePage.evaluate(() => navigator.serviceWorker.ready);
  await phonePage.goto("/");
  await expect(
    phonePage.getByRole("heading", { name: "Hello, Alex Moss" }),
  ).toBeVisible();
  await phonePage.waitForFunction(() =>
    (localStorage.getItem("hortiplanner.containers") ?? "").includes("C"),
  );

  // On a personal phone the same worker can expand and collapse the recent list.
  const phoneEntries = phonePage.locator(".home-recent .recent");
  const showAll = button(phonePage, "Show more recent work");
  await expect(showAll).toBeVisible();
  // A phone shows only the last thing done, and the last that can be done again when that's something else.
  await expect(phoneEntries.nth(2)).toHaveCount(0);
  await showAll.click();
  await expect(phoneEntries.nth(3)).toBeVisible();
  await button(phonePage, "Show fewer entries").click();
  await expect(phoneEntries.nth(2)).toHaveCount(0);

  await phone.setOffline(true);
  await phonePage.reload();
  await expect(
    phonePage.getByRole("heading", { name: "Hello, Alex Moss" }),
  ).toBeVisible();
  await expect(phonePage.getByTestId("offline")).toBeVisible();
  await expectAccessible(phonePage, "Offline");

  await phonePage.getByLabel("Scan a label").fill(label);
  await phonePage.getByLabel("Scan a label").press("Enter");
  await expect(phonePage.getByRole("heading", { level: 1 })).toContainText(
    /Lavender 'Munstead'.*\b25\b/,
  );
  await openTrayAction(phonePage, "Lost");
  await button(phonePage, "Pest").click();
  await expect(phonePage.getByRole("status")).toContainText(
    "Saved on this device",
  );
  await expect(phonePage.getByTestId("waiting")).toContainText(
    "1 thing is waiting",
  );
  await expectAccessible(phonePage, "Work waiting");

  // Waiting work survives the app being closed and opened again.
  await phonePage.reload();
  await expect(phonePage.getByTestId("waiting")).toContainText(
    "1 thing is waiting",
  );

  // Back in signal, it sends by itself.
  await phone.setOffline(false);
  await expect(phonePage.getByTestId("waiting")).toHaveCount(0, {
    timeout: 40_000,
  });
  await phonePage.getByLabel("Scan a label").fill(label);
  await phonePage.getByLabel("Scan a label").press("Enter");
  await expect(phonePage.getByRole("heading", { level: 1 })).toContainText(
    /Lavender 'Munstead'.*\b24\b/,
  );
  await phone.close();

  // Finishing returns to the name list, not to sign-in.
  await button(page, "Sign out").click();
  await expect(
    page.getByRole("heading", { name: "Who's working?" }),
  ).toBeVisible();
  await expectAccessible(page, "Bench station names again");
});
