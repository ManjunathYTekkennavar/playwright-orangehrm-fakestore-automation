---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# 12 – Error Handling and Retries

## Purpose

Defines how to handle flakiness, shared-demo instability, and expected error
conditions in OrangeHRM tests. Covers Playwright's built-in retry mechanism,
how to guard against known demo quirks, and what to do when a test encounters
an unexpected application error.

---

## When Kiro Should Apply It

- When configuring retry behaviour at the project or test level.
- When a test must handle a condition that is intermittently unreliable on the
  shared demo (slow network, concurrent data changes, session expiry).
- When a test expects an error state (invalid credentials, duplicate record).
- When writing cleanup code that must not fail even if the record was already
  deleted by another user.

---

## 1. Retry Configuration

Retries are configured centrally in `playwright.config.ts`:

```typescript
retries: process.env.CI ? 2 : 0,
```

Do not override this at the test level unless a specific test is known to be
unreliable for a documented reason. If a test fails consistently, fix the root
cause rather than increasing its retry count.

To mark a test as requiring extra retries for a documented reason:

```typescript
test('should handle slow demo network', { retries: 3 }, async ({ page }) => {
  // Document why extra retries are needed in a comment
});
```

---

## 2. Soft Assertions for Non-Critical Checks

Use soft assertions when multiple independent checks should all be reported
even if one fails, so the full picture is visible in the report.

```typescript
await test.step('Assert employee profile fields', async () => {
  await expect.soft(page.locator('...')).toHaveValue('John');
  await expect.soft(page.locator('...')).toHaveValue('Smith');
  await expect.soft(page.locator('...')).toHaveValue('john.smith@example.com');
});
// Hard assertion at the end to fail the test if any soft assertion failed
expect(test.info().errors).toHaveLength(0);
```

---

## 3. Guarding Cleanup Against Concurrent Deletes

On the shared demo, another user may delete a record between your test creating
it and your `afterEach` cleanup running. Always check that the row exists before
attempting to delete it.

```typescript
test.afterEach(async ({ page }) => {
  if (!createdUsername) return;

  // Check existence before attempting delete
  const row = page.locator('.oxd-table-card').filter({ hasText: createdUsername });
  if (await row.count() === 0) return;   // already gone — nothing to clean up

  await row.locator('button.oxd-icon-button').nth(1).click();
  const dialog = page.locator('.oxd-dialog-container-default');
  await dialog.waitFor({ state: 'visible', timeout: 10000 });
  await dialog.getByRole('button', { name: 'Yes, Delete' }).click();
  await dialog.waitFor({ state: 'hidden', timeout: 10000 });
});
```

---

## 4. Handling the Employee ID Collision

The Add Employee form pre-fills an Employee ID that may already be taken by
the time the form is submitted (concurrent users). Catch this specific error
and retry with a new ID.

```typescript
await test.step('Submit Add Employee form', async () => {
  await page.getByRole('button', { name: 'Save' }).click();

  // Check for the duplicate ID error — if present, update the ID and retry
  const idError = page.locator('.oxd-input-field-error-message', {
    hasText: 'Employee Id already exists',
  });

  if (await idError.isVisible()) {
    const newId = `${Date.now()}`.slice(-6);
    const idGroup = page
      .locator('.oxd-input-group')
      .filter({ has: page.locator('.oxd-label', { hasText: 'Employee Id' }) });
    await idGroup.locator('.oxd-input').clear();
    await idGroup.locator('.oxd-input').fill(newId);
    await page.getByRole('button', { name: 'Save' }).click();
  }

  await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
});
```

---

## 5. Handling Session Expiry

The shared demo session expires after a period of inactivity. If a test
navigates to a module and lands on the login page instead, it means the session
has expired.

```typescript
// After a navigation, check if we were redirected to login
if (page.url().includes('/auth/login')) {
  // Re-authenticate and retry the navigation
  await page.locator('input[name="username"]').fill(process.env.ADMIN_USERNAME ?? '');
  await page.locator('input[name="password"]').fill(process.env.ADMIN_PASSWORD ?? '');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/dashboard/index', { timeout: 15000 });
}
```

The better long-term fix is to use `storageState` (see
#[[file:.kiro/steering/orangehrm/04-authentication-session.md]]) so session expiry
in a long test suite triggers a re-login via the setup project rather than
individual test handling.

---

## 6. Known Application Quirks

| Error | Context | How to handle |
|-------|---------|--------------|
| Page error after logout and browser Back navigation | Logout flow | Report and assess; do not silently suppress application JavaScript errors |
| `can't access property "valid"` | Add User form, Firefox | This was an observed intermittent browser-specific risk; verify it before applying a workaround |
| Employee ID already exists | Add Employee | Retry with a new timestamp-based ID (see pattern 4 above) |
| Slow API responses | Any module on the shared demo | Use 15 000 ms minimum timeout on spinner and URL waits |

---

## Rules and Constraints

- **Do** use the centrally configured `retries: 2` in CI — do not add per-test
  retries unless necessary and documented.
- **Do** guard all cleanup code with an existence check before delete.
- **Do** use `expect.soft()` for multi-field read-back assertions.
- **Do not** catch and suppress errors silently — log the reason in a
  `test.step` title or test annotation so it appears in the report.
- **Do not** use `try/catch` around Playwright assertions to hide failures.
- **Do not** add `page.waitForTimeout()` as a workaround for flakiness — fix
  the underlying wait condition instead.
- **Do not** write tests that depend on the network being fast — always use
  the 15 000 ms minimum timeout on the shared demo.
