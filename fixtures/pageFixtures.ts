import { test as base, type TestInfo } from '@playwright/test';
import { AddUserPage } from '../pages/AddUserPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EmployeeListPage } from '../pages/EmployeeListPage';
import { LoginPage } from '../pages/LoginPage';
import { UserManagementPage } from '../pages/UserManagementPage';
import type { RetryListener } from '../utils/navigation';

/**
 * Tracks system users a test creates and deletes any that remain when the test
 * ends, pass or fail. Register a username before saving it, because the save
 * can succeed on the server even if the test fails while waiting for it.
 */
export type SystemUserCleanup = {
  track(username: string): void;
  release(username: string): void;
};

type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  userManagementPage: UserManagementPage;
  addUserPage: AddUserPage;
  employeeListPage: EmployeeListPage;
  systemUserCleanup: SystemUserCleanup;
};

// Records retried navigations in the report, so a pass that needed a retry is visible.
function reportRetries(testInfo: TestInfo): RetryListener {
  return (description) => testInfo.annotations.push({ type: 'navigation-retry', description });
}

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use, testInfo) => {
    await use(new LoginPage(page, reportRetries(testInfo)));
  },
  dashboardPage: async ({ page }, use, testInfo) => {
    await use(new DashboardPage(page, reportRetries(testInfo)));
  },
  userManagementPage: async ({ page }, use, testInfo) => {
    await use(new UserManagementPage(page, reportRetries(testInfo)));
  },
  addUserPage: async ({ page }, use) => {
    await use(new AddUserPage(page));
  },
  employeeListPage: async ({ page }, use, testInfo) => {
    await use(new EmployeeListPage(page, reportRetries(testInfo)));
  },
  systemUserCleanup: async ({ userManagementPage }, use) => {
    const pending = new Set<string>();
    await use({
      track: (username) => pending.add(username),
      release: (username) => pending.delete(username),
    });
    if (pending.size === 0) {
      return;
    }
    await userManagementPage.goto();
    for (const username of pending) {
      await userManagementPage.deleteUserIfPresent(username);
    }
  },
});

export { expect } from '@playwright/test';
