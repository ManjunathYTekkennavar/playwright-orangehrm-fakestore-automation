---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# 06 – Form Controls

## Purpose

Defines how to interact with every form control type in OrangeHRM: text inputs,
dropdowns, autocomplete fields, date pickers, checkboxes, and toggles. Each
control type has a distinct DOM structure that requires a specific interaction
pattern.

---

## When Kiro Should Apply It

- When generating page objects or test steps that fill in any OrangeHRM form.
- When a form field uses a custom OrangeHRM component (`.oxd-*` class).
- When writing helpers for Add Employee, Add User, Leave Apply, or any other
  form-based workflow.

---

## 1. Text Input

OrangeHRM wraps every field in `.oxd-input-group`. Labels are not reliably
linked via `for`/`id`. Scope the input by its label text.

```typescript
// Fill a text input scoped by its visible label
async function fillInput(page: Page, label: string, value: string): Promise<void> {
  await page
    .locator('.oxd-input-group')
    .filter({ has: page.locator('.oxd-label', { hasText: label }) })
    .locator('.oxd-input')
    .fill(value);
}
```

**Exception — login form:** The login page inputs have reliable `name`
attributes. Use `input[name="username"]` and `input[name="password"]` there
only.

---

## 2. Dropdown (oxd-select)

The OrangeHRM dropdown is a custom component, not a native `<select>`. Clicking
the trigger opens a panel; click the option by its visible text.

```typescript
async function selectDropdown(page: Page, label: string, optionText: string): Promise<void> {
  // Open the dropdown scoped by its label
  const group = page
    .locator('.oxd-input-group')
    .filter({ has: page.locator('.oxd-label', { hasText: label }) });

  await group.locator('.oxd-select-text').click();

  // Wait for options panel and click the matching option
  const dropdown = page.locator('.oxd-select-dropdown');
  await dropdown.waitFor({ state: 'visible', timeout: 10000 });
  await dropdown.locator('[role="option"]', { hasText: optionText }).click();
  await dropdown.waitFor({ state: 'hidden', timeout: 5000 });
}
```

---

## 3. Autocomplete Field

Autocomplete fields load suggestions asynchronously. Always wait for the
dropdown to appear before clicking.

```typescript
async function fillAutocomplete(page: Page, label: string, searchText: string): Promise<void> {
  // Type into the autocomplete input scoped by its label
  const group = page
    .locator('.oxd-input-group')
    .filter({ has: page.locator('.oxd-label', { hasText: label }) });

  await group.locator('.oxd-autocomplete-text-input input').fill(searchText);

  // Wait for suggestions — a "Searching..." state appears first
  const dropdown = page.locator('.oxd-autocomplete-dropdown');
  await dropdown.waitFor({ state: 'visible', timeout: 10000 });

  // Click the first matching option
  await dropdown.locator('.oxd-autocomplete-option').first().click();
  await dropdown.waitFor({ state: 'hidden', timeout: 5000 });
}
```

For cases where a specific option must be selected (not just the first):

```typescript
await dropdown.locator('.oxd-autocomplete-option', { hasText: 'John Smith' }).click();
```

---

## 4. Date Picker

The date input accepts typed values. The placeholder format on the live demo is
`yyyy-dd-mm` — verify this before writing date helpers. Do not click the
calendar icon unless testing the calendar widget specifically; typing is faster
and more reliable.

```typescript
async function fillDate(page: Page, label: string, dateValue: string): Promise<void> {
  // dateValue must match the field's placeholder format, e.g. "2025-15-06"
  const group = page
    .locator('.oxd-input-group')
    .filter({ has: page.locator('.oxd-label', { hasText: label }) });

  const input = group.locator('.oxd-date-input input');
  await input.clear();
  await input.fill(dateValue);

  // Press Tab to confirm and close any calendar popup
  await input.press('Tab');
}
```

**Important:** The date format placeholder on the live demo is `yyyy-dd-mm`,
not `yyyy-mm-dd`. Pass dates in the format the field expects, e.g. `2025-15-06`
for 15 June 2025.

---

## 5. Checkbox

```typescript
// Check a checkbox scoped by its label text
async function checkBox(page: Page, label: string): Promise<void> {
  await page
    .locator('label.oxd-checkbox-wrapper')
    .filter({ hasText: label })
    .locator('input[type="checkbox"]')
    .check();
}

// Uncheck
async function uncheckBox(page: Page, label: string): Promise<void> {
  await page
    .locator('label.oxd-checkbox-wrapper')
    .filter({ hasText: label })
    .locator('input[type="checkbox"]')
    .uncheck();
}
```

---

## 6. Toggle / Switch

OrangeHRM uses a custom toggle that wraps a hidden `input.oxd-switch-input`.
Click the visible label element to toggle it.

```typescript
// Toggle by clicking its parent label
async function clickToggle(page: Page, label: string): Promise<void> {
  await page
    .locator('.oxd-input-group')
    .filter({ has: page.locator('.oxd-label', { hasText: label }) })
    .locator('.oxd-switch-wrapper')
    .click();
}
```

---

## 7. Clearing and Re-filling a Field

```typescript
// Clear a text input before filling with new value
const input = page
  .locator('.oxd-input-group')
  .filter({ has: page.locator('.oxd-label', { hasText: 'Middle Name' }) })
  .locator('.oxd-input');

await input.clear();
await input.fill('NewValue');
```

---

## Rules and Constraints

- **Do** scope every form control to its `.oxd-input-group` wrapper using the
  visible label text.
- **Do** wait for autocomplete and dropdown panels to appear before clicking options.
- **Do** use `.clear()` before `.fill()` when updating an existing value.
- **Do** press `Tab` after filling a date input to close any calendar popup.
- **Do not** use native `<select>` interaction (`selectOption()`) on OrangeHRM
  dropdowns — they are custom components.
- **Do not** use `page.type()` — use `page.fill()` which replaces the full value.
- **Do not** assert on form field values without first waiting for the spinner
  to disappear.

---

## OrangeHRM-Specific Observations (verified live)

- Required fields show `.oxd-label--required` on their label. After submitting
  an empty required field, `.oxd-input-field-error-message` appears below the
  field with the text `"Required"`.
- The Employee Name autocomplete on PIM and Leave shows a `"Searching..."`
  interim state inside the dropdown before results load. The dropdown is already
  visible at this point but has no clickable options yet — wait for
  `.oxd-autocomplete-option` to be present.
- Some dropdowns have a `"-- Select --"` placeholder as the first option. This
  option has an empty string value. Never select it intentionally.
- The Add Employee form auto-generates an Employee ID when the page loads. This
  ID can be edited. On the shared demo, concurrent users may cause the
  pre-filled ID to already be taken by the time the form is submitted — always
  use a uniquely generated ID.
- Multi-select fields (e.g., Reviewers in Performance) are distinct from
  single-select autocomplete. They keep the dropdown open after each selection.
  Click each option then click outside the dropdown to close it.
