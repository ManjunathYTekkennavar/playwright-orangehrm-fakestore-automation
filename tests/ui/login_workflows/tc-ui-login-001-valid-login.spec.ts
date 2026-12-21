import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_001 - successful login with valid credentials @web @e2e @critical', async ({
    page,
    loginPage,
    dashboardPage,
  }) => {
    await severity('critical');
    await feature('Authentication');
    await story('Successful UI login');

    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password) {
      throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set');
    }

    await test.step('Open the OrangeHRM login page', async () => {
      await loginPage.goto();
      await expect(loginPage.usernameInput).toBeVisible();
    });

    await test.step('Enter valid credentials and click Login', async () => {
      await loginPage.login(username, password);
    });

    await test.step('Verify the Dashboard page is displayed', async () => {
      await page.waitForURL('**/dashboard/index');
      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(page.locator('.oxd-loading-spinner')).toBeHidden();
      await expect(dashboardPage.heading).toHaveText('Dashboard');
      await expect(dashboardPage.userDropdown).toBeVisible();
    });
  });
});
