import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/pageFixtures';

test.describe('OrangeHRM Login', () => {
  test('TC_UI_LOGIN_004 - valid username with wrong password shows error @web @e2e @negative', async ({
    page,
    loginPage,
  }) => {
    await severity('normal');
    await feature('Authentication');
    await story('Login form validation');

    const validUsername = process.env.ADMIN_USERNAME;
    if (!validUsername) {
      throw new Error('ADMIN_USERNAME must be set');
    }
    const wrongPassword = 'wrongpassword123';

    await test.step('Open the OrangeHRM login page', async () => {
      await loginPage.goto();
      await expect(loginPage.usernameInput).toBeVisible();
    });

    await test.step('Enter valid username and incorrect password', async () => {
      await loginPage.usernameInput.fill(validUsername);
      await loginPage.passwordInput.fill(wrongPassword);
    });

    await test.step('Click the Login button', async () => {
      await loginPage.loginButton.click();
      // Wait for the validation navigation to complete and return to login page
      await page.waitForURL(/\/auth\/login/, { timeout: 15000 });
    });

    await test.step('Verify Invalid credentials error banner appears', async () => {
      await expect(loginPage.alertMessage).toBeVisible({ timeout: 15000 });
      await expect(loginPage.alertMessage).toContainText('Invalid credentials');
    });

    await test.step('Verify error message does not reveal which field is wrong', async () => {
      // The error should be generic "Invalid credentials" - not specific to password
      const alertText = await loginPage.alertMessage.innerText();
      expect(alertText).not.toContain('password');
      expect(alertText).not.toContain('Password');
      expect(alertText).not.toContain('username');
      expect(alertText).not.toContain('Username');
    });

    await test.step('Verify URL remains on login page', async () => {
      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(page).not.toHaveURL(/\/dashboard/);
    });
  });
});
