import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';
import { RandomDataUtil } from '../../../utils/dataGenerator';

test.describe('OrangeHRM Admin', () => {
  // Visits PIM and Admin and creates a record, which the 60s default cannot cover.
  test.describe.configure({ timeout: 180_000 });

  test('TC_UI_ADMIN_008 - saved system user shows the selected PIM employee name @web @e2e', async ({
    dashboardPage,
    employeeListPage,
    userManagementPage,
    addUserPage,
    systemUserCleanup,
  }) => {
    await severity('normal');
    await feature('Admin');
    await story('PIM employee name is consistent in the system user record');

    // Unique per run, and within the 5-40 character username limit.
    const qaUsername = `QA_${Date.now()}`;

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    const pimEmployee = await test.step('Read an employee name maintained in PIM', async () => {
      await employeeListPage.openFromMenu();
      return employeeListPage.getFirstEmployeeName();
    });

    await test.step('Open the Add User page', async () => {
      await userManagementPage.openFromMenu();
      await userManagementPage.clickAdd();
      await addUserPage.waitForLoaded();
    });

    const selected = await test.step('Create an ESS user for the PIM employee', async () => {
      systemUserCleanup.track(qaUsername);
      const employee = await addUserPage.createUser({
        role: 'ESS',
        employeeSearchTerm: pimEmployee.fullName,
        status: 'Enabled',
        username: qaUsername,
        password: RandomDataUtil.getStrongPassword(),
      });
      // The employee selected in the form is the one PIM listed.
      expect(employee.fullName).toBe(pimEmployee.fullName);
      await expect(userManagementPage.successToastMessage).toHaveText('Successfully Saved');
      await userManagementPage.successToast.waitFor({ state: 'hidden', timeout: 15_000 });
      return employee;
    });

    await test.step('Search for the unique username', async () => {
      await userManagementPage.searchByUsername(qaUsername);
      await expect(userManagementPage.recordCount).toHaveText('(1) Record Found');
    });

    await test.step('Verify the row names the same PIM employee', async () => {
      const row = userManagementPage.rowByUsername(qaUsername);
      // The System Users grid renders "first last"; the middle name that the
      // Add User field displayed is not repeated here.
      await expect(await userManagementPage.cellInRow(row, 'Employee Name'))
        .toHaveText(`${selected.firstName} ${selected.lastName}`);
    });

    await test.step('Delete the QA user', async () => {
      await userManagementPage.openDeleteDialog(qaUsername);
      await userManagementPage.confirmDelete();
      systemUserCleanup.release(qaUsername);
      await expect(userManagementPage.successToastMessage).toHaveText('Successfully Deleted');
      await expect(userManagementPage.rowByUsername(qaUsername)).toHaveCount(0);
    });
  });
});
