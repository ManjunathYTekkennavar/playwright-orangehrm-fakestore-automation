import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';
import { normalizeName } from '../../../utils/textMatchers';

// How many of the listed employees to try before giving up on finding one whose
// name identifies a single PIM record.
const MAX_CANDIDATES = 4;

test.describe('OrangeHRM Admin', () => {
  // Several autocomplete lookups on top of navigation.
  test.describe.configure({ timeout: 150_000 });

  test('TC_UI_ADMIN_009 - employee name filter uses PIM hints and filters system users @web @e2e', async ({
    dashboardPage,
    userManagementPage,
  }) => {
    await severity('normal');
    await feature('Admin');
    await story('Employee Name filter integrates with PIM');

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    const candidateName = await test.step('Find an employee whose name is a single PIM record', async () => {
      await userManagementPage.openFromMenu();
      const employeeNames = await userManagementPage.columnValues('Employee Name');
      expect(employeeNames.length, 'The demo should list at least one system user').toBeGreaterThan(0);

      // Several demo employees share a display name, and each is a separate PIM
      // record. A name with a single hint makes the selected record unambiguous.
      const distinctNames = [...new Set(employeeNames.filter(Boolean))].slice(0, MAX_CANDIDATES);
      for (const name of distinctNames) {
        const { options } = await userManagementPage.employeeFilterSuggestions(name);
        if (options.length === 1) {
          return name;
        }
      }
      throw new Error(`None of the first ${MAX_CANDIDATES} listed employees resolves to a single PIM record`);
    });

    const selection = await test.step('Enter the employee name in the filter and select the hint', async () => {
      const { employee, requestUrl } = await userManagementPage.selectEmployeeFilter(candidateName);

      // The hints come from PIM, not from an employee list held by Admin.
      expect(requestUrl, 'Hints should be requested from the PIM employee endpoint')
        .toContain('/api/v2/pim/employees');
      expect(new URL(requestUrl).searchParams.get('nameOrId')).toBe(candidateName);

      // The grid renders "first last"; the hint adds the middle name.
      const gridName = normalizeName(`${employee.firstName} ${employee.lastName}`);
      expect(gridName, 'The hint should describe the employee the grid listed')
        .toBe(normalizeName(candidateName));
      return { empNumber: employee.empNumber, gridName };
    });

    const result = await test.step('Click Search', () => userManagementPage.search());

    await test.step('Verify the filter is applied as the selected PIM record', async () => {
      // Selecting a hint sends the employee number rather than free text, which is
      // how two employees sharing a display name stay distinguishable.
      const params = new URL(result.requestUrl).searchParams;
      expect(params.get('empNumber'), 'Search should filter by the selected employee number')
        .toBe(String(selection.empNumber));
      expect(params.has('username')).toBe(false);

      expect(result.total, 'The selected employee should have at least one user').toBeGreaterThan(0);
      for (const user of result.users) {
        expect(user.empNumber, `${user.userName} should belong to the selected employee`)
          .toBe(selection.empNumber);
      }
    });

    await test.step('Review the Records Found count and table rows', async () => {
      // The table is compared with the server's answer to this same request, so
      // users created or deleted by other demo sessions cannot make it flaky.
      const usernames = await userManagementPage.columnValues('Username');
      expect(usernames.sort(), 'The table should list exactly the users the filter returned')
        .toEqual(result.users.map((user) => user.userName).sort());

      for (const name of await userManagementPage.columnValues('Employee Name')) {
        expect(normalizeName(name), 'Each row should name the selected PIM employee')
          .toBe(selection.gridName);
      }

      const expectedLabel = result.total === 1 ? '(1) Record Found' : `(${result.total}) Records Found`;
      await expect(userManagementPage.recordCount).toHaveText(expectedLabel);
    });
  });
});
