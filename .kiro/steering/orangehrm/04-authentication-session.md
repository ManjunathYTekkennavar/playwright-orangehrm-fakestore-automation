---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# 04 – Authentication and Session

## Purpose

Defines how to authenticate against OrangeHRM, reuse sessions across tests
using Playwright `storageState`, and handle logout. Logging in through the UI
on every test is slow and flaky on a shared demo — session reuse is mandatory
for all tests except the login spec itself.

**Current workspace state:** session reuse is implemented as a worker-scoped
fixture in `fixtures/adminFixtures.ts`, not as a setup project. Each worker logs
in once with `LoginPage.loginWithEnvCredentials()`, saves the session to
`.auth/admin-worker-<n>.json` (gitignored) and every test in that worker starts
from it. Tests that need an admin session import `test` from
`fixtures/adminFixtures` and begin with `dashboardPage.goto()`. Login specs keep
importing `fixtures/pageFixtures`, so they start signed out.

A worker fixture was chosen over the setup-project pattern below because CI,
Jenkins and the npm scripts select tests with `--project=webkit`, `--grep` and
path filters, and a setup project is a dependency those filters can skip. The
setup-project example below is kept for reference only.

---

## When Kiro Should Apply It

- When generating any test that requires an authenticated session.
- When writing `beforeAll` / `beforeEach` hooks that set up a logged-in state.
- When generating the global setup file that saves `storageState`.
- When writing the login spec that tests the login form directly.

---

## Session Reuse with storageState

Create a global setup file that logs in once and saves the browser storage
state to disk. All other tests load this state instead of logging in.

### Global Setup (`tests/setup/auth.setup.ts`)

```typescript
import { test as setup } from '@playwright/test';
import path from 'path';

const authFile = path.join(__dirname, '../../.auth/user.json');

setup('authenticate', async ({ page }) => {
  const url      = process.env.WEB_APP_URL   ?? '';
  const username = process.env.ADMIN_USERNAME ?? '';
  const password = process.env.ADMIN_PASSWORD ?? '';

  if (!url || !username || !password) {
    throw new Error('WEB_APP_URL, ADMIN_USERNAME and ADMIN_PASSWORD must be set');
  }

  await page.goto(url);
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/dashboard/index', { timeout: 15000 });

  await page.context().storageState({ path: authFile });
});
```

### playwright.config.ts project entry

```typescript
{
  name: 'setup',
  testMatch: '**/auth.setup.ts',
},
{
  name: 'chromium',
  use: {
    ...devices['Desktop Chrome'],
    storageState: '.auth/user.json',
  },
  dependencies: ['setup'],
},
```

Add `.auth/` to `.gitignore` so session files are never committed.

---

## Login Page Object (`pages/LoginPage.ts`)

```typescript
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page:          Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton:  Locator;
  readonly errorMessage:  Locator;

  constructor(page: Page) {
    this.page          = page;
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.submitButton  = page.locator('button[type="submit"]');
    this.errorMessage  = page.locator('.oxd-alert-content');
  }

  async goto(): Promise<void> {
    const url = process.env.WEB_APP_URL ?? '';
    await this.page.goto(url);
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async loginWithEnvCredentials(): Promise<void> {
    await this.login(
      process.env.ADMIN_USERNAME ?? '',
      process.env.ADMIN_PASSWORD ?? '',
    );
    await this.page.waitForURL('**/dashboard/index', { timeout: 15000 });
  }
}
```

---

## Logout

```typescript
// Click the user dropdown, then click Logout
await page.locator('.oxd-userdropdown-tab').click();
await page.getByRole('menuitem', { name: 'Logout' }).click();
await page.waitForURL('**/auth/login', { timeout: 10000 });
```

---

## Rules and Constraints

- **Do** use `storageState` for all authenticated tests except the login spec
  once the setup project is implemented.
- **Do** store the auth file at `.auth/user.json` and add `.auth/` to
  `.gitignore`.
- **Do** use `process.env.WEB_APP_URL` for `page.goto()` on the login page.
- **Do** wait for `**/dashboard/index` after a successful login.
- **Do not** log in through the UI in `beforeEach` for non-login tests.
- **Do not** hardcode username or password anywhere.
- **Do not** use the `Admin` account to verify "user cannot log in" scenarios —
  create a separate ESS user for that test.
- **Do not** delete or modify the Admin account in any test.

---

## OrangeHRM-Specific Observations (verified live)

- Login URL: `/web/index.php/auth/login`. After success, URL becomes
  `/web/index.php/dashboard/index`.
- Username input: `input[name="username"]`. Password: `input[name="password"]`.
  Submit: `button[type="submit"]`. These `name` attributes are stable.
- Invalid credentials show `.oxd-alert-content` with the text
  `"Invalid credentials"`. This element is not present in the DOM on the initial
  page load — only appears after a failed submit.
- Username matching is **case-insensitive** on this demo instance (`admin` and
  `Admin` both succeed).
- The session cookie is `HttpOnly`. After logout, pressing the browser Back
  button causes a known uncaught TypeError from pending widget API calls
  returning 401. Tests that verify logout should not click Back afterwards.
- The shared demo resets periodically. If `storageState` was saved before a
  reset it will be invalid. The global setup will re-run on the next CI
  execution, which is sufficient for scheduled runs.
