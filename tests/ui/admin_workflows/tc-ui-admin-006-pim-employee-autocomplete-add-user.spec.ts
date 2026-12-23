import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';
import { namePattern, normalizeName } from '../../../utils/textMatchers';

test.describe('OrangeHRM Admin', () => {
  // Visits PIM and Admin in one test, so the 60s default is not enough on the shared demo.
  test.describe.configure({ timeout: 120_000 });

  test('TC_UI_ADMIN_006 - add user employee autocomplete returns PIM employee data @web @e2e', async ({
    dashboardPage,
    employeeListPage,
    userManagementPage,
    addUserPage,
  }) => {
    await severity('normal');
    await feature('Admin');
    await story('Add user employee autocomplete reads PIM data');

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    const pimEmployee = await test.step('Read an employee name maintained in PIM', async () => {
      await employeeListPage.openFromMenu();
      return employeeListPage.getFirstEmployeeName();
    });

    await test.step('Open Admin > User Management > System Users and click Add', async () => {
      await userManagementPage.openFromMenu();
      await userManagementPage.clickAdd();
      await addUserPage.waitForLoaded();
    });

    await test.step('Enter the PIM employee name in Employee Name', async () => {
      const { options, requestUrl } = await addUserPage.searchEmployee(pimEmployee.fullName);

      // The suggestions come from the PIM employee service, not from an Admin-local list.
      expect(requestUrl, 'Suggestions should be requested from the PIM employee endpoint')
        .toContain('/api/v2/pim/employees');
      // Read the parameter rather than the raw URL: the app encodes spaces as "+".
      expect(new URL(requestUrl).searchParams.get('nameOrId'), 'The typed name should be the search term')
        .toBe(pimEmployee.fullName);

      // The autocomplete renders "first middle last", matching the two PIM name columns.
      expect(options, `PIM employee "${pimEmployee.fullName}" should be suggested`)
        .toContain(pimEmployee.fullName);
    });

    await test.step('Verify the suggestion can be selected into the field', async () => {
      const selected = await addUserPage.selectFirstEmployee(pimEmployee.fullName);
      expect(selected.fullName).toBe(pimEmployee.fullName);
      // The field pads a missing middle name with an extra space, so compare word by word.
      await expect(addUserPage.employeeNameInput).toHaveValue(namePattern(pimEmployee.fullName));
      // The PIM record behind the suggestion carries the same last name the list showed.
      expect(normalizeName(selected.lastName)).toBe(normalizeName(pimEmployee.lastName));
    });
  });
});
