---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# 09 – Test Data Management

## Purpose

Defines how to generate, prefix, and clean up test data in OrangeHRM. Because
the demo is a **shared public environment**, every record a test creates must
be uniquely identifiable and deleted after the test completes — whether it
passes or fails.

---

## When Kiro Should Apply It

- When a test creates any record (employee, user, candidate, leave type, etc.).
- When generating names, IDs, or any string that will appear in the application.
- When writing `afterEach` or `afterAll` cleanup hooks.
- When deciding whether to use static test data or generated data.

---

## Unique Prefix Rule

Free-text values used to identify records a test creates should start with
`QA_<timestamp>_` where the field permits it. This makes created records
findable and prevents collisions with records created by other users or runs.

```typescript
// Generate a unique prefix once per test or describe block
const ts        = Date.now();
const prefix    = `QA_${ts}`;

// Use it in every field that accepts free text
const firstName = `${prefix}_John`;
const lastName  = `${prefix}_Smith`;
const username  = `${prefix}_user`;
```

For Employee IDs (numeric only), use a timestamp-based number:

```typescript
const employeeId = `${ts}`.slice(-6);   // last 6 digits of timestamp
```

---

## Using RandomDataUtil

Import `RandomDataUtil` from `utils/dataGenerator.ts` for all random values.
Always apply the `QA_<timestamp>_` prefix to free-text name fields.

```typescript
import { RandomDataUtil } from '../../utils/dataGenerator';

const ts       = Date.now();
const prefix   = `QA_${ts}`;
const lastName = `${prefix}_${RandomDataUtil.getLastName()}`;
const email    = RandomDataUtil.getEmail();         // email collision is acceptable
const password = RandomDataUtil.getPassword(12);    // passwords need no prefix
```

---

## Cleanup Pattern

Use `test.afterEach` to delete every record the test created, even on failure.
Store created record identifiers in variables declared in the `test.describe`
scope so the cleanup hook can access them.

```typescript
import { test, expect } from '@playwright/test';

test.describe('PIM – Add Employee', () => {
  let createdEmployeeName: string;

  test.afterEach(async ({ page }) => {
    if (!createdEmployeeName) return;

    // Navigate to Employee List and delete the record
    await page.goto(`${process.env.WEB_APP_URL?.replace('/auth/login', '')}/pim/viewEmployeeList`);
    await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });

    // Search for the created employee
    await page
      .locator('.oxd-input-group')
      .filter({ has: page.locator('.oxd-label', { hasText: 'Employee Name' }) })
      .locator('.oxd-autocomplete-text-input input')
      .fill(createdEmployeeName);

    const dropdown = page.locator('.oxd-autocomplete-dropdown');
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    await dropdown.locator('.oxd-autocomplete-option').first().click();
    await page.getByRole('button', { name: 'Search' }).click();
    await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });

    // Delete the row
    const row = page.locator('.oxd-table-card').filter({ hasText: createdEmployeeName });
    if (await row.count() > 0) {
      await row.locator('button.oxd-icon-button').nth(1).click();
      const dialog = page.locator('.oxd-dialog-container-default');
      await dialog.waitFor({ state: 'visible', timeout: 10000 });
      await dialog.getByRole('button', { name: 'Yes, Delete' }).click();
      await dialog.waitFor({ state: 'hidden', timeout: 10000 });
      await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
    }
  });

  test('should add an employee', async ({ page }) => {
    const ts        = Date.now();
    const firstName = `QA_${ts}`;
    const lastName  = 'Automation';
    createdEmployeeName = `${firstName} ${lastName}`;

    // ... test steps ...
  });
});
```

---

## Static Test Data Files

For data-driven tests (login scenarios, validation cases), use static JSON
files in `testdata/`. Do not put credentials in test data files — reference
them through environment variables only.

```typescript
import { DataProvider } from '../../utils/DataReader';
import path from 'path';

const loginCases = DataProvider.readJson(
  path.join(__dirname, '../../testdata/orangehrm_logindata.json')
);
```

The existing file `testdata/orangehrm_logindata.json` contains sanitized
placeholder and synthetic scenarios; prefer environment variables for credentials.

---

## Rules and Constraints

- **Do** prefix record-identifying free-text fields with `QA_<timestamp>_` or
  `QA_<timestamp>` when the field permits generated text.
- **Do** delete every record created by a test in `afterEach`, checking first
  that the record still exists before attempting deletion.
- **Do** use `RandomDataUtil` for generated values; apply the prefix on top.
- **Do not** create records in `beforeAll` without a matching `afterAll` cleanup.
- **Do not** modify, update, or delete any record that was not created by the
  current test run (no `QA_` prefix, or a different timestamp).
- **Do not** delete, update, or change the password of the Admin account.
- **Do not** rely on pre-existing demo data (employees, leave types, job titles)
  that may be reset or changed by other users.
- **Do not** hardcode employee IDs, user IDs, or any numeric identifier returned
  by the application — capture them dynamically from the response or the UI.

---

## OrangeHRM-Specific Observations (verified live)

- The Add Employee form pre-fills the Employee ID field with the next available
  integer when the page loads. On the shared demo, concurrent users may claim
  that ID before the form is submitted. Always clear the auto-filled value and
  enter a timestamp-based ID instead.
- Usernames in Admin > User Management must be 5–40 characters and must be
  unique. A `QA_<timestamp>_` prefix satisfies both constraints.
- Leave type names, job titles, and other configuration records created in tests
  should follow the same `QA_<timestamp>_` prefix so they are distinguishable
  from production configuration data.
- The demo resets periodically (typically every 24 hours). After a reset, all
  `QA_` prefixed records will be gone. Tests must not assume records from a
  previous run still exist.
- Candidate records in Recruitment cannot be deleted through the UI once they
  have progressed past the "Application Initiated" stage — plan test data
  lifecycle accordingly or use the Maintenance module to purge.
