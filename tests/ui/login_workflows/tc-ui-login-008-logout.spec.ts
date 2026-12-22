import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_008 - Logout clears session and redirects to login @web @e2e @functional', async ({
    page,
    loginPage,
    dashboardPage,
  }) => {
    await severity('critical');
    await feature('Authentication');
    await story('Logout');

    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password) {
      throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set');
    }

    await test.step('Login and verify Dashboard is displayed', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await page.waitForURL('**/dashboard/index', { timeout: 15000 });
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
      await expect(dashboardPage.heading).toHaveText('Dashboard');
      await expect(dashboardPage.userDropdown).toBeVisible();
    });

    await test.step('Click user profile dropdown in top-right header', async () => {
      await dashboardPage.userDropdown.click();
      // Wait for dropdown menu to appear
      const dropdownMenu = page.locator('.oxd-dropdown-menu');
      await expect(dropdownMenu).toBeVisible({ timeout: 5000 });
    });

    await test.step('Click Logout from dropdown menu', async () => {
      await page.getByRole('menuitem', { name: 'Logout' }).click();
    });

    await test.step('Verify redirect to login page', async () => {
      await page.waitForURL('**/auth/login', { timeout: 15000 });
      await expect(page).toHaveURL(/\/auth\/login/);
    });

    await test.step('Verify login form is visible', async () => {
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
    });

    await test.step('Verify user dropdown is no longer present', async () => {
      // The user dropdown should not be in the DOM after logout
      await expect(page.locator('.oxd-userdropdown-tab')).toHaveCount(0);
    });
  });
});
