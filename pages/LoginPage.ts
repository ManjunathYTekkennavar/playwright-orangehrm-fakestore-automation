import { Locator, Page } from '@playwright/test';

import { gotoWithRetry, type RetryListener } from '../utils/navigation';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;
  readonly alertMessage: Locator;
  private readonly onRetry?: RetryListener;

  /** `onRetry` receives a note for each retried navigation, for the test report. */
  constructor(page: Page, onRetry?: RetryListener) {
    this.page = page;
    this.onRetry = onRetry;
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.locator('button[type="submit"]');
    // Validation error messages scoped to each input group
    this.usernameError = page
      .locator('.oxd-input-group')
      .filter({ has: page.locator('input[name="username"]') })
      .locator('.oxd-input-field-error-message');
    this.passwordError = page
      .locator('.oxd-input-group')
      .filter({ has: page.locator('input[name="password"]') })
      .locator('.oxd-input-field-error-message');
    // Alert banner for invalid credentials
    this.alertMessage = page.locator('.oxd-alert-content');
  }

  async goto(): Promise<void> {
    const url = process.env.WEB_APP_URL;
    if (!url) {
      throw new Error('WEB_APP_URL is not set');
    }
    await this.gotoUrl(url);
  }

  /** Navigates with one retry for transient failures on the shared demo. */
  async gotoUrl(url: string): Promise<void> {
    await gotoWithRetry(this.page, url, this.onRetry);
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click({ noWaitAfter: true });
  }

  /**
   * Logs in with ADMIN_USERNAME and ADMIN_PASSWORD and waits for the Dashboard.
   * For tests that need an admin session but do not test the login form itself.
   */
  async loginWithEnvCredentials(): Promise<void> {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password) {
      throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set');
    }
    await this.goto();
    await this.login(username, password);
    // 'commit': reaching the Dashboard URL proves the login succeeded; the
    // page 'load' event can lag far behind on slow CI runners.
    await this.page.waitForURL('**/dashboard/index', { waitUntil: 'commit', timeout: 30_000 });
  }
}
