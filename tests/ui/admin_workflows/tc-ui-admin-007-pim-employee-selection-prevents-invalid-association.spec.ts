import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';

// Free text that is not a selected PIM employee record.
const UNSELECTED_EMPLOYEE_TEXT = 'Marlen';

test.describe('OrangeHRM Admin', () => {
  // Leaves room for a navigation retry (up to 50s) on the slow shared demo.
  test.describe.configure({ timeout: 120_000 });

  test('TC_UI_ADMIN_007 - add user rejects employee name text with no selected record @web @e2e', async ({
    page,
    dashboardPage,
    userManagementPage,
    addUserPage,
  }) => {
    await severity('normal');
    await feature('Admin');
    await story('Add user requires a valid PIM employee');

    // Guard against a side effect on the shared demo: no user may be created.
    const createUserRequests: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes('/api/v2/admin/users')) {
        createUserRequests.push(request.url());
      }
    });

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    await test.step('Open the Add User page', async () => {
      await userManagementPage.openFromMenu();
      await userManagementPage.clickAdd();
      await addUserPage.waitForLoaded();
    });

    await test.step('Enter employee name text without selecting a suggestion', async () => {
      await addUserPage.enterEmployeeNameWithoutSelecting(UNSELECTED_EMPLOYEE_TEXT);
      await expect(addUserPage.employeeNameInput).toHaveValue(UNSELECTED_EMPLOYEE_TEXT);
    });

    await test.step('Click outside the field and verify the Invalid error', async () => {
      await addUserPage.blurEmployeeName();
      await expect(addUserPage.fieldError('Employee Name')).toHaveText('Invalid');
    });

    await test.step('Click Save and verify the error remains', async () => {
      await addUserPage.clickSave();
      await expect(addUserPage.fieldError('Employee Name')).toHaveText('Invalid');
    });

    await test.step('Verify no user is created and the form stays open', async () => {
      await expect(page).toHaveURL(/\/admin\/saveSystemUser/);
      await expect(addUserPage.heading).toBeVisible();
      expect(createUserRequests, 'Save should not send a create-user request').toHaveLength(0);
    });
  });
});
