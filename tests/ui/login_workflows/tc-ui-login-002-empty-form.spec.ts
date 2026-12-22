import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_002 - empty form submission shows Required errors @web @e2e @negative', async ({
    page,
    loginPage,
  }) => {
    await severity('normal');
    await feature('Authentication');
    await story('Login form validation');

    await test.step('Open the OrangeHRM login page', async () => {
      await loginPage.goto();
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
    });

    await test.step('Leave both fields blank and click Login', async () => {
      // Ensure fields are empty
      await expect(loginPage.usernameInput).toHaveValue('');
      await expect(loginPage.passwordInput).toHaveValue('');
      await loginPage.loginButton.click();
    });

    await test.step('Verify Required error under Username field', async () => {
      await expect(loginPage.usernameError).toBeVisible({ timeout: 5000 });
      await expect(loginPage.usernameError).toHaveText('Required');
    });

    await test.step('Verify Required error under Password field', async () => {
      await expect(loginPage.passwordError).toBeVisible({ timeout: 5000 });
      await expect(loginPage.passwordError).toHaveText('Required');
    });

    await test.step('Verify URL remains on login page', async () => {
      await expect(page).toHaveURL(/\/auth\/login/);
    });
  });
});
