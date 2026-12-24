import { errors, Page } from '@playwright/test';

import { exactText } from './textMatchers';

/** Receives a short description of each navigation attempt that is retried. */
export type RetryListener = (description: string) => void;

const MAX_ATTEMPTS = 2;
/**
 * Two attempts of 25 s leave about 10 s of the 60 s default test timeout for the
 * test itself, so a retried login still fails with a navigation error rather
 * than a generic test timeout.
 */
const ATTEMPT_TIMEOUT_MS = 25_000;
const RETRYABLE_MESSAGES = ['Operation was cancelled', 'frame was detached', 'net::ERR_'];

/**
 * Navigates with one retry for transient failures on the shared demo:
 * timeouts, network errors and cancelled or detached navigations. Any other
 * error is thrown at once. A timeout has already waited its full budget, so the
 * second attempt starts immediately instead of after a fixed sleep.
 */
export async function gotoWithRetry(page: Page, url: string, onRetry?: RetryListener): Promise<void> {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: ATTEMPT_TIMEOUT_MS });
      return;
    } catch (error) {
      // Playwright reports a slow load as "page.goto: Timeout 25000ms exceeded",
      // so timeouts are matched by type, not by message text.
      const message = error instanceof Error ? error.message : String(error);
      const isRetryable =
        error instanceof errors.TimeoutError ||
        RETRYABLE_MESSAGES.some((text) => message.includes(text));

      if (!isRetryable || attempt === MAX_ATTEMPTS) {
        throw error;
      }
      onRetry?.(`Attempt ${attempt} to open ${url} failed: ${message.split('\n')[0]}`);
    }
  }
}

/** Time allowed for a menu click to change the URL, per attempt. */
const MENU_ATTEMPT_TIMEOUT_MS = 20_000;

/**
 * Opens a module from the OrangeHRM side menu and waits for the destination URL.
 *
 * Menu items are real links, so each click is a full page load. Waiting for the
 * page `load` event would also wait for every third-party script, font and
 * image, which on slow CI runners can take longer than the navigation itself.
 * So this waits only for the URL to commit; the caller then waits for the
 * page's own content. If the URL does not change, the click is repeated once.
 */
export async function navigateFromMenu(
  page: Page,
  label: string,
  urlPattern: string,
  onRetry?: RetryListener,
): Promise<void> {
  const menuItem = page.locator('.oxd-main-menu-item').filter({ hasText: exactText(label) });
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    await menuItem.click();
    try {
      await page.waitForURL(urlPattern, { waitUntil: 'commit', timeout: MENU_ATTEMPT_TIMEOUT_MS });
      return;
    } catch (error) {
      if (!(error instanceof errors.TimeoutError) || attempt === MAX_ATTEMPTS) {
        throw error;
      }
      onRetry?.(`Attempt ${attempt} to open "${label}" from the menu stayed on ${page.url()}`);
    }
  }
}

/**
 * Builds an application URL from WEB_APP_URL, which holds the login page URL.
 * Fails with a clear message instead of navigating to a malformed address.
 */
export function appUrl(path: string): string {
  const loginUrl = process.env.WEB_APP_URL;
  if (!loginUrl) {
    throw new Error('WEB_APP_URL is not set');
  }
  if (!loginUrl.includes('/auth/login')) {
    throw new Error('WEB_APP_URL must be the OrangeHRM login URL ending in "/auth/login"');
  }
  return loginUrl.replace('/auth/login', path);
}
