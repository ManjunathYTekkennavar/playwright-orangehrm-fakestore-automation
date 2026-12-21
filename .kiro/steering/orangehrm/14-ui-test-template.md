---
inclusion: manual
---

# 14 – Test Script Template

## Purpose

Defines the canonical structure for every test spec file in this project.
Use this template when creating a new spec file for any OrangeHRM UI workflow.
Every spec must follow this structure so all tests are consistent, maintainable,
and produce clean output in all three reporters.

---

## When Kiro Should Apply It

- When asked to create a new spec file for any OrangeHRM module or workflow.
- When scaffolding a data-driven test from a JSON fixture.
- When refactoring an existing spec to match project conventions.

---

## Canonical Spec File Structure

```typescript
/**
 * Test Suite: <Module> – <Feature>
 * Module:     <Admin | PIM | Leave | Recruitment | ...>
 * Coverage:   <brief one-line description of what this suite verifies>
 */

import { test, expect } from '@playwright/test';
import { allure }        from 'allure-playwright';

// Page objects
import { LoginPage }    from '../../pages/LoginPage';
// import { ExamplePage } from '../../pages/ExamplePage';

// Utilities
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider }   from '../../utils/DataReader';

// ── Shared test state ────────────────────────────────────────────────────────
// Declare variables that must be accessible by afterEach cleanup here.
// Never declare them inside individual tests.

test.describe('<Module> – <Feature>', () => {

  let createdRecordIdentifier: string = '';

  // ── Cleanup ─────────────────────────────────────────────────────────────────
  // Always runs after each test, even on failure.
  // Guard against records already deleted by another user or a failed test.

  test.afterEach(async ({ page }) => {
    if (!createdRecordIdentifier) return;

    // Navigate directly to the list page for speed
    const base = (process.env.WEB_APP_URL ?? '').replace('/web/index.php/auth/login', '');
    await page.goto(`${base}/web/index.php/<module>/view<RecordList>`);
    await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });

    const row = page.locator('.oxd-table-card').filter({ hasText: createdRecordIdentifier });
    if (await row.count() === 0) return;

    await row.locator('button.oxd-icon-button').nth(1).click();
    const dialog = page.locator('.oxd-dialog-container-default');
    await dialog.waitFor({ state: 'visible', timeout: 10000 });
    await dialog.getByRole('button', { name: 'Yes, Delete' }).click();
    await dialog.waitFor({ state: 'hidden', timeout: 10000 });
    await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });

    createdRecordIdentifier = '';
  });

  // ── Happy path ───────────────────────────────────────────────────────────────

  test('should <action> successfully @smoke', async ({ page }) => {
    allure.severity('critical');
    allure.feature('<Module>');
    allure.story('<User story or workflow name>');

    // Generate unique test data
    const ts        = Date.now();
    const prefix    = `QA_${ts}`;
    const firstName = `${prefix}`;
    const lastName  = 'Automation';
    createdRecordIdentifier = `${firstName} ${lastName}`;

    await test.step('Navigate to <Module> > <Sub-menu>', async () => {
      await page.locator('.oxd-main-menu-item').filter({ hasText: '<Module>' }).click();
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
      await page.locator('.oxd-topbar-body-nav-tab-item')
        .filter({ hasText: '<Sub-menu>' })
        .click();
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
    });

    await test.step('Open Add form', async () => {
      await page.getByRole('button', { name: 'Add' }).click();
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 10000 });
    });

    await test.step('Fill in required fields', async () => {
      await page
        .locator('.oxd-input-group')
        .filter({ has: page.locator('.oxd-label', { hasText: 'First Name' }) })
        .locator('.oxd-input')
        .fill(firstName);

      await page
        .locator('.oxd-input-group')
        .filter({ has: page.locator('.oxd-label', { hasText: 'Last Name' }) })
        .locator('.oxd-input')
        .fill(lastName);
    });

    await test.step('Save and assert success toast', async () => {
      await page.getByRole('button', { name: 'Save' }).click();
      const toast = page.locator('.oxd-toast');
      await expect(toast).toBeVisible({ timeout: 10000 });
      await expect(toast.locator('.oxd-toast-content .oxd-text'))
        .toContainText('Successfully Saved');
      await toast.waitFor({ state: 'hidden', timeout: 10000 });
    });

    await test.step('Assert record appears in list', async () => {
      await expect(
        page.locator('.oxd-table-card').filter({ hasText: createdRecordIdentifier })
      ).toBeVisible({ timeout: 10000 });
    });
  });

  // ── Validation / negative path ───────────────────────────────────────────────

  test('should show Required errors when form is submitted empty @regression', async ({ page }) => {
    allure.severity('normal');
    allure.feature('<Module>');
    allure.story('Form validation on empty submit');

    await test.step('Navigate to <Module> > <Sub-menu>', async () => {
      await page.locator('.oxd-main-menu-item').filter({ hasText: '<Module>' }).click();
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
    });

    await test.step('Open Add form and submit empty', async () => {
      await page.getByRole('button', { name: 'Add' }).click();
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 10000 });
      await page.getByRole('button', { name: 'Save' }).click();
    });

    await test.step('Assert Required errors on mandatory fields', async () => {
      const firstNameGroup = page
        .locator('.oxd-input-group')
        .filter({ has: page.locator('.oxd-label', { hasText: 'First Name' }) });

      await expect(firstNameGroup.locator('.oxd-input-field-error-message'))
        .toHaveText('Required');
    });
  });

});
```

---

## Data-Driven Test Variant

When a test must run the same steps against multiple data rows, use
`DataProvider.readJson()` with `test.each()`:

```typescript
import { DataProvider } from '../../utils/DataReader';
import path             from 'path';

const loginCases = DataProvider.readJson(
  path.join(__dirname, '../../testdata/orangehrm_logindata.json')
) as Array<{ testName: string; username: string; password: string; expected: string }>;

test.describe('OrangeHRM Login – Data-Driven', () => {

  for (const { testName, username, password, expected } of loginCases) {
    test(`${testName} (${username})`, async ({ page }) => {
      allure.severity('critical');
      allure.feature('Authentication');

      const loginPage = new LoginPage(page);

      await test.step('Go to login page', async () => {
        await loginPage.goto();
      });

      await test.step('Submit credentials', async () => {
        await loginPage.login(username, password);
      });

      if (expected === 'success') {
        await test.step('Assert dashboard loaded', async () => {
          await expect(page).toHaveURL(/dashboard\/index/, { timeout: 15000 });
        });
      } else {
        await test.step('Assert error message shown', async () => {
          await expect(page.locator('.oxd-alert-content'))
            .toBeVisible({ timeout: 10000 });
        });
      }
    });
  }

});
```

---

## File Placement and Naming

| Test type | Folder | Example file name |
|-----------|--------|------------------|
| OrangeHRM UI | `tests/ui/` | `user-management.spec.ts` |
| OrangeHRM UI | `tests/ui/` | `add-employee.spec.ts` |
| OrangeHRM UI | `tests/ui/` | `leave-apply.spec.ts` |

---

## Rules and Constraints

- **Do** place every spec in `tests/ui/` for UI tests and `tests/api/` for API tests.
- **Do** name spec files with lowercase kebab-case, for example
  `employee-list.spec.ts`.
- **Do** declare cleanup variables at `test.describe` scope, not inside `test()`.
- **Do** wrap every logical action group in `test.step()`.
- **Do** add `allure.severity()` and `allure.feature()` to every test.
- **Do** suffix every test name with `@smoke` or `@regression` for tag-based filtering.
- **Do not** put any utility logic (locators, waits, helper functions) directly
  inside spec files — move them to page objects or `utils/`.
- **Do not** use `beforeAll` for login — use `storageState` from the setup project.
- **Do not** hardcode URLs, credentials, or any environment-specific value.
- **Do not** leave `test.only` or `test.skip` committed to the repository.
