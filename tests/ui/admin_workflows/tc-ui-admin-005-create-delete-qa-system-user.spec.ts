import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';
import { RandomDataUtil } from '../../../utils/dataGenerator';

// Single letter that matches employees on the shared demo; selectFirstEmployee()
// throws a clear error if the instance has no match.
const EMPLOYEE_SEARCH_TERM = 'a';

test.describe('OrangeHRM Admin', () => {
  // A create, two searches and a delete exceed the 60s default on the shared demo.
  test.describe.configure({ timeout: 150_000 });

  test('TC_UI_ADMIN_005 - create and delete a QA system user @web @e2e', async ({
    page,
    dashboardPage,
    userManagementPage,
    addUserPage,
    systemUserCleanup,
  }) => {
    await severity('critical');
    await feature('Admin');
    await story('Create and delete a system user');

    // Unique per run, and within the 5-40 character username limit.
    const qaUsername = `QA_${Date.now()}`;
    const qaPassword = RandomDataUtil.getStrongPassword();
    let expectedEmployeeCell = '';

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    await test.step('Click Add on the System Users page', async () => {
      await userManagementPage.openFromMenu();
      await userManagementPage.clickAdd();
      await addUserPage.waitForLoaded();
    });

    await test.step('Select ESS as User Role', async () => {
      await addUserPage.selectDropdown('User Role', 'ESS');
      await expect(addUserPage.dropdownValue('User Role')).toHaveText('ESS');
    });

    await test.step('Select an employee in Employee Name', async () => {
      const employee = await addUserPage.selectFirstEmployee(EMPLOYEE_SEARCH_TERM);
      // The grid renders "first last"; the middle name the field shows is not repeated there.
      expectedEmployeeCell = `${employee.firstName} ${employee.lastName}`;
    });

    await test.step('Select Enabled as Status', async () => {
      await addUserPage.selectDropdown('Status', 'Enabled');
      await expect(addUserPage.dropdownValue('Status')).toHaveText('Enabled');
    });

    await test.step('Enter the unique QA username', async () => {
      await addUserPage.usernameInput.fill(qaUsername);
    });

    await test.step('Enter the password and the matching confirm password', async () => {
      await addUserPage.fillPassword(qaPassword);
      await addUserPage.fillConfirmPassword(qaPassword);
    });

    await test.step('Click Save and verify the success toast', async () => {
      systemUserCleanup.track(qaUsername);
      await addUserPage.saveNewUser();
      await expect(userManagementPage.successToastMessage).toHaveText('Successfully Saved');
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
      // The toast overlays the table; let it clear before interacting further.
      await userManagementPage.successToast.waitFor({ state: 'hidden', timeout: 15_000 });
    });

    await test.step('Search for the QA username and verify the new row', async () => {
      await userManagementPage.searchByUsername(qaUsername);
      await expect(userManagementPage.recordCount).toHaveText('(1) Record Found');

      const row = userManagementPage.rowByUsername(qaUsername);
      await expect(row).toHaveCount(1);
      await expect(await userManagementPage.cellInRow(row, 'Username')).toHaveText(qaUsername);
      await expect(await userManagementPage.cellInRow(row, 'User Role')).toHaveText('ESS');
      await expect(await userManagementPage.cellInRow(row, 'Employee Name'))
        .toHaveText(expectedEmployeeCell);
      await expect(await userManagementPage.cellInRow(row, 'Status')).toHaveText('Enabled');
    });

    await test.step('Click Delete and verify the confirmation dialog', async () => {
      await userManagementPage.openDeleteDialog(qaUsername);
      await expect(userManagementPage.deleteDialog).toContainText('Are you Sure?');
      await expect(userManagementPage.deleteDialog).toContainText(
        'The selected record will be permanently deleted',
      );
    });

    await test.step('Confirm with Yes, Delete and verify the success toast', async () => {
      await userManagementPage.confirmDelete();
      systemUserCleanup.release(qaUsername);
      await expect(userManagementPage.successToastMessage).toHaveText('Successfully Deleted');
    });

    await test.step('Verify the record is gone from the filtered results', async () => {
      await expect(userManagementPage.rowByUsername(qaUsername)).toHaveCount(0);
      await expect(userManagementPage.recordCount).toHaveText('No Records Found');
    });
  });
});
