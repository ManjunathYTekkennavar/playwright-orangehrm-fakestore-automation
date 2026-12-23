import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';
import { Helper } from '../../../utils/helper';

test.describe('OrangeHRM Admin', () => {
  // Leaves room for a navigation retry (up to 50s) on the slow shared demo.
  test.describe.configure({ timeout: 120_000 });

  test('TC_UI_ADMIN_001 - search system user by username filters the table @web @e2e', async ({
    page,
    dashboardPage,
    userManagementPage,
  }) => {
    await severity('normal');
    await feature('Admin');
    await story('Search system users');

    const username = Helper.requireEnv('ADMIN_USERNAME');

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    await test.step('Navigate to Admin > User Management > System Users', async () => {
      await userManagementPage.openFromMenu();
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
      await expect(userManagementPage.heading).toBeVisible();
    });

    await test.step('Enter the username and click Search', async () => {
      await userManagementPage.searchByUsername(username);
    });

    await test.step('Verify exactly one record is found', async () => {
      await expect(userManagementPage.recordCount).toHaveText('(1) Record Found');
      await expect(userManagementPage.tableRows).toHaveCount(1);
    });

    await test.step('Verify the row shows the expected user details', async () => {
      const row = userManagementPage.rowByUsername(username);
      await expect(row).toHaveCount(1);

      // The login is case-insensitive, so ADMIN_USERNAME may differ in case from the stored name.
      await expect(await userManagementPage.cellInRow(row, 'Username'))
        .toHaveText(username, { ignoreCase: true });
      await expect(await userManagementPage.cellInRow(row, 'User Role')).toHaveText('Admin');
      await expect(await userManagementPage.cellInRow(row, 'Status')).toHaveText('Enabled');

      // Other demo users rename the Admin account's linked employee, so assert presence only.
      await expect(await userManagementPage.cellInRow(row, 'Employee Name')).toHaveText(/\S/);
    });
  });
});
