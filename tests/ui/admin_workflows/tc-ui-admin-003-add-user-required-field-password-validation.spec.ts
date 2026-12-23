import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';
import { RandomDataUtil } from '../../../utils/dataGenerator';

test.describe('OrangeHRM Admin', () => {
  // Leaves room for a navigation retry (up to 50s) on the slow shared demo.
  test.describe.configure({ timeout: 120_000 });

  test('TC_UI_ADMIN_003 - add user shows required and password mismatch errors @web @e2e', async ({
    page,
    dashboardPage,
    userManagementPage,
    addUserPage,
  }) => {
    await severity('normal');
    await feature('Admin');
    await story('Add user form validation');

    const newPassword = RandomDataUtil.getStrongPassword();
    const mismatchedPassword = RandomDataUtil.getStrongPassword();

    // Guard against a side effect on the shared demo: Save must not create a user.
    const createUserRequests: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes('/api/v2/admin/users')) {
        createUserRequests.push(request.url());
      }
    });

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    await test.step('Navigate to Admin > User Management > System Users', async () => {
      await userManagementPage.openFromMenu();
      await expect(userManagementPage.heading).toBeVisible();
    });

    await test.step('Click Add', async () => {
      await userManagementPage.clickAdd();
      await addUserPage.waitForLoaded();
    });

    await test.step('Enter a password and a different confirm password', async () => {
      await addUserPage.fillPassword(newPassword);
      await addUserPage.fillConfirmPassword(mismatchedPassword);
    });

    await test.step('Click Save', async () => {
      await addUserPage.clickSave();
    });

    await test.step('Verify Required errors on the empty fields', async () => {
      for (const label of ['User Role', 'Employee Name', 'Status', 'Username']) {
        await expect(addUserPage.fieldError(label), `${label} should show Required`).toHaveText('Required');
      }
    });

    await test.step('Verify the password fields show the mismatch error only', async () => {
      await expect(addUserPage.fieldError('Confirm Password')).toHaveText('Passwords do not match');
      // Password has a value, so it is not reported as Required.
      await expect(addUserPage.fieldError('Password')).toHaveCount(0);
    });

    await test.step('Verify the Add User page stays open and no user is created', async () => {
      await expect(page).toHaveURL(/\/admin\/saveSystemUser/);
      await expect(addUserPage.heading).toBeVisible();
      expect(createUserRequests, 'Save should not send a create-user request').toHaveLength(0);
    });
  });
});
