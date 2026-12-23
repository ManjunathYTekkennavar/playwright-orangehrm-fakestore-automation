import { Locator, Page } from '@playwright/test';

import { appUrl, gotoWithRetry, type RetryListener } from '../utils/navigation';

export class DashboardPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly userDropdown: Locator;
  private readonly onRetry?: RetryListener;

  /** `onRetry` receives a note for each retried navigation, for the test report. */
  constructor(page: Page, onRetry?: RetryListener) {
    this.page = page;
    this.onRetry = onRetry;
    this.heading = page.locator('h6.oxd-text').filter({ hasText: 'Dashboard' });
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
  }

  /**
   * Opens the Dashboard directly. Used by tests that start from a saved admin
   * session; fails clearly if that session has been rejected (for example
   * after the shared demo resets) instead of timing out on a missing heading.
   */
  async goto(): Promise<void> {
    await gotoWithRetry(this.page, appUrl('/dashboard/index'), this.onRetry);
    if (this.page.url().includes('/auth/login')) {
      throw new Error('The saved admin session was rejected; the app redirected to the login page');
    }
    await this.heading.waitFor({ state: 'visible', timeout: 15_000 });
  }
}
