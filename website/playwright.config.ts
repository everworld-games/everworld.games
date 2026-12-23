import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  outputDir: process.env.EVERWORLD_TEST_OUTPUT_DIR || "test-results",
  fullyParallel: false,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: process.env.EVERWORLD_TEST_REPORT_DIR || "playwright-report" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:4321/",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 1000 },
      },
    },
    { name: "mobile", use: { ...devices["Pixel 7"], browserName: "chromium" } },
  ],
  webServer: {
    command: "npx astro preview --host 127.0.0.1 --port 4321 --ignore-lock",
    url: "http://127.0.0.1:4321/en/",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
