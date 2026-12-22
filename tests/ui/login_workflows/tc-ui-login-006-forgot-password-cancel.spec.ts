import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_006 - Forgot password Cancel returns to login @web @e2e @functional', async ({
    page,
    loginPage,
  }) => {
    await severity('normal');
    await feature('Authentication');
    await story('Password recovery');

    await test.step('Open the OrangeHRM login page', async () => {
      await loginPage.goto();
      await expect(loginPage.usernameInput).toBeVisible();
    });

    await test.step('Click the Forgot your password? link', async () => {
      await page.getByText('Forgot your password?').click();
    });

    await test.step('Verify Reset Password page opens', async () => {
      await page.waitForURL('**/auth/requestPasswordResetCode', { timeout: 15000 });
      await expect(page).toHaveURL(/\/auth\/requestPasswordResetCode/);

      // Verify the reset form elements are visible
      const resetHeading = page.locator('h6.oxd-text');
      await expect(resetHeading).toContainText('Reset Password');

      // Verify Username field is present on reset page
      const usernameInput = page.locator('input[name="username"]');
      await expect(usernameInput).toBeVisible();

      // Verify Reset Password button is visible
      const resetButton = page.getByRole('button', { name: 'Reset Password' });
      await expect(resetButton).toBeVisible();
    });

    await test.step('Click the Cancel button', async () => {
      const cancelButton = page.getByRole('button', { name: 'Cancel' });
      await expect(cancelButton).toBeVisible();
      await cancelButton.click();
    });

    await test.step('Verify user returns to login page', async () => {
      await page.waitForURL('**/auth/login', { timeout: 15000 });
      await expect(page).toHaveURL(/\/auth\/login/);

      // Verify both login form fields are visible
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
    });
  });
});
