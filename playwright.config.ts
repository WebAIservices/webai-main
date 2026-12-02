import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    // Uses the locally installed Chrome; in CI run `npx playwright install chromium` and drop `channel`.
    channel: process.env.CI ? undefined : "chrome",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, channel: process.env.CI ? undefined : "chrome" },
      testIgnore: /responsive\.spec\.ts/,
    },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" }, testMatch: /responsive\.spec\.ts/ },
  ],
  // Frontend and backend run as separate processes (frontend and backend).
  webServer: process.env.BASE_URL
    ? undefined
    : [
        { command: "npm run dev -w @agency/backend", url: "http://localhost:4000/health", reuseExistingServer: true, timeout: 60_000 },
        { command: "npm run dev -w @agency/frontend", url: baseURL, reuseExistingServer: true, timeout: 180_000 },
      ],
});
