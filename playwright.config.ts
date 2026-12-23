import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
export default defineConfig({
  globalSetup: './utils/globalSetup.ts',
  timeout: 60_000,
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  // One worker everywhere, not only in CI. The UI tests share one admin account
  // on a public demo, and parallel logins there time out. The API suite runs in
  // a few seconds serially, so it loses almost nothing.
  workers: 1,
  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report' }], // HTML Report
    ['./utils/CustomReporter.ts'], // Custom reporter
    ['allure-playwright', { outputFolder: 'allure-results' }],  // Allure Report
  ],
  expect: {
    timeout: 15_000,
  },
  use: {
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: process.env.CI ? true : false,
    viewport: { width: 1280, height: 720 }, // Set default viewport size for consistency
    ignoreHTTPSErrors: true, // Ignore SSL errors if necessary
    permissions: ['geolocation'], // Set necessary permissions for geolocation-based tests
  },
  projects: [
    {
      name: 'webkit',
      testMatch: '**/*.spec.ts',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
