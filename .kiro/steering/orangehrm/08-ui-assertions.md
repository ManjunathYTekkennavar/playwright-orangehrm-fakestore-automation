---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# 08 – Assertions and Validation

## Purpose

Defines the assertion patterns used across OrangeHRM test scripts: URL checks,
toast messages, inline field validation errors, table row presence, page
headings, and field values. All assertions use Playwright's `expect` API with
explicit waits built in.

---

## When Kiro Should Apply It

- After any form submission, navigation, or data operation.
- When verifying that a required field error appears.
- When confirming a toast message after Save, Update, or Delete.
- When checking that a record appears or disappears in a table.
- When asserting the current page or module after navigation.

---

## 1. URL Assertion

```typescript
// Assert the current URL contains a path segment
await expect(page).toHaveURL(/dashboard\/index/);
await expect(page).toHaveURL(/admin\/viewSystemUsers/);
await expect(page).toHaveURL(/pim\/viewEmployeeList/);
```

---

## 2. Toast Message Assertion

Always wait for the toast to appear before asserting. The toast auto-dismisses
in ~3–4 seconds, so assert immediately.

```typescript
// Assert a success toast appeared with the expected text
const toast = page.locator('.oxd-toast');
await expect(toast).toBeVisible({ timeout: 10000 });
await expect(toast.locator('.oxd-toast-content .oxd-text')).toContainText('Successfully Saved');

// Wait for it to disappear before continuing
await toast.waitFor({ state: 'hidden', timeout: 10000 });
```

Standard OrangeHRM toast messages:

| Action | Expected toast text |
|--------|-------------------|
| Create record | `Successfully Saved` |
| Update record | `Successfully Updated` |
| Delete record | `Successfully Deleted` |

---

## 3. Inline Field Validation Error

After submitting a form with an empty required field, assert the error message
beneath that field.

```typescript
// Assert "Required" error appears under the First Name field
const firstNameGroup = page
  .locator('.oxd-input-group')
  .filter({ has: page.locator('.oxd-label', { hasText: 'First Name' }) });

await expect(firstNameGroup.locator('.oxd-input-field-error-message'))
  .toHaveText('Required');
```

For custom validation messages:

```typescript
await expect(firstNameGroup.locator('.oxd-input-field-error-message'))
  .toHaveText('Should be unique');
```

---

## 4. Login Error Banner

```typescript
// Assert invalid credentials banner
await expect(page.locator('.oxd-alert-content')).toBeVisible({ timeout: 10000 });
await expect(page.locator('.oxd-alert-content')).toContainText('Invalid credentials');
```

---

## 5. Page Heading Assertion

```typescript
// On list pages the h6 elements are the breadcrumb; the title is the h5 card
// heading (verified live on System Users). Check other pages before relying on h6.
await expect(page.locator('h5.oxd-text', { hasText: 'System Users' })).toBeVisible();
await expect(page.locator('h6.oxd-text').first()).toHaveText('Employee List');
await expect(page.locator('h6.oxd-text').first()).toHaveText('Add Employee');
```

---

## 6. Breadcrumb Assertion

```typescript
await expect(page.locator('.oxd-breadcrumb')).toContainText('User Management');
```

---

## 7. Table Row Presence

```typescript
// Assert a row with the given text exists in the table
await expect(
  page.locator('.oxd-table-card').filter({ hasText: 'QA_John_1234' })
).toBeVisible({ timeout: 10000 });

// Assert a row no longer exists after deletion
await expect(
  page.locator('.oxd-table-card').filter({ hasText: 'QA_John_1234' })
).toHaveCount(0);
```

---

## 8. Record Count Assertion

```typescript
// Assert the record count label shows at least 1 result
const countText = await page
  .locator('.orangehrm-horizontal-padding .oxd-text')
  .first()
  .innerText();
const count = parseInt(countText.match(/\((\d+)\)/)?.[1] ?? '0', 10);
expect(count).toBeGreaterThan(0);
```

---

## 9. Field Value Assertion (read-back)

After saving a form and navigating back to view the record, assert the saved
value is displayed correctly.

```typescript
// Assert the value inside a scoped input group
const firstNameInput = page
  .locator('.oxd-input-group')
  .filter({ has: page.locator('.oxd-label', { hasText: 'First Name' }) })
  .locator('.oxd-input');

await expect(firstNameInput).toHaveValue('John');
```

---

## 10. Element Visibility Assertions

```typescript
// Assert an element is visible
await expect(page.locator('.oxd-toast')).toBeVisible({ timeout: 10000 });

// Assert an element is hidden
await expect(page.locator('.oxd-loading-spinner')).toBeHidden({ timeout: 15000 });

// Assert a button is enabled
await expect(page.getByRole('button', { name: 'Save' })).toBeEnabled();

// Assert a button is disabled
await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled();
```

---

## Rules and Constraints

- **Do** use `expect(locator).toBeVisible({ timeout })` rather than
  `waitFor({ state: 'visible' })` when the check is an assertion, not a
  precondition.
- **Do** assert toast text with `toContainText` not `toHaveText` — the toast
  container may include an icon element that adds whitespace.
- **Do** always wait for the spinner to disappear before making table or field
  assertions.
- **Do not** use `expect(await locator.innerText()).toBe(...)` — use
  `expect(locator).toHaveText(...)` or `toContainText()` so Playwright retries
  automatically.
- **Do not** assert on a stale locator captured before a navigation or reload.
  Re-query the locator after navigation.
- **Do not** use `toBeTruthy()` / `toBeFalsy()` on locators — use the specific
  Playwright matchers (`toBeVisible`, `toHaveCount`, `toHaveText`).

---

## OrangeHRM-Specific Observations (verified live)

- The `.oxd-alert-content` login error element is **not present** in the DOM
  on initial page load. It is injected after a failed submit. Use
  `toBeVisible({ timeout })` rather than `isVisible()` which would return false
  immediately.
- After deleting a record, the table reloads. If the deleted record was the
  only one on the current page, the table may show `"No Records Found"` text
  instead of rows. Assert `toHaveCount(0)` on the row locator, not on the
  table itself.
- Required field errors (`"Required"`) appear only after clicking Save/Submit
  on an empty field. They do not appear on blur in OrangeHRM 5.x.
- The duplicate username error in Admin > Add User reads
  `"Already exists"` and appears below the Username field as
  `.oxd-input-field-error-message`.
- The Employee ID duplicate error on Add Employee reads
  `"Employee Id already exists"`.
