---
inclusion: always
---

# 02 – Locator Strategy

## Purpose

Defines the preferred order for locating elements in OrangeHRM and documents
the application-specific CSS classes and patterns that appear across all
modules. Kiro must follow this priority order in every selector it writes.

---

## When Kiro Should Apply It

- Every time a locator is written for any OrangeHRM page or page object.
- When reviewing or refactoring existing locators.
- When the seed knowledge selector differs from what is observed live.

---

## Locator Priority Order

Use the first strategy that uniquely identifies the element. Move to the next
only when the previous cannot produce a stable, unique match.

| Priority | Strategy | Playwright API | When to use |
|----------|----------|---------------|-------------|
| 1 | ARIA role + accessible name | `page.getByRole('button', { name: 'Save' })` | Buttons, links, checkboxes, radios |
| 2 | Label text | `page.getByLabel('Username')` | Form inputs that have an associated `<label>` |
| 3 | Placeholder text | `page.getByPlaceholder('Type for hints...')` | Inputs with a placeholder but no reliable label |
| 4 | Visible text | `page.getByText('Successfully Saved')` | Toast messages, headings, static labels |
| 5 | Label-scoped `.oxd-*` class | see OrangeHRM patterns below | Fields where label association is unreliable |
| 6 | CSS attribute selector | `page.locator('input[name="username"]')` | Login form (has reliable `name` attributes) |
| 7 | OrangeHRM structural class | `page.locator('.oxd-table-row')` | Table rows, pagination, containers |
| Last | `:nth-child` / positional | avoid | Only when no other strategy works; document why |

**Never use absolute XPath.** If a positional selector is unavoidable, add a
comment explaining why and what to watch for when the layout changes.

---

## OrangeHRM-Specific Selector Reference

These selectors were verified against the live demo application.

### Layout

| Element | Selector |
|---------|---------|
| Side menu item | `.oxd-main-menu-item` |
| Side menu item label | `.oxd-main-menu-item span` |
| Top sub-menu tab | `.oxd-topbar-body-nav-tab-item` |
| User dropdown trigger | `.oxd-userdropdown-tab` |
| Breadcrumb container | `.oxd-breadcrumb` |
| Page main heading | `h6.oxd-text` |

### Form Controls

| Element | Selector |
|---------|---------|
| Form input group wrapper | `.oxd-input-group` |
| Input label | `.oxd-input-group .oxd-label` |
| Text input | `.oxd-input` |
| Text input (by label scope) | `.oxd-input-group:has(.oxd-label:text("Label")) .oxd-input` |
| Dropdown trigger | `.oxd-select-text` |
| Dropdown options panel | `.oxd-select-dropdown` |
| Dropdown option item | `.oxd-select-dropdown [role="option"]` |
| Autocomplete input | `.oxd-autocomplete-text-input input` |
| Autocomplete suggestions panel | `.oxd-autocomplete-dropdown` |
| Autocomplete option item | `.oxd-autocomplete-dropdown .oxd-autocomplete-option` |
| Date input | `.oxd-date-input input` |
| Checkbox | `label.oxd-checkbox-wrapper input[type="checkbox"]` |
| Toggle/switch | `.oxd-switch-input` |
| File input (hidden) | `input[type="file"]` |

### Validation and Feedback

| Element | Selector |
|---------|---------|
| Inline field error | `.oxd-input-field-error-message` |
| Required indicator | `.oxd-label--required` |
| Toast notification | `.oxd-toast` |
| Toast message text | `.oxd-toast-content .oxd-text` |
| Alert banner (login error) | `.oxd-alert-content` |

### Tables and Grids

| Element | Selector |
|---------|---------|
| Table container | `.oxd-table` |
| Table header row | `.oxd-table-header` |
| Table data row | `.oxd-table-card` or `[role="row"]` |
| Table cell | `[role="cell"]` |
| Record count text | `.orangehrm-horizontal-padding .oxd-text` |
| Pagination container | `.oxd-pagination` |
| Pagination page button | `.oxd-pagination-page-item button` |

### Loaders and Dialogs

| Element | Selector |
|---------|---------|
| Full-page spinner | `.oxd-loading-spinner` |
| Form-level loader | `.oxd-form-loader` |
| Confirm dialog container | `.oxd-dialog-container-default` |
| Dialog confirm button | `.oxd-dialog-container-default button:has-text("Yes, Delete")` |
| Dialog cancel button | `.oxd-dialog-container-default button:has-text("No, Cancel")` |

### Action Buttons (common)

| Button | Locator |
|--------|--------|
| Primary Save / Search | `page.getByRole('button', { name: 'Save' })` |
| Secondary Cancel | `page.getByRole('button', { name: 'Cancel' })` |
| Add / New record | `page.getByRole('button', { name: 'Add' })` |
| Search (filter panel) | `page.getByRole('button', { name: 'Search' })` |
| Reset (filter panel) | `page.getByRole('button', { name: 'Reset' })` |
| Delete (row action) | row-scoped `.oxd-icon-button` with trash icon |
| Edit (row action) | row-scoped `.oxd-icon-button` with pencil icon |

---

## Label-Scoped Input Pattern

OrangeHRM labels are **not reliably linked** to their inputs via `for`/`id`
pairs. Use the `.oxd-input-group` wrapper to scope a label to its input:

```typescript
// Preferred: scope the input by its visible label text
const firstNameInput = page
  .locator('.oxd-input-group')
  .filter({ has: page.locator('.oxd-label', { hasText: 'First Name' }) })
  .locator('.oxd-input');
```

This pattern works for text inputs, dropdowns, autocomplete fields, and date
pickers by substituting the final `.oxd-input` selector with the appropriate
control selector from the table above.

---

## OrangeHRM-Specific Observations (verified live)

- The login form at `/web/index.php/auth/login` does have reliable `name`
  attributes: `input[name="username"]` and `input[name="password"]`. Use these
  for the login page only.
- Date field placeholder is `yyyy-dd-mm` on the live demo (not `yyyy-mm-dd`).
  Always verify the placeholder before writing date input helpers.
- Autocomplete fields show a "Searching..." interim state before the
  `.oxd-autocomplete-dropdown` appears. Wait for the dropdown to be visible
  before clicking any option.
- Icon-only action buttons (edit, delete) have no accessible name. Scope them
  to their table row to avoid ambiguity:
  ```typescript
  const row = page.locator('.oxd-table-card').filter({ hasText: employeeName });
  // Match the button by its icon, not its position: on Admin > User Management
  // the trash (delete) icon is the FIRST button and the pencil (edit) the second.
  await row.locator('button.oxd-icon-button:has(.bi-trash)').click();        // delete
  await row.locator('button.oxd-icon-button:has(.bi-pencil-fill)').click();  // edit
  ```
- The side menu collapses to icon-only on narrow viewports. The `.oxd-main-menu-item`
  locator still matches when collapsed because the text is in the DOM.
