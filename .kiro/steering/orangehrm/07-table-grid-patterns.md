---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# 07 – Table and Grid

## Purpose

Defines how to read table rows, locate a specific row by cell text, click row
action buttons (edit, delete), read the record count, paginate, and confirm
deletion. OrangeHRM tables are custom components — not native HTML tables —
and require specific interaction patterns.

---

## When Kiro Should Apply It

- When a test needs to find, verify, or act on a row in any OrangeHRM data
  table (Employee List, User Management, Leave List, Candidates, etc.).
- When asserting on the number of records returned by a search.
- When navigating across multiple pages of results.
- When deleting a record and confirming the deletion dialog.

---

## Table Structure (verified live)

```
.oxd-table
  .oxd-table-header          ← column headings
  .oxd-table-card            ← one data row  (also matches [role="row"])
    [role="cell"]            ← one cell per column
      .oxd-table-cell-actions  ← last cell: action icon buttons
        button.oxd-icon-button  ← edit (pencil), delete (trash), etc.
```

Record count text sits outside the table in
`.orangehrm-horizontal-padding .oxd-text` and reads e.g. `"(5) Records Found"`.

---

## Patterns Reference

### 1. Wait for the table to finish loading

```typescript
await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
await page.locator('.oxd-table-card').first().waitFor({ state: 'visible', timeout: 10000 });
```

### 2. Count visible rows

```typescript
const rowCount = await page.locator('.oxd-table-card').count();
```

### 3. Read the record count label

```typescript
const countText = await page
  .locator('.orangehrm-horizontal-padding .oxd-text')
  .first()
  .innerText();
// countText === "(5) Records Found"
const count = parseInt(countText.match(/\((\d+)\)/)?.[1] ?? '0', 10);
```

### 4. Find a row by cell text

```typescript
function getRowByText(page: Page, cellText: string) {
  return page.locator('.oxd-table-card').filter({ hasText: cellText });
}
```

### 5. Read a cell value from a known row

```typescript
// Get the text of the second cell in the row that contains "John Smith"
const row = getRowByText(page, 'John Smith');
const jobTitle = await row.locator('[role="cell"]').nth(2).innerText();
```

### 6. Click the Edit button on a row

OrangeHRM row action buttons are icon-only with no accessible name. The first
icon button is typically Edit (pencil), the second is Delete (trash). Verify
the order on the specific page being tested.

```typescript
// Click Edit on the row containing "John Smith"
const row = getRowByText(page, 'John Smith');
await row.locator('button.oxd-icon-button').first().click();
await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
```

### 7. Delete a row and confirm

```typescript
async function deleteRow(page: Page, cellText: string): Promise<void> {
  // Click Delete on the matching row, matched by its trash icon (not position)
  const row = page.locator('.oxd-table-card').filter({ hasText: cellText });
  await row.locator('button.oxd-icon-button:has(.bi-trash)').click();

  // Confirm the delete dialog
  const dialog = page.locator('.oxd-dialog-container-default');
  await dialog.waitFor({ state: 'visible', timeout: 10000 });
  await dialog.getByRole('button', { name: 'Yes, Delete' }).click();

  // Wait for dialog to close and table to refresh
  await dialog.waitFor({ state: 'hidden', timeout: 10000 });
  await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });

  // Confirm the success toast. Deleting the last row of a filtered list also
  // raises an "Info / No Records Found" toast, so target the success variant.
  const toast = page.locator('.oxd-toast--success');
  await toast.waitFor({ state: 'visible', timeout: 10000 });
  await toast.waitFor({ state: 'hidden', timeout: 10000 });
}
```

### 8. Bulk select and delete

```typescript
// Select all rows via the header checkbox, then click the top-level Delete button
await page.locator('.oxd-table-header input[type="checkbox"]').check();
await page.getByRole('button', { name: 'Delete Selected' }).click();

const dialog = page.locator('.oxd-dialog-container-default');
await dialog.waitFor({ state: 'visible', timeout: 10000 });
await dialog.getByRole('button', { name: 'Yes, Delete' }).click();
await dialog.waitFor({ state: 'hidden', timeout: 10000 });
await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
```

### 9. Pagination — navigate to next page

```typescript
async function goToNextPage(page: Page): Promise<void> {
  const nextButton = page.locator('.oxd-pagination-page-item button[aria-label="Next"]');
  await nextButton.click();
  await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
  await page.locator('.oxd-table-card').first().waitFor({ state: 'visible', timeout: 10000 });
}
```

### 10. Assert a row is absent (after delete)

```typescript
// After deletion, confirm the row no longer appears
await expect(page.locator('.oxd-table-card').filter({ hasText: employeeName })).toHaveCount(0);
```

---

## Rules and Constraints

- **Do** always wait for the spinner to disappear before reading row data.
- **Do** scope row action buttons to their specific row using `.filter({ hasText })`.
- **Do** wait for the confirm dialog to appear before clicking Yes, Delete.
- **Do** wait for the spinner after confirming delete before making assertions.
- **Do not** use `nth()` on `.oxd-table-card` to target a specific record —
  row order can change. Filter by cell text instead.
- **Do not** use `innerHTML()` or `textContent()` to read cell values — use
  `innerText()` which returns visible text only.
- **Do not** interact with rows created by other concurrent demo users. Always
  filter by the unique value your test created (see
  #[[file:.kiro/steering/orangehrm/09-test-data-cleanup.md]]).

---

## OrangeHRM-Specific Observations (verified live)

- The default page size is 50 rows. The page size selector is in the footer of
  the table. For tests that need to find a specific record, search/filter first
  rather than paginating through all rows.
- The record count label format is `"(N) Records Found"` — always with
  parentheses and a capital R.
- After a successful delete, the toast reads `"Successfully Deleted"`.
- After a successful save/update, the toast reads `"Successfully Saved"` or
  `"Successfully Updated"`.
- The checkbox column is the first column in Admin > User Management and
  PIM > Employee List. In other modules it may not be present.
- Action button order differs between modules. In Admin > User Management the
  trash (Delete) icon is the **first** button and the pencil (Edit) the second
  (verified live). Match row buttons by icon (`:has(.bi-trash)`,
  `:has(.bi-pencil-fill)`) rather than by `nth()`.
