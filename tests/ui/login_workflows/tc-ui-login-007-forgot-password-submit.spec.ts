import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  /**
   * TC_LOGIN_007 - Forgot password submit with username shows confirmation
   *
   * WARNING: This test is SKIPPED by default because submitting the forgot
   * password form triggers a real server-side email on the shared demo.
   * See: .kiro/steering/orangehrm/19-testing-guidelines.md
   *
   * To run this test locally against a private instance where email
   * side effects are acceptable, remove the .skip modifier.
   */
  test.skip('TC_UI_LOGIN_007 - Forgot password submit shows confirmation @web @functional @destructive', async ({
    page,
    loginPage,
  }) => {
    await severity('normal');
    await feature('Authentication');
    await story('Password recovery');

    const validUsername = process.env.ADMIN_USERNAME;
    if (!validUsername) {
      throw new Error('ADMIN_USERNAME must be set');
    }

    await test.step('Open the OrangeHRM login page', async () => {
      await loginPage.goto();
      await expect(loginPage.usernameInput).toBeVisible();
    });

    await test.step('Click the Forgot your password? link', async () => {
      await page.getByText('Forgot your password?').click();
      await page.waitForURL('**/auth/requestPasswordResetCode', { timeout: 15000 });
    });

    await test.step('Enter valid username on Reset Password page', async () => {
      const resetUsernameInput = page.locator('input[name="username"]');
      await expect(resetUsernameInput).toBeVisible();
      await resetUsernameInput.fill(validUsername);
    });

    await test.step('Click Reset Password button and wait for loading', async () => {
      const resetButton = page.getByRole('button', { name: 'Reset Password' });
      await resetButton.click();

      // Wait for any form loader to complete
      const formLoader = page.locator('.oxd-form-loader');
      if (await formLoader.isVisible()) {
        await formLoader.waitFor({ state: 'hidden', timeout: 15000 });
      }
    });

    await test.step('Verify password reset confirmation is displayed', async () => {
      // The confirmation page should show a success message
      // Look for confirmation heading or success text
      const confirmationHeading = page.locator('h6.oxd-text');
      await expect(confirmationHeading).toBeVisible({ timeout: 15000 });

      // Verify success state - either a success message or confirmation page
      const pageContent = page.locator('.orangehrm-forgot-password-container, .oxd-form');
      await expect(pageContent).toBeVisible();

      // Verify no error state (no 404, no server error, no crash)
      await expect(page).not.toHaveURL(/404/);
      await expect(page).not.toHaveURL(/error/);

      // Check for success indicator text
      const bodyText = await page.locator('body').innerText();
      const hasSuccessIndicator =
        bodyText.toLowerCase().includes('successfully') ||
        bodyText.toLowerCase().includes('reset password link sent') ||
        bodyText.toLowerCase().includes('check your email') ||
        bodyText.includes('Reset Password link sent');

      expect(
        hasSuccessIndicator,
        'Expected confirmation message indicating success'
      ).toBeTruthy();
    });
  });
});
