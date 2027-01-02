import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const port = 5193;
const databasePort = 55437;
// WebKit requires HTTPS for the app's secure sign-in cookie, even on localhost.
const layoutWebkit = process.env.E2E_LAYOUT === "webkit";
const origin = `${layoutWebkit ? "https" : "http"}://localhost:${port}`;
const postgres =
  "postgres:18.6-alpine@sha256:123b17998ccaf47e53b502e8c6a1e79afd8f579c6f3eec83c563da026f957395";
const webkitConnection = process.env.PW_WEBKIT_WS
  ? { connectOptions: { wsEndpoint: process.env.PW_WEBKIT_WS } }
  : {};

// Runs the real application and a throwaway database. http://localhost counts as secure for passkeys.
export default defineConfig({
  testDir: "e2e",
  // The layout check needs example data, which the rest must not have: it runs on its own, with npm run e2e:layout.
  testIgnore: process.env.E2E_LAYOUT ? [] : /layout\.spec\.ts$/,
  workers: 1,
  forbidOnly: !!process.env.CI,
  // One long story that grows with Hortiplanner, including a phone waiting for its signal back.
  timeout: 120_000,
  use: {
    baseURL: origin,
    ignoreHTTPSErrors: layoutWebkit,
    // A button that never appears fails here, rather than using up the whole of a long story's time.
    actionTimeout: 60_000,
    // Forms slide in by a few pixels, so on a slow machine two boxes measured one after the other seem out of line.
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    {
      // The whole story, phone-sized. Passkeys use Chromium's virtual authenticator, so this one runs in Chromium.
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 900 },
      },
    },
    {
      // Staff mostly use iPhones: the phone screens again in Safari's engine, at an iPhone's size and touch. Where
      // WebKit can't run locally, PW_WEBKIT_WS points at a Playwright server in its official Docker image.
      name: "iphone",
      testMatch: /(iphone|ask|ask-panel|review-phone|tune)\.spec\.ts$/,
      use: {
        ...devices["iPhone 15"],
        // The app's service worker would answer before the tests' stand-in server could.
        serviceWorkers: "block",
        ...webkitConnection,
      },
    },
    ...(layoutWebkit
      ? [
          {
            name: "layout-webkit",
            testMatch: /layout\.spec\.ts$/,
            use: {
              ...devices["Desktop Safari"],
              ...webkitConnection,
              // The app runs on HTTPS with a local development certificate.
              serviceWorkers: "block",
            },
          },
        ]
      : []),
  ],
  webServer: [
    {
      command: `docker run --rm -e POSTGRES_PASSWORD=e2e -p ${databasePort}:5432 ${postgres}`,
      port: databasePort,
      timeout: 180_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
    },
    {
      command:
        "dotnet run --project ../src/Hortiplanner.Api --configuration Release --no-build --no-launch-profile",
      url: `${origin}/api/health`,
      ignoreHTTPSErrors: layoutWebkit,
      timeout: 240_000,
      env: {
        ASPNETCORE_URLS: origin,
        ASPNETCORE_WEBROOT: resolve("dist"),
        ConnectionStrings__Hortiplanner: `Host=localhost;Port=${databasePort};Username=postgres;Password=e2e;Database=postgres`,
        Passkeys__ServerDomain: "localhost",
        Passkeys__Origin: origin,
        Setup__Token: "e2e-setup-code",
        Species__Online: process.env.E2E_SPECIES_ONLINE ?? "false",
        Demo__Enabled: process.env.E2E_LAYOUT ? "true" : "false",
      },
    },
  ],
});
