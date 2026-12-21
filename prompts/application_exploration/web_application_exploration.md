# Web Application Exploration – Initial Assessment

## 1. Application Access Details

Provide the following information before starting. If any detail is not applicable, proceed with the available information.

| Field | Value |
|-------|-------|
| Application Name | [Enter Application Name] |
| Application Type | Web Application |
| Base URL | [Enter Base URL] |
| Username | [Enter Username, if required] |
| Password | [Enter Password, if required] |
| Browser | [Chrome / Firefox / Edge / Safari] |
| Additional Notes | [Enter any context relevant to the application] |

> Never expose passwords, tokens, session cookies, or other sensitive values in the exploration report.

---

## 2. Objective

Before designing or building a test automation framework, perform a thorough and systematic exploration of the entire web application. The goal is to build a complete functional understanding of the application's structure, modules, pages, UI components, business workflows, validations, and observable behaviours.

The findings from this exploration will be used in the next phase to:

- Design the automation framework architecture.
- Define Page Object Model structure.
- Identify reusable utilities and helpers.
- Plan test scenario coverage.
- Design test data strategy.
- Determine locator and synchronisation strategies.

This activity is strictly limited to exploration and observation. No automation development, test script writing, or data modification is permitted at this stage.

---

## 3. Exploration Instructions

Work through every section below in order. Do not skip sections. Mark any section as partially explored or inaccessible if it cannot be fully completed, and document the reason.

---

### Section A — Application Access and Initial Observation

1. Open the provided Base URL in the specified browser.
2. Observe the initial page state before performing any action:
   - Page title shown in the browser tab.
   - Page heading and visible content.
   - Layout structure (header, navigation, sidebar, main content area, footer).
   - Branding elements (logo, colour scheme, typography).
   - Any visible version number, environment indicator, or deployment tag.
3. Determine whether authentication is required:
   - If yes, log in using the provided credentials.
   - Observe the login form structure, field labels, field types, placeholder text, and button labels.
   - Observe the post-login landing page, URL change, and authenticated header state.
   - If authentication fails, document the error message and stop.
4. Record the authenticated user's role and any visible role indicator in the application UI.
5. Identify the top-level navigation structure (main menu, side menu, top bar, tabs).

---

### Section B — Navigation and Module Discovery

1. Identify every accessible top-level navigation item (menus, tabs, icons, links).
2. For each top-level item, expand or click to reveal sub-menus, nested options, and child pages.
3. Build a complete navigation map of the application:
   - Top-level module name.
   - Sub-menu items.
   - Child pages or tabs within each section.
   - URL path for each accessible page.
4. Identify any role-based access restrictions:
   - Modules visible but inaccessible (greyed out, permission denied).
   - Modules not visible to the current role.
   - Pages that redirect to an access-denied screen.
5. Identify how navigation state is reflected in the UI:
   - Active menu highlighting.
   - Breadcrumb trail.
   - Page heading changes.
   - URL changes.
6. Identify any deep-link or direct URL access behaviour.

---

### Section C — Page-Level Exploration

For every accessible page, systematically explore and document the following. Work through each page completely before moving to the next.

#### Page Identification
- Page name and purpose.
- Parent module and sub-module.
- Full URL and navigation path to reach the page.
- Page heading text.

#### Page Layout and Structure
- Overall page layout (single column, two-column, tabbed, wizard-style).
- Visible sections and their purposes.
- Tab structure within the page, if any.
- Expandable or collapsible sections.

#### Interactive Elements
Document every interactive element visible on the page:

| Element Type | Label / Name | Purpose | Behaviour |
|---|---|---|---|
| Text input | [Label] | [Purpose] | [Accepts text, has placeholder, max length observable] |
| Password input | [Label] | [Purpose] | [Masked, toggle visibility if present] |
| Dropdown | [Label] | [Purpose] | [Options available, default selected value] |
| Autocomplete | [Label] | [Purpose] | [Triggers on keypress, shows suggestions] |
| Date picker | [Label] | [Purpose] | [Date format, calendar widget or text input] |
| Checkbox | [Label] | [Purpose] | [Checked / unchecked default state] |
| Radio button group | [Group Label] | [Purpose] | [Options, default selection] |
| Toggle / Switch | [Label] | [Purpose] | [On / Off states] |
| Button | [Label] | [Purpose] | [Primary / Secondary / Destructive style] |
| Link | [Label] | [Destination] | [Opens in same tab / new tab] |
| File upload | [Label] | [Purpose] | [Accepted file types if visible] |
| Table | [Name] | [Purpose] | [Columns, sorting, filtering, pagination] |
| Search field | [Label] | [Purpose] | [Instant search or submit required] |
| Pagination | — | — | [Page size, navigation controls] |

#### Mandatory and Optional Fields
- Identify which fields are marked as required (asterisk, label text, or visual indicator).
- Identify optional fields.

#### Buttons and Actions
- Label of every button.
- Expected action triggered by each button.
- Primary action button vs secondary / cancel button.
- Destructive action buttons (delete, remove, reset).

#### Tables and Data Grids
- Column names and data types displayed.
- Sorting behaviour (clickable column headers).
- Filtering options (inline or separate filter panel).
- Pagination controls and default page size.
- Row-level actions (edit, delete, view, download).
- Empty state message when no records are available.
- Record count indicator.

---

### Section D — Form and Validation Exploration

Explore forms without submitting any request that would create, update, or delete application data.

For every form discovered, document:

#### Field-Level Observations
- Field label text.
- Placeholder text.
- Input type (text, email, number, password, date, file, etc.).
- Visible character limits or format restrictions.
- Mandatory / optional status.

#### Validation Behaviour
Observe validation messages where they are already visible or triggered by safe interactions (focus, blur, format mismatch):

- Required field validation message text.
- Format validation message text (e.g., invalid email format).
- Minimum / maximum length indicators.
- Numeric or alphanumeric restrictions.
- Dropdown default and available options.
- Autocomplete suggestion behaviour.
- Date picker format and restrictions.

#### Form Actions
- Save / Submit button label.
- Cancel / Reset button label.
- Confirmation dialogs triggered by form actions.
- Observable success messages (from pre-existing records, not new submissions).
- Observable error messages.

> Do not submit any form that would create, modify, or delete application data. If a form cannot be fully explored without submission, document the limitation.

---

### Section E — UI Interactions and Application Behaviour

Explore the following interactions safely (without modifying data):

#### Search and Filtering
- Search field location and behaviour.
- Filters available (dropdowns, date range, status filters, text filters).
- Filter panel location (inline, sidebar, modal).
- Reset / Clear filter behaviour.
- Results update trigger (instant or requires Search button click).
- Results displayed in table or list.
- No-results state message.

#### Sorting
- Sortable columns (click to sort).
- Sort direction indicators (ascending / descending).
- Default sort order.

#### Pagination
- Pagination controls (previous, next, page number buttons).
- Page size selector and available options.
- Total record count display.
- Behaviour when navigating to the last page.

#### Modals and Dialogs
- Trigger actions that open modals (Add, Edit, Delete, Confirm).
- Modal title and content.
- Modal action buttons (Confirm, Cancel, Close).
- Modal close behaviour (Escape key, click outside, close button).
- Delete confirmation dialog content and button labels.

#### Notifications and Messages
- Success toast / notification message text and appearance.
- Error toast / notification message text.
- Inline error message text.
- Alert banners.
- Position on screen and auto-dismiss behaviour.

#### Navigation Behaviour
- Breadcrumb navigation text and links.
- Back navigation behaviour.
- Browser back button behaviour.
- Redirect behaviour after form submission (if observable from existing records).
- URL changes on tab or sub-page navigation.

#### Loading States
- Spinner or loader appearance.
- Skeleton screen behaviour.
- Loading overlay behaviour.
- Empty state display.

#### Logout
- Logout trigger (user menu, button, link).
- Post-logout landing page.
- URL after logout.
- Session clearance observable behaviour.

---

### Section F — Business Workflow Exploration

Identify and document the major end-to-end user workflows across modules.

For each workflow:

1. **Workflow name** — a clear, business-meaningful name.
2. **Business purpose** — what this workflow achieves.
3. **Entry point** — module and page where the workflow begins.
4. **Step sequence** — ordered steps describing navigation and interactions.
5. **Page transitions** — which pages are involved and in what order.
6. **Dependencies** — any prerequisites, prior steps, or required data.
7. **Exit point** — where the workflow ends and what state the application is in.
8. **Variations** — alternative paths within the same workflow.

Document workflows that span multiple modules separately. Describe the connection between modules, not just individual page actions.

---

### Section G — Cross-Cutting Observations

Record any observable behaviour that applies across the entire application:

- Authentication timeout or session expiry behaviour.
- Redirect behaviour for unauthenticated access to protected URLs.
- Role-based menu and feature visibility.
- Consistent UI component patterns (same input style, same button style across modules).
- Consistent error message format.
- Consistent toast / notification format.
- Application version or release information.
- Accessibility indicators (focus rings, keyboard navigation, ARIA labels where visible).
- Responsive layout behaviour at different viewport sizes, if observable.
- Language / locale settings visible in the UI.

---

## 4. Exploration Restrictions

This is a read-only, observation-only activity. All of the following restrictions apply without exception.

### File and Project Restrictions
- Do not create, modify, rename, or delete any files or folders in the local project workspace.
- Do not install or uninstall any software or dependencies.
- Do not modify any configuration files.

### Application Data Restrictions
- Do not create any application records.
- Do not update or modify any existing records.
- Do not delete any records.
- Do not submit any form that would trigger a database write, email, payment, notification, or external integration.
- Do not change application settings, roles, permissions, or configurations.
- Do not perform any irreversible or destructive operation.

### Automation Development Restrictions
- Do not write automation scripts, test cases, or test suites.
- Do not create Page Object Model classes.
- Do not create fixtures, utilities, or framework configuration files.
- Do not implement any automation framework component.

### Authentication and Security Restrictions
- Use only the credentials explicitly provided.
- Do not attempt to access resources beyond the authenticated user's permissions.
- Do not attempt unauthorised access, privilege escalation, or authentication bypass.
- Do not perform brute-force, injection, or any attack-style operations.
- Do not expose credentials, tokens, cookies, or any sensitive value in the exploration report.

> If any action risks modifying application data, skip it and document the limitation instead of proceeding.

---

## 5. Expected Exploration Report

After completing the exploration, provide the following structured report directly in the conversation. Do not create any files.

---

### A. Application Overview

- Application name and purpose.
- Base URL.
- Authentication mechanism and login page URL.
- Post-login landing page URL and heading.
- Authenticated user role observed.
- Overall application structure summary.
- Major functional areas identified.

---

### B. Complete Module and Page Inventory

List every accessible module, sub-module, and page explored.

| Module | Sub-module | Page Name | URL Path | Purpose |
|--------|-----------|-----------|----------|---------|
| [Module] | [Sub-module] | [Page Name] | [/path] | [Purpose] |

---

### C. Page-Level Detail

For each page, provide:

- **Page Name and URL**
- **Purpose**
- **Navigation Path** (how to reach it)
- **Key UI Components** (table of elements as defined in Section C)
- **Forms and Fields** (labels, types, mandatory status, visible validations)
- **Actions Available** (buttons, links, row actions)
- **Observable Behaviours** (loading states, empty states, notifications, redirects)

---

### D. Business Workflow Documentation

For each major workflow:

| Field | Detail |
|-------|--------|
| Workflow Name | |
| Business Purpose | |
| Entry Point | |
| Steps | 1. ... 2. ... 3. ... |
| Pages Involved | |
| Dependencies | |
| Exit Point | |
| Variations | |

---

### E. Validation and Error Behaviour Summary

| Page / Form | Field | Validation Type | Message Text | Trigger |
|---|---|---|---|---|
| [Page] | [Field] | [Required / Format / Length] | [Exact message] | [On submit / On blur] |

Include also:
- Toast / notification message texts.
- Alert banner texts.
- Delete confirmation dialog texts.
- Access-denied message texts.

---

### F. UI Component Patterns Reference

Document recurring UI patterns found across the application:

| Pattern | Selector Pattern Observed | Notes |
|---------|--------------------------|-------|
| Primary button | [observed class / attribute] | Used for Save, Submit, Confirm |
| Table row | [observed structure] | |
| Toast notification | [observed class] | Auto-dismisses after N seconds |
| Required field marker | [observed indicator] | |
| Validation error | [observed class] | Appears below the field |
| Loading spinner | [observed class] | |
| Confirm dialog | [observed structure] | |

This section will directly inform locator strategy during framework design.

---

### G. Exploration Limitations

| Item | Description |
|------|-------------|
| Inaccessible pages | [List pages that could not be accessed] |
| Permission-restricted modules | [List modules restricted by role] |
| Broken links | [List broken navigation links observed] |
| Unexplored forms | [Forms not explored due to data modification risk] |
| Unexpected behaviour | [Any anomalies or inconsistent behaviour observed] |
| Shared environment constraints | [Any limitations specific to shared demo or test environments] |

---

### H. Exploration Completion Summary

| Metric | Count |
|--------|-------|
| Modules identified | |
| Total pages identified | |
| Pages fully explored | |
| Pages partially explored | |
| Pages inaccessible | |
| Pages not explored (data risk) | |
| Workflows documented | |
| Remaining gaps | |

Do not mark exploration as complete if accessible pages remain unexplored.

---

## 6. Final Instructions

The application is provided at this stage solely to establish a thorough functional understanding before framework design begins.

The findings from this exploration will drive:
- Test scenario design.
- Page Object Model structure.
- Locator strategy selection.
- Synchronisation strategy.
- Test data requirements.
- Reusable utility design.
- Automation framework architecture.

**At this stage, do the following:**
- Explore the application systematically following every section above.
- Document all findings in the structured report format defined in Section 5.
- Report directly in the conversation — do not create files.

**Do not do any of the following at this stage:**
- Write automation scripts or test cases.
- Create Page Object classes or fixtures.
- Implement framework components.
- Modify application data.
- Create or modify project files.
