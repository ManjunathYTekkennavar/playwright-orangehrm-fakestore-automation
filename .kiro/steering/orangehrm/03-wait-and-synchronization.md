---
inclusion: always
---

# 03 – Wait and Synchronization

## Purpose

Defines how to handle OrangeHRM's Vue 3 SPA timing patterns: full-page
spinners, table loaders, toast notifications, modal dialogs, and autocomplete
dropdowns. Every generated test and page object must use these wait patterns
instead of fixed sleeps.

---

## When Kiro Should Apply It

- After any navigation action (menu click, `page.goto()`).
- After any form submission, Save, or Delete action.
- After any search or filter operation.
- After typing into an autocomplete field.
- After clicking a pagination button.
- Before reading text from a toast or asserting on table contents.

---

## Rules and Constraints

**Do:**
- Always wait for a condition (element state, URL, network) — never for time.
- Use `waitFor({ state: 'hidden' })` to confirm loaders and toasts have gone.
- Use `waitFor({ state: 'visible' })` to confirm modals and dropdowns have appeared.
- Use `page.waitForURL()` after login and after navigation that changes the URL.
- Use `page.waitForLoadState('networkidle')` as a fallback after menu navigation
  when no specific element signals readiness.

**Do not:**
- Use `page.waitForTimeout()` or `await new Promise(r => setTimeout(r, n))`.
- Assert on element content before confirming the loader has disappeared.
- Assume the URL change means the view has finished rendering — it has not.

---

## Wait Patterns Reference

### 1. Full-page spinner (after module navigation)

```typescript
// Wait for the spinner to disappear after clicking a side menu item
await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
```

### 2. Form-level loader (after Save / Submit)

```typescript
await page.locator('.oxd-form-loader').waitFor({ state: 'hidden', timeout: 10000 });
```

### 3. Toast notification — appear, read, disappear

```typescript
// Wait for toast to appear and capture its text
const toast = page.locator('.oxd-toast');
await toast.waitFor({ state: 'visible', timeout: 10000 });
const toastText = await toast.locator('.oxd-toast-content .oxd-text').innerText();

// Wait for toast to auto-dismiss before continuing
await toast.waitFor({ state: 'hidden', timeout: 10000 });
```

### 4. Confirm dialog — appear, then act

```typescript
// Wait for the delete confirmation dialog to appear
const dialog = page.locator('.oxd-dialog-container-default');
await dialog.waitFor({ state: 'visible', timeout: 10000 });

// Click the confirm button inside the dialog
await dialog.getByRole('button', { name: 'Yes, Delete' }).click();

// Wait for dialog to close and spinner to clear
await dialog.waitFor({ state: 'hidden', timeout: 10000 });
await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 10000 });
```

### 5. Autocomplete dropdown — type, wait, select

```typescript
// Type into autocomplete and wait for suggestions to appear
await page.locator('.oxd-autocomplete-text-input input').fill('John');
const dropdown = page.locator('.oxd-autocomplete-dropdown');
await dropdown.waitFor({ state: 'visible', timeout: 10000 });

// Click the first matching option
await dropdown.locator('.oxd-autocomplete-option').first().click();

// Confirm dropdown closed
await dropdown.waitFor({ state: 'hidden', timeout: 5000 });
```

### 6. Dropdown options panel

```typescript
// Click the dropdown trigger and wait for options to render
await page.locator('.oxd-select-text').click();
await page.locator('.oxd-select-dropdown').waitFor({ state: 'visible', timeout: 10000 });

// Select option by visible text
await page.locator('.oxd-select-dropdown [role="option"]', { hasText: 'Full-Time Permanent' }).click();
```

### 7. Table load after search or filter

```typescript
// Click Search and wait for the table row loader to clear
await page.getByRole('button', { name: 'Search' }).click();
await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });

// Confirm at least one row is visible before reading data
await page.locator('.oxd-table-card').first().waitFor({ state: 'visible', timeout: 10000 });
```

### 8. URL-based navigation wait

```typescript
// After login — wait for dashboard URL
await page.waitForURL('**/dashboard/index', { timeout: 15000 });

// After navigating to a module via menu
await page.waitForURL('**/admin/viewSystemUsers', { timeout: 15000 });
```

### 9. Network idle as fallback

```typescript
// Use only when no specific element or URL signals readiness
await page.waitForLoadState('networkidle', { timeout: 20000 });
```

---

## OrangeHRM-Specific Observations (verified live)

- OrangeHRM 5.x is a Vue 3 SPA. The browser URL updates **before** the view
  finishes rendering. Always pair URL assertions with an element-level wait.
- Toast messages appear in the bottom-right corner and auto-dismiss after
  approximately 3–4 seconds. Read toast text immediately after it appears.
- The full-page `.oxd-loading-spinner` appears on first module load. The
  `.oxd-form-loader` appears on Save/Submit. Both must be waited on
  independently.
- Autocomplete fields have a debounce before triggering the search. After
  typing, always wait for `.oxd-autocomplete-dropdown` to become visible before
  attempting to click an option.
- The Maintenance module re-authentication dialog uses `.oxd-dialog-container-default`
  — the same selector as the delete confirmation dialog. Distinguish them by
  checking for a password input inside the dialog.
- On the shared public demo, network responses can be slow. Use a minimum
  timeout of 15 000 ms for spinner waits and URL waits.
