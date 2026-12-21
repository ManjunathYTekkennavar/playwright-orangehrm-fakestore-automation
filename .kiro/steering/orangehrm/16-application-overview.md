---
inclusion: auto
name: application-overview
description: Loaded when the request involves navigation, page structure, URL paths, module layout, or the overall OrangeHRM application architecture
---

# OrangeHRM – Application Overview

## Entry and Authentication

[Observed]
- Login URL: `/web/index.php/auth/login`
- Fields: Username (`input[name="username"]`), Password (`input[name="password"]`)
- Submit: `button[type="submit"]`
- Error banner on failure: `.oxd-alert-content` — text `"Invalid credentials"`
- Post-login landing: `/web/index.php/dashboard/index` — heading `"Dashboard"`
- Logout: `.oxd-userdropdown-tab` → `"Logout"` menu item → redirects to `/auth/login`

## Global Layout

[Observed]
- **Left sidebar** — module navigation icons + labels. Selector: `.oxd-main-menu-item`
- **Top bar** — breadcrumb (left), horizontal sub-menu tabs (centre, `.oxd-topbar-body-nav-tab-item`), user dropdown + search icon (right)
- **Main area** — page heading `h6.oxd-text`, filter panels, tables, forms
- **No navigational footer**

## Full Navigation Hierarchy

### Top-Level Side Menu

| Label | URL Path | Sub-menu |
|-------|----------|---------|
| Dashboard | `/dashboard/index` | None |
| Admin | `/admin/viewAdminModule` | Yes |
| PIM | `/pim/viewPimModule` | Yes |
| Leave | `/leave/viewLeaveModule` | Yes |
| Time | `/time/viewTimeModule` | Yes |
| Recruitment | `/recruitment/viewRecruitmentModule` | Yes |
| My Info | `/pim/viewMyDetails` | Yes (tabs) |
| Performance | `/performance/viewPerformanceModule` | Yes |
| Directory | `/directory/viewDirectory` | None |
| Maintenance | `/maintenance/viewMaintenance` | Yes — re-auth required |
| Claim | `/claim/viewClaim` | Yes |
| Buzz | `/buzz/viewBuzz` | None |

### Sub-menu Items

**Admin:** User Management · Job · Organization · Qualifications · Nationalities · Corporate Branding · Configuration

**PIM:** Employee List · Add Employee · Reports · Configuration

**Leave:** Apply · My Leave · Entitlements · Reports · Leave List · Assign Leave · Leave Calendar · Work Week · Holidays · Leave Types · Leave Period

**Time:** Timesheets · Attendance · Reports · Project Info

**Recruitment:** Vacancies · Candidates

**My Info tabs:** Personal Details · Contact Details · Emergency Contacts · Dependents · Immigration · Job · Salary · Tax Exemptions · Report To · Qualifications · Social Media · Photo

**Performance:** Configure · Manage Reviews · My Trackers · Employee Trackers

**Maintenance:** Purge Records · Access Records

**Claim:** Submit Claim · My Claims · Employee Claims · Configuration

## Shared UI Components

| Component | Selector | Behaviour |
|-----------|---------|-----------|
| Full-page spinner | `.oxd-loading-spinner` | Appears on module navigation load |
| Form-level loader | `.oxd-form-loader` | Appears on Save/Submit |
| Toast notification | `.oxd-toast` | Auto-dismisses ~3–4 s; text in `.oxd-toast-content .oxd-text` |
| Table row | `.oxd-table-card` | Also `[role="row"]` |
| Table cell | `[role="cell"]` | |
| Record count | `.orangehrm-horizontal-padding .oxd-text` | Format: `"(N) Records Found"` |
| Confirm dialog | `.oxd-dialog-container-default` | Delete confirmation + Maintenance re-auth |
| Autocomplete dropdown | `.oxd-autocomplete-dropdown` | Async with debounce; shows "Searching..." first |
| Select dropdown | `.oxd-select-dropdown` | Custom component — not native `<select>` |
| Validation error | `.oxd-input-field-error-message` | Below field; appears on submit only |
| Required marker | `.oxd-label--required` | Orange asterisk on label |

Full selector reference: `.kiro/steering/orangehrm/02-locator-strategy.md`

## Exploration Coverage Ledger

| Module / Area | Status |
|---|---|
| Login page | Explored |
| Dashboard | Explored |
| Admin > User Management | Explored |
| Admin > Job (Job Titles, Pay Grades, Employment Status, Job Categories, Work Shifts) | Explored |
| Admin > Organization (General Information, Locations, Structure) | Explored |
| Admin > Qualifications (Skills, Education, Licenses, Languages, Memberships) | Explored |
| Admin > Nationalities | Explored |
| Admin > Corporate Branding | Explored |
| Admin > Configuration > Email, Localization, Modules, Language Packages | Explored |
| Admin > Configuration > LDAP, Social Media Auth, OAuth | Partially explored — requires infrastructure not available on demo |
| PIM > Employee List | Explored |
| PIM > Add Employee | Explored |
| PIM > Employee Profile — all 13 tabs | Explored |
| PIM > Reports | Explored |
| PIM > Configuration (Optional Fields, Custom Fields, Data Import, Termination Reasons) | Explored |
| Leave > Apply, My Leave, Entitlements, Reports, Leave List, Assign Leave | Explored |
| Leave > Leave Calendar | Explored |
| Leave > Configuration (Work Week, Holidays, Leave Types, Leave Period) | Explored |
| Time > Timesheets (My Timesheets, Employee Timesheets) | Explored |
| Time > Attendance (Punch In/Out, My Records, Employee Records, Configuration) | Explored |
| Time > Project Info (Projects, Customers) | Explored |
| Time > Reports | Explored |
| Recruitment > Vacancies | Explored |
| Recruitment > Candidates + Pipeline stages | Explored |
| My Info — all tabs | Explored |
| Performance > Configure (KPIs, Trackers) | Explored |
| Performance > Manage Reviews | Explored |
| Performance > My Trackers / Employee Trackers | Explored |
| Directory | Explored |
| Maintenance > Purge Records | Partially explored — re-authentication gate not bypassed |
| Maintenance > Access Records | Partially explored — re-authentication gate not bypassed |
| Claim > Submit Claim, My Claims, Employee Claims | Explored |
| Claim > Configuration (Claim Types, Expense Types) | Explored |
| Buzz | Explored |
| Public Careers page `/recruitmentApply/jobs.html` | Explored |
