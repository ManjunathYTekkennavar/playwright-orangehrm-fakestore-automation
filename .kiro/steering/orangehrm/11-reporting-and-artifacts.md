---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# 11 – Logging, Screenshots, and Reporting

## Purpose

Defines how to structure test steps for reporting, capture screenshots at key
points, and integrate with the three reporters active in this project: the
Playwright HTML reporter, the custom reporter (`utils/CustomReporter.ts`), and
Allure. Following these conventions ensures every test produces a readable,
navigable report without manual instrumentation.

---

## When Kiro Should Apply It

- When generating any test spec file.
- When wrapping multi-action sequences inside a named test step.
- When a test must capture a screenshot at a specific point (not just on failure).
- When adding Allure metadata (tags, severity, story) to a test.

---

## 1. test.step — Wrap Every Logical Action

Wrap every logical group of actions in `test.step()`. The step title appears in
all three reporters and in traces. Use short, action-oriented titles.

```typescript
import { test, expect } from '@playwright/test';

test('should add a new system user', async ({ page }) => {

  await test.step('Navigate to Admin > User Management', async () => {
    await page.locator('.oxd-main-menu-item').filter({ hasText: 'Admin' }).click();
    await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
    await page.locator('.oxd-topbar-body-nav-tab-item').filter({ hasText: 'User Management' }).click();
    await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
  });

  await test.step('Open Add User form', async () => {
    await page.getByRole('button', { name: 'Add' }).click();
    await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 10000 });
  });

  await test.step('Fill in user details', async () => {
    // ... fill form fields ...
  });

  await test.step('Save and verify toast', async () => {
    await page.getByRole('button', { name: 'Save' }).click();
    const toast = page.locator('.oxd-toast');
    await expect(toast).toBeVisible({ timeout: 10000 });
    await expect(toast.locator('.oxd-toast-content .oxd-text')).toContainText('Successfully Saved');
    await toast.waitFor({ state: 'hidden', timeout: 10000 });
  });

});
```

---

## 2. Screenshots

The `playwright.config.ts` already captures screenshots `only-on-failure`.
For tests that need a screenshot at a specific point (e.g., after a form is
filled but before it is submitted), use `page.screenshot()` with a descriptive
name.

```typescript
await test.step('Capture filled form before submit', async () => {
  await page.screenshot({ path: 'test-results/add-user-filled-form.png' });
});
```

Do not add screenshots in every step — only where the visual state at that
moment has diagnostic value.

---

## 3. Allure Metadata

The `allure-playwright` reporter is active. Add Allure labels inside the test
using the `allure` object from `allure-playwright`.

```typescript
import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';

test('should add a new system user', async ({ page }) => {
  allure.severity('critical');
  allure.feature('User Management');
  allure.story('Admin creates a new ESS user');
  allure.tag('smoke');

  // ... test steps ...
});
```

Severity values: `'blocker'` | `'critical'` | `'normal'` | `'minor'` | `'trivial'`

Tags are also used by the custom reporter to populate the severity chart. Use
`@smoke`, `@regression`, `@blocker`, `@critical`, `@normal`, `@minor`,
`@trivial` as test title suffixes or Allure tags consistently.

---

## 4. Custom Reporter Integration

`utils/CustomReporter.ts` reads test step titles and screenshots automatically.
To have a screenshot associated with a specific step in the custom report:

```typescript
await test.step('Verify employee appears in list', async () => {
  await expect(
    page.locator('.oxd-table-card').filter({ hasText: employeeName })
  ).toBeVisible({ timeout: 10000 });
  // Screenshot name must start with "step-<index>-" to auto-associate
  await page.screenshot({ path: `test-results/step-2-employee-verified.png` });
});
```

The custom reporter parses step index from the screenshot filename prefix
`step-<n>-` where `n` is the zero-based step counter for that test.

---

## 5. Report Output Locations

| Reporter | Output folder | Command to open |
|----------|--------------|----------------|
| Playwright HTML | `reports/` | `npm run test:report` |
| Custom HTML | `custom-report/` | Open `custom-report/report_<runId>.html` directly |
| Allure | `allure-results/` → `allure-report/` | `npx allure generate && npx allure open` |
| Test artifacts (traces, videos) | `test-results/` | Open via Playwright trace viewer |

---

## Rules and Constraints

- **Do** wrap every distinct user action group in a `test.step()`.
- **Do** use short, imperative step titles: `'Navigate to PIM'`, `'Fill employee form'`,
  `'Assert row appears in table'`.
- **Do** add Allure severity and feature labels to every test.
- **Do not** use `console.log()` in test files or utility files — the reporters
  capture step titles, errors, and screenshots without it.
- **Do not** add `page.screenshot()` to every step — only where the visual
  state has specific diagnostic value.
- **Do not** hardcode absolute paths in `page.screenshot()` calls — always use
  `test-results/<descriptive-name>.png`.

---

## OrangeHRM-Specific Observations (verified live)

- The custom reporter header currently reads `"PLAYWRIGHT AUTOMATION - OPENCART"`.
  This is a template artefact in `utils/CustomReporter.ts` — it does not affect
  test execution or the Playwright HTML report.
- Traces (`trace: 'on-first-retry'`) are saved in `test-results/` and can be
  opened with `npx playwright show-trace <path-to-trace.zip>`. They include
  DOM snapshots, network logs, and console output for every step — the most
  detailed debugging tool available.
- Videos (`video: 'retain-on-failure'`) are saved alongside traces. They are
  especially useful on the shared OrangeHRM demo where timing-related failures
  are common.
- Allure results accumulate across runs. Run `npx allure generate --clean` to
  reset the report before a fresh CI run.
