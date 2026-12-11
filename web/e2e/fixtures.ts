import { expect, test as base } from "@playwright/test";

// Opening another page cancels what the last one was still loading. The app copes with that, but WebKit also logs it as
// an access control error, which Playwright reports as if the page had thrown it. The app's own address is never
// refused for access control, so for that address it can only mean a cancelled request.
function isCancelledByLeaving(error: Error, baseURL: string | undefined) {
  // Playwright splits the message at its first colon, inside the address, so only the stack's first line has it whole.
  const text = error.stack?.split("\n")[0] ?? "";
  return (
    baseURL !== undefined &&
    text.startsWith(`Fetch API cannot load ${new URL(baseURL).origin}/`) &&
    text.endsWith(" due to access control checks.")
  );
}

// Every test fails if the page throws an error nobody caught, even when the screen still looks right.
export const test = base.extend<{ pageErrors: void }>({
  pageErrors: [
    async ({ page, baseURL }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => {
        if (!isCancelledByLeaving(error, baseURL)) errors.push(error.message);
      });
      await use();
      expect(errors, "errors thrown in the page").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
