---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# 05 – Navigation

## Purpose

Defines how to navigate between OrangeHRM modules using the side menu and
horizontal sub-menu, how to read the breadcrumb to confirm the current page,
and the exact visible labels for every menu item verified on the live application.

---

## When Kiro Should Apply It

- When a test needs to reach any module or sub-page after login.
- When generating page object navigation methods.
- When asserting that the correct page loaded after a menu click.

---

## Side Menu Navigation

Click the matching `.oxd-main-menu-item` by its visible label text, then wait
for the page spinner to disappear.

```typescript
// Navigate to a top-level module
async function navigateToModule(page: Page, label: string): Promise<void> {
  await page.locator('.oxd-main-menu-item')
    .filter({ hasText: label })
    .click();
  await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
}
```

Usage examples:
```typescript
await navigateToModule(page, 'Admin');
await navigateToModule(page, 'PIM');
await navigateToModule(page, 'Leave');
await navigateToModule(page, 'Time');
await navigateToModule(page, 'Recruitment');
await navigateToModule(page, 'My Info');
await navigateToModule(page, 'Performance');
await navigateToModule(page, 'Dashboard');
await navigateToModule(page, 'Directory');
await navigateToModule(page, 'Maintenance');
await navigateToModule(page, 'Claim');
await navigateToModule(page, 'Buzz');
```

---

## Sub-Menu Navigation

After navigating to a module, the horizontal top sub-menu appears. Click the
matching `.oxd-topbar-body-nav-tab-item` by its visible label text.

```typescript
async function navigateToSubMenu(page: Page, label: string): Promise<void> {
  await page.locator('.oxd-topbar-body-nav-tab-item')
    .filter({ hasText: label })
    .click();
  await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });
}
```

---

## Sub-Menu Labels by Module (verified live)

| Module | Sub-menu items |
|--------|---------------|
| **Admin** | User Management, Job, Organization, Qualifications, Nationalities, Corporate Branding, Configuration |
| **PIM** | Employee List, Add Employee, Reports, Configuration |
| **Leave** | Apply, My Leave, Entitlements, Reports, Leave List, Assign Leave, Leave Calendar, Work Week, Holidays, Leave Types, Leave Period |
| **Time** | Timesheets, Attendance, Reports, Project Info |
| **Recruitment** | Vacancies, Candidates |
| **My Info** | Personal Details, Contact Details, Emergency Contacts, Dependents, Immigration, Job, Salary, Tax Exemptions, Report To, Qualifications, Social Media, Photo |
| **Performance** | Configure, Manage Reviews, My Trackers, Employee Trackers |
| **Claim** | Submit Claim, My Claims, Employee Claims, Configuration |

Dashboard, Directory, Maintenance, and Buzz have no horizontal sub-menu.

---

## Breadcrumb Assertion

After navigation, assert the breadcrumb to confirm the correct page loaded.

```typescript
async function getBreadcrumb(page: Page): Promise<string> {
  return (await page.locator('.oxd-breadcrumb').innerText()).trim();
}
```

```typescript
// Assert breadcrumb after navigating to User Management
await navigateToModule(page, 'Admin');
await navigateToSubMenu(page, 'User Management');
const crumb = await getBreadcrumb(page);
expect(crumb).toContain('User Management');
```

---

## Page Heading Assertion

On list pages the `h6.oxd-text` elements are the **breadcrumb** (for example
"Admin" and "User Management"), not the page title. The page title is the card
heading `h5.oxd-text` (verified live on the two routes marked below).

```typescript
await expect(page.locator('h5.oxd-text', { hasText: 'System Users' })).toBeVisible();
```

Headings per route (rows not marked "verified" are unconfirmed):

| Route | Heading text |
|-------|-------------|
| `/admin/viewSystemUsers` | System Users (`h5`, verified) |
| `/pim/viewEmployeeList` | Employee Information (`h5`, verified) |
| `/pim/addEmployee` | Add Employee |
| `/leave/viewLeaveList` | Leave List |
| `/recruitment/viewCandidates` | Candidates |
| `/directory/viewDirectory` | Directory |

---

## Rules and Constraints

- **Do** always navigate through the UI menu, not via `page.goto()`, except in
  `beforeEach` hooks where direct URL navigation is used to skip unrelated UI
  steps for speed.
- **Do** wait for `.oxd-loading-spinner` to disappear after every menu click.
- **Do** assert the breadcrumb or page heading after navigation to confirm the
  correct page loaded.
- **Do not** rely on URL change alone to confirm navigation — the SPA updates
  the URL before the view renders.
- **Do not** use `page.waitForTimeout()` between menu clicks.

---

## OrangeHRM-Specific Observations (verified live)

- The side menu is always visible on the 1280 × 720 viewport set in
  `playwright.config.ts`. It does not collapse at that width.
- Clicking **Maintenance** triggers a re-authentication dialog even when already
  logged in. Wait for `.oxd-dialog-container-default` to appear and fill in the
  password before the module loads.
- The **My Info** module is the logged-in employee's own profile. Its sub-menu
  tabs are the same as the PIM employee profile tabs.
- Sub-menu items render inside `.oxd-topbar-body-nav-tab-item`. The active tab
  has an additional `.--active` modifier class that can be used to assert which
  sub-menu is currently selected.
