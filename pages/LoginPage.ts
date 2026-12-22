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
    await this.gotoUrl(url);
  }

  async gotoUrl(url: string): Promise<void> {
    const retryableErrors = [
      'Operation was cancelled',
      'frame was detached',
      'Navigation timeout',
      'net::ERR_',
    ];
    let lastError: unknown;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await this.page.goto(url, {
          waitUntil: 'domcontentloaded',
          timeout: 30_000,
        });
        return;
      } catch (error) {
        lastError = error;
        const message = error instanceof Error ? error.message : String(error);
        const isRetryable = retryableErrors.some((text) => message.includes(text));

        if (!isRetryable || attempt === 3) {
          throw error;
        }

        await this.page.waitForTimeout(attempt * 2_000);
      }
    }

    throw lastError;
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click({ noWaitAfter: true });
  }
}
