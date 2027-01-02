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

// The test browsers hide their scrollbars, but Chrome still keeps the space for them that the page asks for. A real
// browser with hidden scrollbars doesn't, so that space is given back here. Otherwise every check that a page doesn't
// scroll sideways would let 15px through. layout.spec.ts checks the real thing in a browser that shows its scrollbars.
function giveScrollbarSpaceBack() {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(":root { scrollbar-gutter: auto !important; }");
  document.adoptedStyleSheets.push(sheet);
}

// Every test fails if the page throws an error nobody caught, even when the screen still looks right.
export const test = base.extend<{
  hiddenScrollbars: void;
  pageErrors: void;
}>({
  hiddenScrollbars: [
    async ({ context }, use) => {
      await context.addInitScript(giveScrollbarSpaceBack);
      await use();
    },
    { auto: true },
  ],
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
