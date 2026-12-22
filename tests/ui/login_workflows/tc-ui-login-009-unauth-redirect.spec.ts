import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  // Ensure this test uses a fresh browser context with no stored session
  test.use({ storageState: { cookies: [], origins: [] } });

  test('TC_UI_LOGIN_009 - Unauthenticated direct URL access redirects to login @web @e2e @session', async ({
    page,
    loginPage,
  }) => {
    await severity('critical');
    await feature('Authentication');
    await story('Session validation');

    const baseUrl = process.env.WEB_APP_URL;
    if (!baseUrl) {
      throw new Error('WEB_APP_URL must be set');
    }
    // Construct dashboard URL from the login URL
    const dashboardUrl = baseUrl.replace('/auth/login', '/dashboard/index');

    await test.step('Navigate directly to Dashboard URL without authentication', async () => {
      await page.goto(dashboardUrl, { waitUntil: 'domcontentloaded' });
    });

    await test.step('Wait for page to finish loading', async () => {
      // Wait for the redirect to the login page and for the form to render
      await page.waitForURL('**/auth/login', { timeout: 15000 });
      await loginPage.usernameInput.waitFor({ state: 'visible', timeout: 15000 });
    });

    await test.step('Verify redirect to login page', async () => {
      await expect(page).toHaveURL(/\/auth\/login/);
    });

    await test.step('Verify login form is displayed', async () => {
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
    });

    await test.step('Verify Dashboard is not accessible', async () => {
      // Dashboard heading should not be visible
      const dashboardHeading = page.locator('h6.oxd-text', { hasText: 'Dashboard' });
      await expect(dashboardHeading).toHaveCount(0);

      // User dropdown should not be present (indicates not logged in)
      await expect(page.locator('.oxd-userdropdown-tab')).toHaveCount(0);
    });
  });
});
