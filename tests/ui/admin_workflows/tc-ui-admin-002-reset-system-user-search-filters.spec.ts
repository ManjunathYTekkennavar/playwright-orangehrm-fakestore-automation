import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';
import { Helper } from '../../../utils/helper';

test.describe('OrangeHRM Admin', () => {
  // Leaves room for a navigation retry (up to 50s) on the slow shared demo.
  test.describe.configure({ timeout: 120_000 });

  test('TC_UI_ADMIN_002 - reset clears system user search filters and restores the list @web @e2e', async ({
    dashboardPage,
    userManagementPage,
  }) => {
    await severity('normal');
    await feature('Admin');
    await story('Reset system user search filters');

    const username = Helper.requireEnv('ADMIN_USERNAME');

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    await test.step('Navigate to Admin > User Management > System Users', async () => {
      await userManagementPage.openFromMenu();
      await expect(userManagementPage.heading).toBeVisible();
    });

    await test.step('Enter the username and set the role and status filters', async () => {
      await userManagementPage.usernameInput.fill(username);
      // The dropdowns are set so the Reset check proves they change back to "-- Select --".
      await userManagementPage.selectFilter('User Role', 'Admin');
      await userManagementPage.selectFilter('Status', 'Enabled');
      await expect(userManagementPage.filterDropdownValue('User Role')).toHaveText('Admin');
      await expect(userManagementPage.filterDropdownValue('Status')).toHaveText('Enabled');
    });

    await test.step('Click Search and confirm the table is filtered', async () => {
      await userManagementPage.search();
      await expect(userManagementPage.recordCount).toHaveText('(1) Record Found');
      await expect(userManagementPage.tableRows).toHaveCount(1);
    });

    const resetResult = await test.step('Click Reset', () => userManagementPage.reset());

    await test.step('Verify every search filter is cleared', async () => {
      await expect(userManagementPage.usernameInput).toHaveValue('');
      await expect(userManagementPage.employeeNameInput).toHaveValue('');
      await expect(userManagementPage.filterDropdownValue('User Role')).toHaveText('-- Select --');
      await expect(userManagementPage.filterDropdownValue('Status')).toHaveText('-- Select --');

      const params = new URL(resetResult.requestUrl).searchParams;
      for (const filter of ['username', 'userRoleId', 'empNumber', 'status']) {
        expect(params.has(filter), `Reset request should not send the "${filter}" filter`).toBe(false);
      }
    });

    await test.step('Verify the complete System Users list is restored', async () => {
      const { total } = resetResult;
      expect(total, 'The reset list should contain at least one system user').toBeGreaterThan(0);
      const expectedLabel = total === 1 ? '(1) Record Found' : `(${total}) Records Found`;
      await expect(userManagementPage.recordCount).toHaveText(expectedLabel);
      await expect(userManagementPage.tableRows.first()).toBeVisible();
      expect(await userManagementPage.tableRows.count()).toBeGreaterThan(0);
    });
  });
});
