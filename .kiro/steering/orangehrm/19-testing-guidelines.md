---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.ts"
---

# OrangeHRM – Testing Guidelines

---

## Critical Flows to Cover

1. Login — valid, invalid, empty, Enter key, logout, session validation
2. Add Employee → verify in Employee List → delete (cleanup)
3. Add System User → verify → delete
4. Apply Leave → Approve via Leave List → verify status change
5. Recruitment: Add Vacancy → Add Candidate → Shortlist
6. Forgot Password — inspect form only, do not submit (triggers server email)

---

## Positive Test Scenarios

- Login with valid credentials → `"Dashboard"` heading visible, URL contains `/dashboard/index`
- Navigate to every module via side menu → page loads, spinner disappears
- Create a record (PIM, Leave, Recruitment) → `"Successfully Saved"` toast appears
- Search with valid criteria → results table loads, record count updates
- Edit an existing record → `"Successfully Updated"` toast
- Delete a record → `"Successfully Deleted"` toast, row absent from table

---

## Negative Test Scenarios

- Submit empty required form → `"Required"` under each mandatory field
- Login with invalid credentials → `"Invalid credentials"` in `.oxd-alert-content`
- Duplicate Employee ID → `"Employee Id already exists"` under Employee ID field
- Duplicate Username → `"Already exists"` under Username field
- Invalid email format in Candidate form
- Login with valid username + wrong password → `"Invalid credentials"` (confirms message does not reveal which field is wrong)

---

## Boundary Scenarios

- 255-character username on login → no crash, appropriate error
- Single-character password → `"Invalid credentials"`
- Employee ID at maximum length

---

## Automation-Critical Component Behaviour

| Component | Rule |
|-----------|------|
| `.oxd-loading-spinner` | Wait for `state: 'hidden'` after every navigation before interacting |
| `.oxd-form-loader` | Wait for `state: 'hidden'` after every Save/Submit |
| `.oxd-toast` | Assert text immediately after action — auto-dismisses in ~3–4 s |
| Autocomplete | Type → wait for `.oxd-autocomplete-dropdown` visible → click `.oxd-autocomplete-option` |
| Custom dropdown | Click `.oxd-select-text` → wait for `.oxd-select-dropdown` visible → click `[role="option"]` |
| Confirm dialog | Wait for visible → click button → wait for hidden → wait for spinner |
| Date input | Type value as `yyyy-dd-mm` → press `Tab` to close calendar popup |
| URL after navigation | URL changes before view renders — always pair `waitForURL()` with an element-level wait |

Full patterns in `.kiro/steering/orangehrm/03-wait-and-synchronization.md` and `.kiro/steering/orangehrm/06-form-control-patterns.md`.

---

## Test Data Rules

- **Prefix record-identifying text:** `QA_<timestamp>_` — e.g. `QA_1718000000000_John`
- **Clean up in `afterEach`:** check record exists before attempting delete
- **Employee ID:** always overwrite the auto-filled value with a timestamp-based ID (`Date.now().toString().slice(-6)`)
- **Usernames:** `QA_<timestamp>` satisfies the 5–40 char unique constraint
- **Never hardcode** Employee IDs, User IDs, or any numeric application identifier
- **Never rely on pre-existing demo records** — they reset periodically

Full rules in `.kiro/steering/orangehrm/09-test-data-cleanup.md`.

---

## Destructive Scenarios — Do Not Automate on This Demo

| Scenario | Reason |
|----------|--------|
| Delete or modify the Admin account | Breaks all other tests and other demo users |
| Change global Language setting | Breaks every test expecting English labels |
| Change Corporate Branding | Affects all concurrent demo users |
| Submit Forgot Password form | Triggers a real server-side email |
| Confirm Maintenance purge | Irreversible data deletion |
| Create candidates and progress beyond Application Initiated | Cannot be UI-deleted; requires Maintenance purge |
| Bulk delete employees | Affects shared demo data |

---

## State-Dependent Workflow Prerequisites

| Workflow | Required Pre-state |
|----------|-------------------|
| Leave > Apply | Leave Type configured + Entitlement assigned to employee |
| Time > Timesheets | Project + Activity created in Time > Project Info |
| Performance > Add Review | KPIs configured for the employee's Job Title |
| PIM > Add User via Create Login toggle | Employee record must be saved first |
| Recruitment > Schedule Interview | Candidate must be in Shortlisted stage |

---

## Session Strategy

Use Playwright `storageState` to authenticate once and share the session across
authenticated UI tests when the authentication setup is implemented.
Until that setup exists, keep login behavior isolated and do not assume
`.auth/user.json` is already available.
The login spec remains responsible for direct login-form coverage.
All non-login specs should avoid duplicating login steps once storage-state setup is active.

See `.kiro/steering/orangehrm/04-authentication-session.md` for the full implementation pattern.

---

## Known Application Bugs Affecting Test Reliability

| Bug | Impact | Mitigation |
|-----|--------|-----------|
| Page error after logout + Back button | Uncaught browser error in logout tests | Report and assess the application error; do not silently suppress it |
| Employee ID race condition | Duplicate ID error on shared demo | Always overwrite auto-filled ID before submitting |
| Language setting changeable by any user | English labels may change mid-CI-run | Check language via API before each spec run if flakiness observed |
| `can't access property "valid"` on Add User (Firefox) | Test may fail on Firefox | Wait for async username validation call to complete before navigating |

Full list in `.kiro/steering/orangehrm/12-retry-and-error-handling.md`.

---

## Framework and Execution Standards

- Generate UI tests in `tests/ui/` using TypeScript and `@playwright/test`.
- Use Page Object Model classes in `pages/` and reusable fixtures in `fixtures/`.
- Keep login and reusable setup out of individual specs unless the spec is
  explicitly testing authentication.
- Prefer role, label, placeholder, and visible-text locators before structural
  CSS locators. Re-query locators after navigation or reload.
- Use Playwright auto-retrying assertions and condition-based waits; do not use
  fixed sleeps.
- Keep tests isolated, avoid shared mutable state, and clean up records the test creates.
- The current Playwright config enables Chromium only. Cross-browser support
  may be added deliberately when browser projects and CI matrix selections are aligned.
- Preserve HTML, Allure, custom HTML, screenshot, video, and trace reporting
  as configured in `playwright.config.ts`.
- CI readiness requires environment variables and secrets, a stable browser
  install step, retry policy, artifact upload, and no destructive demo actions.
