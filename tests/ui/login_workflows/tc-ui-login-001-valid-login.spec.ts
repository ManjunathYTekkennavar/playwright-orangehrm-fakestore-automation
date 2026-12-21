import { severity, feature, story } from 'allure-js-commons';
import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_001 - successful login with valid credentials @web @e2e', async ({
    loginPage,
    dashboardPage,
  }) => {
    await severity('critical');
    await feature('Authentication');
    await story('Successful UI login');

    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    expect(username, 'ADMIN_USERNAME must be configured').toBeTruthy();
    expect(password, 'ADMIN_PASSWORD must be configured').toBeTruthy();

    await loginPage.goto();
    await loginPage.login(
      username!,
      password!
    );

    await expect(loginPage.page).toHaveURL(/\/dashboard\/index/);
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.userDropdown).toBeVisible();
  });
});
