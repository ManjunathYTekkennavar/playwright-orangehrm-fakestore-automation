import { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;
  readonly alertMessage: Locator;

  constructor(page: Page) {
    this.page = page;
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
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click({ noWaitAfter: true });
  }
}
