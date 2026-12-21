import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
export default defineConfig({
  timeout: 60_000,
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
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
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
    },
    {
      name: 'chromium',
      testMatch: '**/ui/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    // Cross-browser projects are intentionally disabled to match the Chromium-only
    // standard in .kiro/steering/orangehrm/00-project-standards.md. Re-enable these
    // deliberately together with a matching CI browser matrix when cross-browser
    // coverage is required.
    // {
    //   name: 'firefox',
    //   testMatch: '**/ui/**/*.spec.ts',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   testMatch: '**/ui/**/*.spec.ts',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
