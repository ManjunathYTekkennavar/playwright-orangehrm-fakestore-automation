import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_005 - Enter key submits the login form @web @e2e @functional', async ({
    page,
    loginPage,
    dashboardPage,
  }) => {
    await severity('normal');
    await feature('Authentication');
    await story('Keyboard accessibility');

    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password) {
      throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set');
    }

    await test.step('Open the OrangeHRM login page', async () => {
      await loginPage.goto();
      await expect(loginPage.usernameInput).toBeVisible();
    });

    await test.step('Enter valid username', async () => {
      await loginPage.usernameInput.fill(username);
    });

    await test.step('Enter valid password', async () => {
      await loginPage.passwordInput.fill(password);
    });

    await test.step('Press Enter key while focused on Password field', async () => {
      // Ensure focus is on password field and press Enter (not clicking the button)
      await loginPage.passwordInput.press('Enter');
    });

    await test.step('Verify Dashboard page loads', async () => {
      await page.waitForURL('**/dashboard/index', { timeout: 15000 });
      await expect(page).toHaveURL(/\/dashboard\/index/);
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
      await expect(dashboardPage.heading).toHaveText('Dashboard');
      await expect(dashboardPage.userDropdown).toBeVisible();
    });
  });
});
