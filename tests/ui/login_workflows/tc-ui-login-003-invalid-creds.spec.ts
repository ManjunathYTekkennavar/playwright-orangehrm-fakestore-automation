import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_003 - invalid credentials shows error banner @web @e2e @negative', async ({
    page,
    loginPage,
  }) => {
    await severity('normal');
    await feature('Authentication');
    await story('Login form validation');

    const invalidUsername = 'InvalidUser';
    const invalidPassword = 'wrongpassword';

    await test.step('Open the OrangeHRM login page', async () => {
      await loginPage.goto();
      await expect(loginPage.usernameInput).toBeVisible();
    });

    await test.step('Enter invalid username and password', async () => {
      await loginPage.usernameInput.fill(invalidUsername);
      await loginPage.passwordInput.fill(invalidPassword);
    });

    await test.step('Click the Login button', async () => {
      await loginPage.loginButton.click();
    });

    await test.step('Verify Invalid credentials error banner appears', async () => {
      await expect(loginPage.alertMessage).toBeVisible({ timeout: 10000 });
      await expect(loginPage.alertMessage).toContainText('Invalid credentials');
    });

    await test.step('Verify URL remains on login page', async () => {
      await expect(page).toHaveURL(/\/auth\/login/);
    });

    await test.step('Verify dashboard is not loaded', async () => {
      await expect(page).not.toHaveURL(/\/dashboard/);
    });
  });
});
