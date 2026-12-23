import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';

test.describe('OrangeHRM Admin', () => {
  // Leaves room for a navigation retry (up to 50s) on the slow shared demo.
  test.describe.configure({ timeout: 120_000 });

  test('TC_UI_ADMIN_004 - add user role and status dropdowns list the expected options @web @e2e', async ({
    dashboardPage,
    userManagementPage,
    addUserPage,
  }) => {
    await severity('normal');
    await feature('Admin');
    await story('Add user form options');

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    await test.step('Open the Add User page', async () => {
      await userManagementPage.openFromMenu();
      await userManagementPage.clickAdd();
      await addUserPage.waitForLoaded();
    });

    await test.step('Open the User Role dropdown and check its options', async () => {
      await addUserPage.openDropdown('User Role');
      // Exact list and order, so an extra or missing role also fails the test.
      await expect(addUserPage.dropdownOptions).toHaveText(['-- Select --', 'Admin', 'ESS']);
    });

    await test.step('Close the User Role dropdown', async () => {
      await addUserPage.closeDropdown();
      await expect(addUserPage.dropdownValue('User Role')).toHaveText('-- Select --');
    });

    await test.step('Open the Status dropdown and check its options', async () => {
      await addUserPage.openDropdown('Status');
      await expect(addUserPage.dropdownOptions).toHaveText(['-- Select --', 'Enabled', 'Disabled']);
    });

    await test.step('Close the Status dropdown', async () => {
      await addUserPage.closeDropdown();
      await expect(addUserPage.dropdownValue('Status')).toHaveText('-- Select --');
    });
  });
});
