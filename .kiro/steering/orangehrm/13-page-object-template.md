---
inclusion: manual
---

# 13 – Page Object Template

## Purpose

Defines the canonical structure for every page object class in this project.
Use this template when creating a new page object for any OrangeHRM module.
Every page object must follow this structure so all page objects are consistent,
importable, and usable by test specs without modification.

---

## When Kiro Should Apply It

- When asked to create a new page object for any OrangeHRM page or module.
- When a test spec requires a page object that does not yet exist.
- When refactoring an existing page object to match project conventions.

---

## Canonical Page Object Structure

```typescript
import { Page, Locator } from '@playwright/test';

export class ExamplePage {

  // ── Locators ────────────────────────────────────────────────────────────────
  // Declare every locator as a readonly property.
  // Follow the locator priority order in 02-locator-strategy.md.

  readonly page:          Page;
  readonly heading:       Locator;
  readonly addButton:     Locator;
  readonly saveButton:    Locator;
  readonly cancelButton:  Locator;
  readonly toast:         Locator;
  readonly spinner:       Locator;

  constructor(page: Page) {
    this.page         = page;
    this.heading      = page.locator('h6.oxd-text').first();
    this.addButton    = page.getByRole('button', { name: 'Add' });
    this.saveButton   = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.toast        = page.locator('.oxd-toast');
    this.spinner      = page.locator('.oxd-loading-spinner');
  }

  // ── Navigation ──────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    // Use direct URL navigation only in beforeEach for speed.
    // Replace the path segment with the verified route from 16-application-overview.md.
    const base = (process.env.WEB_APP_URL ?? '').replace('/web/index.php/auth/login', '');
    await this.page.goto(`${base}/web/index.php/example/viewExample`);
    await this.spinner.waitFor({ state: 'hidden', timeout: 15000 });
  }

  // ── Actions ─────────────────────────────────────────────────────────────────

  async clickAdd(): Promise<void> {
    await this.addButton.click();
    await this.spinner.waitFor({ state: 'hidden', timeout: 10000 });
  }

  async save(): Promise<void> {
    await this.saveButton.click();
    await this.spinner.waitFor({ state: 'hidden', timeout: 10000 });
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await this.spinner.waitFor({ state: 'hidden', timeout: 10000 });
  }

  // ── Form Helpers ─────────────────────────────────────────────────────────────
  // One method per field or logical group of fields.
  // Scope every locator to its .oxd-input-group wrapper.

  async fillTextInput(label: string, value: string): Promise<void> {
    await this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('.oxd-label', { hasText: label }) })
      .locator('.oxd-input')
      .fill(value);
  }

  async selectDropdown(label: string, optionText: string): Promise<void> {
    const group = this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('.oxd-label', { hasText: label }) });

    await group.locator('.oxd-select-text').click();

    const panel = this.page.locator('.oxd-select-dropdown');
    await panel.waitFor({ state: 'visible', timeout: 10000 });
    await panel.locator('[role="option"]', { hasText: optionText }).click();
    await panel.waitFor({ state: 'hidden', timeout: 5000 });
  }

  async fillAutocomplete(label: string, searchText: string): Promise<void> {
    const group = this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('.oxd-label', { hasText: label }) });

    await group.locator('.oxd-autocomplete-text-input input').fill(searchText);

    const dropdown = this.page.locator('.oxd-autocomplete-dropdown');
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    await dropdown.locator('.oxd-autocomplete-option').first().click();
    await dropdown.waitFor({ state: 'hidden', timeout: 5000 });
  }

  // ── Assertions ───────────────────────────────────────────────────────────────
  // Keep assertions here when the check is tightly coupled to the page's
  // own elements. Generic assertions belong in test specs.

  async waitForToast(): Promise<string> {
    await this.toast.waitFor({ state: 'visible', timeout: 10000 });
    const text = await this.toast.locator('.oxd-toast-content .oxd-text').innerText();
    await this.toast.waitFor({ state: 'hidden', timeout: 10000 });
    return text;
  }

  async getHeadingText(): Promise<string> {
    return (await this.heading.innerText()).trim();
  }

}
```

---

## Naming Conventions for Page Objects

| Module / Page | Class name | File name |
|---------------|-----------|-----------|
| Login | `LoginPage` | `LoginPage.ts` |
| Dashboard | `DashboardPage` | `DashboardPage.ts` |
| Admin – User Management | `UserManagementPage` | `UserManagementPage.ts` |
| Admin – Add User | `AddUserPage` | `AddUserPage.ts` |
| PIM – Employee List | `EmployeeListPage` | `EmployeeListPage.ts` |
| PIM – Add Employee | `AddEmployeePage` | `AddEmployeePage.ts` |
| PIM – Employee Profile | `EmployeeProfilePage` | `EmployeeProfilePage.ts` |
| Leave – Apply | `LeaveApplyPage` | `LeaveApplyPage.ts` |
| Leave – Leave List | `LeaveListPage` | `LeaveListPage.ts` |
| Recruitment – Candidates | `CandidatesPage` | `CandidatesPage.ts` |
| Recruitment – Add Candidate | `AddCandidatePage` | `AddCandidatePage.ts` |
| Directory | `DirectoryPage` | `DirectoryPage.ts` |

---

## Rules and Constraints

- **Do** declare all locators as `readonly` properties in the constructor.
- **Do** keep one class per file, one file per page or distinct form.
- **Do** return `Promise<void>` from all action methods.
- **Do** return `Promise<string>` or `Promise<boolean>` from getter/assertion helpers.
- **Do not** import `test` or `expect` inside a page object file.
- **Do not** put test logic (assertions with `expect`) inside page objects, except
  for simple helpers like `waitForToast()` that are used directly by multiple tests.
- **Do not** use `page.waitForTimeout()` in any page object method.
- **Do not** hardcode URLs, credentials, or environment-specific strings — read
  `WEB_APP_URL` from `process.env` as shown in the `goto()` method above.
