import { Locator, Page } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly userDropdown: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator('h6.oxd-text').filter({ hasText: 'Dashboard' });
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
  }
}
