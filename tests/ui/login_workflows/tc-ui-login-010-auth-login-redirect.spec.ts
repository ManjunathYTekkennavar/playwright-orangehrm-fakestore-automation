import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_010 - Authenticated user navigating to login URL redirects to dashboard @web @e2e @session', async ({
    page,
    loginPage,
    dashboardPage,
  }) => {
    await severity('normal');
    await feature('Authentication');
    await story('Session validation');

    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    const loginUrl = process.env.WEB_APP_URL;
    if (!username || !password || !loginUrl) {
      throw new Error('ADMIN_USERNAME, ADMIN_PASSWORD and WEB_APP_URL must be set');
    }

    await test.step('Login and verify Dashboard is displayed', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await page.waitForURL('**/dashboard/index', { timeout: 15000 });
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
      await expect(dashboardPage.heading).toHaveText('Dashboard');
    });

    await test.step('Navigate directly to login page URL while authenticated', async () => {
      await page.goto(loginUrl, { waitUntil: 'domcontentloaded' });
    });

    await test.step('Wait for page to finish loading', async () => {
      // Dashboard widgets keep polling the API, so 'networkidle' is unreliable.
      // Wait for the redirect URL and the spinner instead.
      await page.waitForURL('**/dashboard/index', { timeout: 15000 });
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
    });

    await test.step('Verify redirect back to Dashboard', async () => {
      await expect(page).toHaveURL(/\/dashboard\/index/);
    });

    await test.step('Verify Dashboard is displayed', async () => {
      await expect(dashboardPage.heading).toHaveText('Dashboard');
      await expect(dashboardPage.userDropdown).toBeVisible();
    });

    await test.step('Verify login form is not shown', async () => {
      // Login form fields should not be visible
      await expect(loginPage.usernameInput).toHaveCount(0);
      await expect(loginPage.passwordInput).toHaveCount(0);
    });
  });
});
