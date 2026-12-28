import { expect, test } from "./fixtures";

const LANGUAGES = [
  { code: "de", name: "Deutsch", account: "Mein Konto" },
  { code: "es", name: "Español", account: "Mi cuenta" },
  {
    code: "fr",
    name: "Français",
    account: "Mon compte",
  },
  { code: "it", name: "Italiano", account: "Il mio account" },
  { code: "ja", name: "日本語", account: "マイアカウント" },
  { code: "pl", name: "Polski", account: "Moje konto" },
  {
    code: "pt",
    name: "Português",
    account: "A minha conta",
  },
  { code: "ru", name: "Русский", account: "Мой аккаунт" },
  {
    code: "vi",
    name: "Tiếng Việt",
    account: "Tài khoản của tôi",
  },
  { code: "zh", name: "简体中文", account: "我的账号" },
] as const;

/** A pretend nursery, signed out until `signedIn` is turned on. It keeps the languages the app asked for. */
async function pretend(page: import("@playwright/test").Page) {
  const state = { signedIn: false, asked: new Set<string>() };
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    state.asked.add(request.headers()["accept-language"] ?? "");
    if (pathname === "/api/account/me") {
      await (state.signedIn
        ? route.fulfill({
            json: {
              id: "owner",
              name: "Sam Fielding",
              isOwner: true,
              isTeam: false,
            },
          })
        : route.fulfill({ status: 401, json: {} }));
      return;
    }
    const data: Record<string, unknown> = {
      "/api/account/people": [{ id: "owner", name: "Sam Fielding" }],
      "/api/account/sign-in-mode": { nameOnly: false },
      "/api/account/sign-in/team": undefined,
      "/api/account/settings": {
        hasPassword: true,
        hasPasskey: false,
        hasPin: false,
        nameOnly: false,
        hasTune: false,
        tuneOn: false,
        externalSignInName: null,
        hasExternalLogin: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/attention": { total: 0, groups: [] },
      "/api/features": [],
    };
    if (pathname === "/api/account/sign-in/team") {
      await route.fulfill({ status: 401, json: {} });
      return;
    }
    const body = data[pathname];
    await route.fulfill({ json: body !== undefined ? body : [] });
  });
  return state;
}

const fits = (page: import("@playwright/test").Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  );

test("every language can be chosen before signing in, and is remembered", async ({
  page,
}) => {
  await pretend(page);
  await page.goto("/");
  const picker = page.locator(".language-picker-compact select");
  await expect(picker).toHaveValue("en");
  await expect(picker.locator("option")).toHaveText([
    "English",
    ...LANGUAGES.map((language) => language.name),
  ]);

  for (const language of LANGUAGES) {
    await picker.selectOption(language.code);
    await expect(page.locator("html")).toHaveAttribute(
      "lang",
      new RegExp(`^${language.code}`),
    );
    await expect(
      page.getByText("Who's signing in?", { exact: true }),
      language.name,
    ).toHaveCount(0);
    expect(await fits(page), language.name).toBe(true);
  }

  await page.reload();
  await expect(picker).toHaveValue("zh");
});

test("My account changes the language of the screens and of what the server says", async ({
  page,
}) => {
  const nursery = await pretend(page);
  nursery.signedIn = true;
  await page.goto("/");
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Settings" })
    .click();
  await page.getByRole("button", { name: "My account" }).click();
  const picker = page.locator(".language-picker-section select");

  for (const language of LANGUAGES) {
    await picker.selectOption(language.code);
    await expect(
      page.getByRole("heading", { name: language.account }).first(),
    ).toBeVisible();
    expect(await fits(page), language.name).toBe(true);
  }

  nursery.asked.clear();
  await page.reload();
  await expect(page.locator(".bottom-nav")).toContainText("设置");
  expect([...nursery.asked]).toEqual(["zh-Hans"]);

  // Back to English from a language somebody else left it in.
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "设置" })
    .click();
  await page.getByRole("button", { name: "我的账号" }).click();
  await picker.selectOption("en");
  await expect(
    page.getByRole("heading", { name: "My account" }).first(),
  ).toBeVisible();
});
