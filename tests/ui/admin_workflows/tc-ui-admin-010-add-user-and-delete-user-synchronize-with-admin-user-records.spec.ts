import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';
import { RandomDataUtil } from '../../../utils/dataGenerator';

// Single letter that matches employees on the shared demo; createUser() throws
// a clear error if the instance has no match.
const EMPLOYEE_SEARCH_TERM = 'a';

test.describe('OrangeHRM Admin', () => {
  // Creates a record and searches twice, which the 60s default cannot cover.
  test.describe.configure({ timeout: 180_000 });

  test('TC_UI_ADMIN_010 - creating and deleting a QA user updates the system user records @web @e2e', async ({
    page,
    dashboardPage,
    userManagementPage,
    addUserPage,
    systemUserCleanup,
  }) => {
    await severity('critical');
    await feature('Admin');
    await story('System user records follow create and delete');

    // Unique per run, and within the 5-40 character username limit.
    const qaUsername = `QA_${Date.now()}`;

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    const employee = await test.step('Create a temporary QA user for a PIM employee', async () => {
      await userManagementPage.openFromMenu();
      await userManagementPage.clickAdd();
      await addUserPage.waitForLoaded();
      systemUserCleanup.track(qaUsername);
      return addUserPage.createUser({
        role: 'ESS',
        employeeSearchTerm: EMPLOYEE_SEARCH_TERM,
        status: 'Enabled',
        username: qaUsername,
        password: RandomDataUtil.getStrongPassword(),
      });
    });

    await test.step('Confirm the success message', async () => {
      await expect(userManagementPage.successToastMessage).toHaveText('Successfully Saved');
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
      // The toast overlays the table; let it clear before interacting further.
      await userManagementPage.successToast.waitFor({ state: 'hidden', timeout: 15_000 });
    });

    await test.step('Search for the username', async () => {
      await userManagementPage.searchByUsername(qaUsername);
      await expect(userManagementPage.recordCount).toHaveText('(1) Record Found');
    });

    await test.step('Confirm the record appears with role, employee name and status', async () => {
      const row = userManagementPage.rowByUsername(qaUsername);
      await expect(row).toHaveCount(1);
      await expect(await userManagementPage.cellInRow(row, 'Username')).toHaveText(qaUsername);
      await expect(await userManagementPage.cellInRow(row, 'User Role')).toHaveText('ESS');
      // The grid renders "first last"; the middle name is not repeated there.
      await expect(await userManagementPage.cellInRow(row, 'Employee Name'))
        .toHaveText(`${employee.firstName} ${employee.lastName}`);
      await expect(await userManagementPage.cellInRow(row, 'Status')).toHaveText('Enabled');
    });

    await test.step('Delete the QA record and confirm the deletion dialog', async () => {
      await userManagementPage.openDeleteDialog(qaUsername);
      await expect(userManagementPage.deleteDialog).toContainText('Are you Sure?');
      await userManagementPage.confirmDelete();
      systemUserCleanup.release(qaUsername);
      await expect(userManagementPage.successToastMessage).toHaveText('Successfully Deleted');
      await userManagementPage.successToast.waitFor({ state: 'hidden', timeout: 15_000 });
    });

    await test.step('Search again and verify the username returns no record', async () => {
      // A fresh query, so the result comes from the server, not the table state the delete left.
      const result = await userManagementPage.searchByUsername(qaUsername);
      expect(result.total, 'The server should no longer return the deleted user').toBe(0);
      await expect(userManagementPage.rowByUsername(qaUsername)).toHaveCount(0);
      await expect(userManagementPage.recordCount).toHaveText('No Records Found');
    });
  });
});
