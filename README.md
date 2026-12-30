# Playwright + TypeScript UI and API Automation Framework

> End-to-end test automation for the **OrangeHRM** web application (UI) and the **FakeStore REST API** (API), built on Playwright Test and TypeScript, with AI-assisted development through Kiro steering files and reusable prompts.

[![Playwright](https://img.shields.io/badge/Playwright_Test-1.66.1-45ba4b?logo=playwright)](https://playwright.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.1.2-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js)](https://nodejs.org/)
[![Allure](https://img.shields.io/badge/allure--playwright-3.16.0-orange)](https://www.npmjs.com/package/allure-playwright)
[![GitHub Actions](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions)](.github/workflows/playwright.yml)
[![Jenkins](https://img.shields.io/badge/CI-Jenkins-D24939?logo=jenkins)](Jenkinsfile)

---

## Table of Contents

1. [Overview](#overview)
2. [Key Features](#key-features)
3. [Framework Architecture](#framework-architecture)
4. [Project Structure](#project-structure)
5. [Detailed Folder and File Breakdown](#detailed-folder-and-file-breakdown)
6. [Technology Stack](#technology-stack)
7. [Prerequisites](#prerequisites)
8. [Major Prompts and Their Utilization](#major-prompts-and-their-utilization)
9. [Kiro Steering Implementation](#kiro-steering-implementation)
10. [Quick Start](#quick-start)
11. [Environment Configuration](#environment-configuration)
12. [Test Suites and Tags](#test-suites-and-tags)
13. [Running Tests](#running-tests)
14. [Test Execution Flow](#test-execution-flow)
15. [Page Object Model (POM)](#page-object-model-pom)
16. [API Testing](#api-testing)
17. [Data-Driven Testing](#data-driven-testing)
18. [Reporting](#reporting)
19. [CI/CD with GitHub Actions and Jenkins](#cicd-with-github-actions-and-jenkins)
20. [Utilities and Helper Functions](#utilities-and-helper-functions)
21. [Coding Standards and Best Practices](#coding-standards-and-best-practices)
22. [Troubleshooting and Common Issues](#troubleshooting-and-common-issues)
23. [Contribution Guidelines](#contribution-guidelines)

---
## Test Case Documention
https://docs.google.com/spreadsheets/d/1nSCv0o9S5Oc6kYDNVI4Di4tFG4VnTWPr83TGdm1EILI/edit?usp=sharing

## Overview

### What the framework automates

| Layer | Application under test | Automated coverage |
|---|---|---|
| **Web UI** | [OrangeHRM Open Source demo](https://opensource-demo.orangehrmlive.com/) (Vue 3 single-page HRMS) | **Login workflows** (10 specs): valid login, empty form, invalid credentials, wrong password, Enter-key submit, forgot-password cancel and submit, logout, unauthenticated redirect, authenticated redirect. **Admin workflows** (10 specs): System Users search and reset, Add User validation and dropdown options, create and delete a QA user, and five Admin-to-PIM integration checks. |
| **REST API** | [FakeStore API](https://fakestoreapi.com) | **20 tests in 11 specs**: authentication (valid and invalid login), Products, Users and Carts (get all, get by ID, negative unknown-ID cases, and create/update/delete). |

In total, the framework holds **40 tests in 31 spec files** (verified with `npx playwright test --list`).

### Why it exists

OrangeHRM is a shared public demo: data resets periodically, other people create and delete records concurrently, and the server is often slow. FakeStore throttles CI runners. The framework was built to produce **reliable, repeatable results against unreliable targets**, which drives most of its design:

- UI tests synchronise on the server requests they trigger rather than on fixed sleeps.
- Tests never depend on pre-existing demo data. They read live data, or create their own `QA_<timestamp>` records and delete them afterwards.
- Navigation retries transient failures, and reports record each retry.
- CI runs the API suite against an in-process mock of FakeStore so throttling cannot fail the pipeline.

### Design philosophy

| Principle | How it is applied |
|---|---|
| **Separation of concerns** | Specs describe *what* is tested; page objects, fixtures and utilities hold *how*. Locators live in page objects, not specs. |
| **Reusability** | Shared helpers for navigation (`utils/navigation.ts`), tables (`utils/oxdTable.ts`), text matching (`utils/textMatchers.ts`) and the employee autocomplete (`utils/employeeAutocomplete.ts`) are used by several page objects. |
| **Dependency injection** | Page objects and a cleanup tracker are provided through Playwright fixtures, so specs never construct them manually. |
| **Configuration over code** | URLs and credentials come from environment variables; nothing environment-specific is hardcoded in specs. |
| **Extensibility** | New coverage follows existing templates: a page object in `pages/`, a fixture entry, a spec in `tests/ui/<suite>/` or `tests/api/<resource>/`, and a scenario prompt in `prompts/`. |
| **AI-assisted consistency** | Kiro steering files in [`.kiro/steering/orangehrm/`](.kiro/steering/orangehrm/) encode project rules so that generated code follows the same conventions as hand-written code. |

---

## Key Features

Only capabilities present in the repository are listed. Partial implementations are labelled.

| Feature | What it does | Benefit |
|---|---|---|
| **Playwright UI automation** | 20 OrangeHRM UI tests in `tests/ui/`, run on the `webkit` (Desktop Safari) project. | Real-browser coverage of login and Admin workflows. |
| **API automation** | 20 FakeStore tests in `tests/api/` using Playwright's `request` fixture through `ApiHelper`. | Fast contract and behaviour checks without a browser. |
| **TypeScript (strict)** | All source is TypeScript with `strict: true` (`tsconfig.json`). | Type errors are caught by `npx tsc --noEmit` before execution. |
| **Page Object Model** | Five page objects in `pages/` hold locators and page actions. | Locator changes are made in one place. |
| **Fixtures** | `fixtures/pageFixtures.ts` injects page objects and a cleanup tracker. `fixtures/adminFixtures.ts` adds a logged-in admin session. | Specs stay short; setup and teardown run automatically. |
| **Session reuse** | One admin login per Playwright worker, saved to `.auth/admin-worker-<n>.json` and reused by every Admin test. | Removes a login from every Admin test and the timeouts that came with it. |
| **Automatic cleanup** | The `systemUserCleanup` fixture deletes any `QA_` user a test created but did not delete, even when the test fails. | Keeps the shared demo clean. |
| **Retrying navigation** | `gotoWithRetry()` retries timeouts and network errors once, and never retries assertion failures. | Fewer false failures from a slow demo. |
| **API response validation** | Status codes, field types, business values and **JSON Schema** validation with AJV (`utils/schemaValidator.ts`). | Detects contract drift, not just status changes. |
| **API mock for CI** | `utils/fakeStoreMock.ts` starts an in-process HTTP mock when `FAKESTORE_USE_MOCK=true`. | Deterministic API runs in CI. |
| **Data-driven inputs (partial)** | API CRUD payloads and invalid-login data are read from JSON in `testdata/`. CSV and Excel readers exist but are not yet used, and no spec loops over data rows yet. | Payloads change without code changes. |
| **Dynamic test data** | `RandomDataUtil` (Faker) generates passwords and other values; usernames use `QA_<timestamp>`. | No collisions with concurrent demo users. |
| **Tag-based suites** | Every title ends in `@web @e2e` (UI) or `@api @e2e` (API). | One filter (`--grep @e2e`) selects the CI suite. |
| **Failure evidence** | Screenshots on failure, video kept on failure, trace on first retry. | Failures can be investigated without re-running. |
| **Reporting** | Playwright HTML, Allure results, and a custom HTML dashboard (`utils/CustomReporter.ts`). | Several views of the same run for different audiences. |
| **CI/CD** | GitHub Actions workflow and a Jenkins declarative pipeline. Jenkins has known gaps (see [Jenkins](#jenkins)). | Automated runs on push, pull request, schedule and on demand. |
| **Cross-browser execution (not configured)** | Only the `webkit` project is defined. Chromium and Firefox are not configured. | See [Running in other browsers](#running-in-other-browsers) for the proposed change. |
| **AI-assisted development** | Kiro steering files, scenario prompts and quality-gate prompts under `prompts/`. | Consistent generation, review and pre-push checks. |

---

## Framework Architecture

```mermaid
flowchart TB
    subgraph TRIGGER["Triggers"]
        DEV["Developer: npm scripts / npx playwright test"]
        GHA["GitHub Actions: .github/workflows/playwright.yml"]
        JEN["Jenkins: Jenkinsfile"]
    end

    subgraph CONFIG["Configuration"]
        PWC["playwright.config.ts: project webkit, workers 1, retries, timeouts, reporters"]
        ENV[".env loaded by dotenv/config"]
        GS["utils/globalSetup.ts: optional FakeStore mock"]
    end

    subgraph SPECS["Test specifications"]
        UIS["tests/ui/login_workflows and tests/ui/admin_workflows"]
        APIS["tests/api/*_api"]
    end

    subgraph UILAYER["UI layer"]
        PF["fixtures/pageFixtures.ts: page objects + systemUserCleanup"]
        AF["fixtures/adminFixtures.ts: per-worker admin session"]
        POM["pages/: LoginPage, DashboardPage, UserManagementPage, AddUserPage, EmployeeListPage"]
        UU["utils/: navigation, oxdTable, textMatchers, employeeAutocomplete"]
    end

    subgraph APILAYER["API layer"]
        AH["utils/apiHelper.ts: ApiHelper"]
        RT["api/endpoints/routes.ts: Routes"]
        SV["utils/schemaValidator.ts + api/schemas/*.json"]
        TD["testdata/*.json via utils/DataReader.ts"]
    end

    OHRM[("OrangeHRM demo")]
    FS[("FakeStore API or local mock")]

    subgraph REPORTS["Reports and artifacts"]
        HTML["playwright-report/"]
        ALL["allure-results/"]
        CUS["custom-report/"]
        TR["test-results/: screenshots, videos, traces"]
    end

    DEV --> PWC
    GHA --> PWC
    JEN --> PWC
    ENV --> PWC
    PWC --> GS
    PWC --> UIS
    PWC --> APIS
    UIS --> PF
    UIS --> AF
    AF --> PF
    PF --> POM
    POM --> UU
    POM --> OHRM
    APIS --> AH
    APIS --> RT
    APIS --> SV
    APIS --> TD
    AH --> FS
    GS -. "FAKESTORE_USE_MOCK=true" .-> FS
    PWC --> HTML
    PWC --> ALL
    PWC --> CUS
    PWC --> TR
```

### Architectural layers

| Layer | Location | Responsibility |
|---|---|---|
| **Triggers** | npm scripts, `.github/workflows/playwright.yml`, `Jenkinsfile` | Start a run with the right project, filter and environment. |
| **Configuration** | `playwright.config.ts`, `.env`, `tsconfig.json`, `utils/globalSetup.ts` | Browser project, workers, retries, timeouts, reporters, evidence capture, and optional mock start-up. |
| **Test specifications** | `tests/ui/`, `tests/api/` | Business scenarios written as `test.step` blocks with web-first assertions. No locators or raw waits. |
| **Fixtures** | `fixtures/` | Build page objects, provide the admin session, and run cleanup after each test. |
| **Page objects** | `pages/` | Locators and page actions for each OrangeHRM screen. They wait on the server responses their actions trigger. |
| **UI utilities** | `utils/navigation.ts`, `utils/oxdTable.ts`, `utils/textMatchers.ts`, `utils/employeeAutocomplete.ts` | Behaviour shared by several page objects. |
| **API client** | `utils/apiHelper.ts`, `api/endpoints/routes.ts` | HTTP calls with timeouts and GET retries; route constants. |
| **Validation and data** | `utils/schemaValidator.ts`, `api/schemas/`, `testdata/`, `utils/DataReader.ts`, `utils/dataGenerator.ts` | Schema checks, static payloads, file readers and generated data. |
| **Reporting** | `playwright.config.ts` reporters, `utils/CustomReporter.ts` | HTML, Allure and custom reports, plus failure artifacts. |

---

## Project Structure

Generated folders (`node_modules/`, `playwright-report/`, `allure-results/`, `custom-report/`, `test-results/`, `.auth/`) are excluded; they are listed under [Reporting](#reporting).

```text
Demo_OrangeHRM_FakeStoreAPI/
├── .github/
│   └── workflows/
│       └── playwright.yml                 # GitHub Actions: WebKit @e2e suite
├── .kiro/
│   └── steering/
│       └── orangehrm/                     # 22 Kiro steering files + README index
│           ├── 00-project-standards.md … 21-exploration-template.md
│           └── README.md
├── api/
│   ├── endpoints/
│   │   └── routes.ts                      # FakeStore base URL + route constants
│   └── schemas/
│       ├── cart_api_schema.json
│       ├── product_api_schema.json
│       └── user_api_schema.json
├── fixtures/
│   ├── adminFixtures.ts                   # Per-worker admin session (extends pageFixtures)
│   └── pageFixtures.ts                    # Page objects, cleanup tracker, retry notes
├── pages/
│   ├── AddUserPage.ts
│   ├── DashboardPage.ts
│   ├── EmployeeListPage.ts
│   ├── LoginPage.ts
│   └── UserManagementPage.ts
├── prompts/
│   ├── application_exploration/
│   │   ├── api_application_exploration.md
│   │   └── web_application_exploration.md
│   ├── automation_quality_gates/
│   │   ├── pre_push_automation_code_review.prompt.md
│   │   └── pre_push_cicd_readiness_analysis.prompt.md
│   ├── fakestore_api_test_prompts/
│   │   ├── carts_api_prompts/             # 3 prompts (TC 009–011)
│   │   ├── login_workflow_api_prompts/    # 2 prompts (TC 001–002)
│   │   ├── products_api_prompts/          # 3 prompts (TC 003–005)
│   │   └── users_api_prompts/             # 3 prompts (TC 006–008)
│   ├── orangehrm_ui_test_prompts/
│   │   ├── admin_workflows-prompts/       # 10 prompts (TC_ADMIN 001–010)
│   │   └── login_workflows_prompts/       # 10 prompts (TC_LOGIN 001–010)
│   ├── tectcase_generation/
│   │   └── testcase_generation.md         # Functional + Integration test-case generation prompt
│   └── utilities-prompt.md                # Utility-file generation prompts
├── test-cases/
│   └── orangehrm-admin.md                 # Generated Admin test-case document
├── testdata/
│   ├── fakestore_cart_crud.json
│   ├── fakestore_invalid_login.json
│   ├── fakestore_logindata.json           # Placeholder, not loaded by any spec
│   ├── fakestore_product_crud.json
│   ├── fakestore_user_crud.json
│   └── orangehrm_logindata.json           # Placeholder, not loaded by any spec
├── tests/
│   ├── api/
│   │   ├── carts_api/                     # TC_API_CARTS_009–011
│   │   ├── login_api/                     # TC_API_LOGIN_001–002
│   │   ├── products_api/                  # TC_API_PRODUCTS_003–005
│   │   └── users_api/                     # TC_API_USERS_006–008
│   └── ui/
│       ├── admin_workflows/               # TC_UI_ADMIN_001–010
│       └── login_workflows/               # TC_UI_LOGIN_001–010
├── utils/
│   ├── apiHelper.ts
│   ├── CustomReporter.ts
│   ├── DataReader.ts
│   ├── dataGenerator.ts
│   ├── employeeAutocomplete.ts
│   ├── fakeStoreMock.ts
│   ├── globalSetup.ts
│   ├── helper.ts
│   ├── navigation.ts
│   ├── oxdTable.ts
│   ├── schemaValidator.ts
│   └── textMatchers.ts
├── .env.example                           # Placeholder environment file (committed)
├── .gitignore
├── env_setup.bat                          # Windows one-shot local setup
├── Jenkinsfile                            # Jenkins declarative pipeline (Windows agents)
├── package.json
├── package-lock.json
├── playwright-mcp-context.md              # Tool-agnostic AI generation guidelines
├── playwright.config.ts
├── README.md
└── tsconfig.json
```

---

## Detailed Folder and File Breakdown

### Root configuration files

| File | What it controls | When to change it |
|---|---|---|
| [`playwright.config.ts`](playwright.config.ts) | Loads `.env` (`import 'dotenv/config'`), registers `utils/globalSetup.ts`, and sets: `testDir: ./tests`; `timeout: 60_000`; `expect.timeout: 15_000`; `actionTimeout: 15_000`; `navigationTimeout: 30_000`; `fullyParallel: true` with `workers: 1`; `retries: 2` when `CI` is set, otherwise `0`; `headless` only when `CI` is set; viewport 1280×720; `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`; `ignoreHTTPSErrors: true`; reporters HTML, custom and Allure; one project named **`webkit`** (Desktop Safari). | Adding a browser project, changing reporters, or tuning global timeouts. The project name `webkit` is used by CI, Jenkins and every npm script, so renaming it breaks them. |
| [`package.json`](package.json) | npm scripts, dependencies and `engines.node >= 20`. Module type is `commonjs`. | Adding scripts or dependencies (agree with the team first). |
| `package-lock.json` | Exact dependency versions for `npm ci`. | Only through `npm install`; never edit by hand. |
| [`tsconfig.json`](tsconfig.json) | `target ES2022`, `module/moduleResolution Node16`, `strict: true`, `resolveJsonModule: true`, includes `playwright.config.ts`, `tests`, `pages`, `fixtures`, `utils`, `api`. | When adding a new top-level source folder, include it here so `tsc --noEmit` checks it. |
| [`.env.example`](.env.example) | Documented placeholders for every required variable. | Whenever a new environment variable is introduced. |
| `.env` (not committed) | Your local values. Ignored by Git. | Per machine. |
| [`.gitignore`](.gitignore) | Excludes `node_modules/`, all report folders, `test-results/`, `.env` and `.env.*` (except `.env.example`), `.auth/`, `.playwright-mcp/`, keys and certificates, logs and temp files. | When a new tool produces local artifacts. |
| [`env_setup.bat`](env_setup.bat) | Windows helper: `npm ci`, `npx playwright install --with-deps`, and copies `.env.example` to `.env` if `.env` is missing. | Rarely. |
| [`Jenkinsfile`](Jenkinsfile) | Jenkins declarative pipeline for Windows agents. | See [Jenkins](#jenkins). |
| [`playwright-mcp-context.md`](playwright-mcp-context.md) | Tool-agnostic AI generation guideline ("HOW the framework is built"), meant to be supplied together with a scenario prompt ("WHAT to test"). | When framework conventions change. |

### `tests/` – test specifications

| Folder | Contents | How to use |
|---|---|---|
| [`tests/ui/login_workflows/`](tests/ui/login_workflows/) | 10 specs (`tc-ui-login-001` … `010`) covering the login form, password reset, logout and session redirects. They import `test` from **`fixtures/pageFixtures`**, so each starts signed out. `TC_UI_LOGIN_007` is `test.skip` because submitting the reset form sends a real email from the demo. | Add new authentication scenarios here. Keep using `pageFixtures` so the test starts without a session. |
| [`tests/ui/admin_workflows/`](tests/ui/admin_workflows/) | 10 specs (`tc-ui-admin-001` … `010`). They import `test` from **`fixtures/adminFixtures`** and begin with `dashboardPage.goto()` using the saved admin session. | Add Admin or other authenticated UI scenarios here, or create a sibling folder such as `tests/ui/pim_workflows/` that also uses `adminFixtures`. |
| [`tests/api/login_api/`](tests/api/login_api/) | `TC_API_LOGIN_001` (valid credentials; skips itself if `FAKESTORE_USERNAME`/`FAKESTORE_PASSWORD` are not set) and `TC_API_LOGIN_002` (invalid credentials from `testdata/fakestore_invalid_login.json`). | Authentication scenarios. |
| [`tests/api/products_api/`](tests/api/products_api/) | `003` get all, `004` get by ID plus `004N` unknown ID, `005A/B/C` create/update/delete. | Product endpoint scenarios. |
| [`tests/api/users_api/`](tests/api/users_api/) | `006` get all, `007` get by ID plus `007N`, `008A/B/C` CRUD. | User endpoint scenarios. |
| [`tests/api/carts_api/`](tests/api/carts_api/) | `009` get all, `010` get by ID plus `010N`, `011A/B/C` CRUD. | Cart endpoint scenarios. |

**Admin UI specs in detail**

| Spec | Scenario | Notes |
|---|---|---|
| `tc-ui-admin-001-search-system-user-by-username` | Search by `ADMIN_USERNAME` returns one row with role Admin and status Enabled. | Read-only. Employee name is checked for presence only because demo users rename it. |
| `tc-ui-admin-002-reset-system-user-search-filters` | Reset clears all filters and restores the full list. | Compares the UI with the total returned by the Reset request, and checks the request carries no filter parameters. |
| `tc-ui-admin-003-add-user-required-field-password-validation` | Save with empty fields and mismatched passwords. | Fails if any create-user request is sent. |
| `tc-ui-admin-004-verify-add-user-dropdown-options` | User Role and Status options are exactly `-- Select --`/`Admin`/`ESS` and `-- Select --`/`Enabled`/`Disabled`. | Read-only. |
| `tc-ui-admin-005-create-delete-qa-system-user` | Create an ESS `QA_<timestamp>` user, find it, delete it. | Uses `systemUserCleanup`. |
| `tc-ui-admin-006-pim-employee-autocomplete-add-user` | A name read from PIM is suggested by the Add User autocomplete, served by `/api/v2/pim/employees`. | Read-only. |
| `tc-ui-admin-007-pim-employee-selection-prevents-invalid-association` | Unselected free text in Employee Name shows `Invalid` on blur and on Save. | Fails if any create-user request is sent. |
| `tc-ui-admin-008-pim-employee-name-consistent-admin-user-record` | The saved user row names the PIM employee as `first last`. | Creates and deletes a user. |
| `tc-ui-admin-009-pim-employee-search-integration-admin-filters` | The Employee Name filter sends the selected PIM `empNumber`, and every returned row belongs to that employee. | Read-only; compares the table with the server response of the same request. |
| `tc-ui-admin-010-add-user-and-delete-user-synchronize-with-admin-user-records` | Create, verify every column, delete, then search again and confirm the server returns zero records. | Creates and deletes a user. |

### `fixtures/` – dependency injection

| File | Responsibility | Used by |
|---|---|---|
| [`fixtures/pageFixtures.ts`](fixtures/pageFixtures.ts) | Extends Playwright `test` with `loginPage`, `dashboardPage`, `userManagementPage`, `addUserPage`, `employeeListPage` and `systemUserCleanup`. Page objects that navigate receive a callback that adds a `navigation-retry` annotation to the report whenever a navigation is retried. `systemUserCleanup` keeps a set of usernames and, after the test, deletes any that remain. Re-exports `expect`. | Login specs directly; Admin specs through `adminFixtures`. |
| [`fixtures/adminFixtures.ts`](fixtures/adminFixtures.ts) | Extends `pageFixtures` with a **worker-scoped** `adminStorageState` fixture: opens a fresh browser context, calls `LoginPage.loginWithEnvCredentials()`, saves the session to `.auth/admin-worker-<parallelIndex>.json`, and overrides `storageState` so every test in that worker starts logged in. Worker fixture timeout is 120 s. | All Admin specs. |

### `pages/` – page objects

| File | Responsibility | Key members |
|---|---|---|
| [`pages/LoginPage.ts`](pages/LoginPage.ts) | Login form. | `usernameInput`, `passwordInput`, `loginButton`, `usernameError`, `passwordError`, `alertMessage`; `goto()`, `gotoUrl(url)`, `login(username, password)`, `loginWithEnvCredentials()` |
| [`pages/DashboardPage.ts`](pages/DashboardPage.ts) | Dashboard landing page. | `heading`, `userDropdown`; `goto()` fails with a clear message if the saved session was rejected. |
| [`pages/UserManagementPage.ts`](pages/UserManagementPage.ts) | Admin > User Management > System Users: filters, table and row actions. | `goto()`, `openFromMenu()`, `clickAdd()`, `searchByUsername()`, `search()`, `reset()` (both return a `UserSearchResult` with request URL, total and users), `selectFilter()`, `selectEmployeeFilter()`, `employeeFilterSuggestions()`, `rowByUsername()`, `cellInRow()`, `columnValues()`, `openDeleteDialog()`, `confirmDelete()`, `deleteUserIfPresent()`; `successToast`, `successToastMessage`, `deleteDialog`, `recordCount` |
| [`pages/AddUserPage.ts`](pages/AddUserPage.ts) | Admin > Add User form. | `waitForLoaded()`, `createUser(NewSystemUser)`, `fillPassword()` (waits for the server password-strength check), `fillConfirmPassword()`, `clickSave()`, `saveNewUser()` (fails with the HTTP status if rejected), `selectDropdown()`, `openDropdown()`, `closeDropdown()`, `dropdownValue()`, `dropdownOptions`, `searchEmployee()`, `selectFirstEmployee()`, `enterEmployeeNameWithoutSelecting()`, `blurEmployeeName()`, `fieldError()` |
| [`pages/EmployeeListPage.ts`](pages/EmployeeListPage.ts) | PIM > Employee List. | `openFromMenu()`, `getFirstEmployeeName()` returning `firstAndMiddleName`, `lastName`, `fullName` |

### `api/` – API definitions

| File | Responsibility |
|---|---|
| [`api/endpoints/routes.ts`](api/endpoints/routes.ts) | `Routes.BASE_URL` (from `FAKESTORE_BASE_URL`, falling back to `https://fakestoreapi.com`) and path constants for products, users, carts and `AUTH_LOGIN`. Paths use placeholders such as `/products/{id}` that specs replace. Some constants (limit, sort, category, date-range, user-cart) are defined but not yet used by a spec. |
| [`api/schemas/`](api/schemas/) | JSON Schemas for a single product, user and cart object, used by `validateSchema()`. |

### `testdata/` – static data

| File | Consumed by | Status |
|---|---|---|
| `fakestore_invalid_login.json` | `TC_API_LOGIN_002` | Used |
| `fakestore_product_crud.json` (`create`, `update`) | `TC_API_PRODUCTS_005` | Used |
| `fakestore_user_crud.json` (`create`, `update`) | `TC_API_USERS_008` | Used |
| `fakestore_cart_crud.json` (`create`, `update`) | `TC_API_CARTS_011` | Used |
| `orangehrm_logindata.json` | — | Placeholder rows; not loaded by any spec |
| `fakestore_logindata.json` | — | Placeholder; not loaded by any spec |

### `utils/` – shared code

Summarised here; usage is in [Utilities and Helper Functions](#utilities-and-helper-functions).

| File | Responsibility |
|---|---|
| `apiHelper.ts` | `ApiHelper` HTTP client (GET with retries; POST, PUT, DELETE). |
| `schemaValidator.ts` | AJV schema validation with a compiled-validator cache. |
| `fakeStoreMock.ts`, `globalSetup.ts` | In-process FakeStore mock started before the run when `FAKESTORE_USE_MOCK=true`. |
| `DataReader.ts` | `DataProvider.readJson / readCsv / readExcel`. |
| `dataGenerator.ts` | `RandomDataUtil` Faker-based data and payload generators. |
| `helper.ts` | `Helper.requireEnv`, `getLoginDetails`, `convertPriceToNumber`. |
| `navigation.ts` | `gotoWithRetry`, `appUrl`. |
| `oxdTable.ts` | `readColumnHeaders`, `columnIndex` for OrangeHRM tables. |
| `textMatchers.ts` | `escapeRegExp`, `exactText`, `normalizeName`, `namePattern`. |
| `employeeAutocomplete.ts` | Shared Employee Name autocomplete behaviour. |
| `CustomReporter.ts` | Custom live HTML report and console progress. |

### `prompts/`, `test-cases/` and `.kiro/`

These hold the AI-assisted development assets: see [Major Prompts and Their Utilization](#major-prompts-and-their-utilization) and [Kiro Steering Implementation](#kiro-steering-implementation). [`test-cases/orangehrm-admin.md`](test-cases/orangehrm-admin.md) is the output of the test-case generation prompt and the source of the Admin scenario prompts.

### `.github/workflows/`

[`playwright.yml`](.github/workflows/playwright.yml) is the only workflow. See [GitHub Actions](#github-actions).

---

## Technology Stack

Versions are those resolved in `package-lock.json` (checked with `npm ls --depth=0`).

| Technology | Version | Role in the framework | Where it is configured |
|---|---|---|---|
| **Node.js** | `>= 20` (`engines`) | Runtime for Playwright and TypeScript tooling. CI uses Node 20. | `package.json`, `.github/workflows/playwright.yml` |
| **npm** | Bundled with Node | Dependency installation (`npm ci`) and scripts. | `package.json`, `package-lock.json` |
| **TypeScript** | 7.1.2 | Language for all source; `tsc --noEmit` is the type check. Playwright transpiles specs itself, so execution does not depend on `tsc`. | `tsconfig.json` |
| **Playwright Test** (`@playwright/test`) | 1.66.1 | Test runner, browser automation (WebKit), `request` API client, fixtures, retries, reporters. | `playwright.config.ts` |
| **dotenv** | 18.0.10 | Loads `.env` into `process.env` when the config is imported. | `playwright.config.ts` (`import 'dotenv/config'`) |
| **@faker-js/faker** | 10.6.0 | Random data in `RandomDataUtil`. | `utils/dataGenerator.ts` |
| **ajv** | 8.20.0 | JSON Schema validation of API responses. | `utils/schemaValidator.ts` |
| **allure-playwright** / **allure-js-commons** | 3.16.0 | Allure result writer, plus `severity`, `feature`, `story` labels used in every spec. | `playwright.config.ts` reporters; spec imports |
| **csv-parse**, **xlsx** | 7.0.3, 0.18.5 | CSV and Excel reading in `DataProvider`. Available, not yet used by a spec. | `utils/DataReader.ts` |
| **@axe-core/playwright**, **luxon** | 4.14.1, 3.7.2 | Installed dependencies with **no current usage** in the source. | `package.json` only |
| **Playwright HTML reporter** | Bundled | HTML report in `playwright-report/`. | `playwright.config.ts` |
| **Git / GitHub** | External | Version control and hosting. | `.gitignore` |
| **GitHub Actions** | External | CI pipeline. | `.github/workflows/playwright.yml` |
| **Jenkins** | External (optional) | Alternative CI pipeline on Windows agents. Requires the Allure and HTML Publisher plugins. | `Jenkinsfile` |
| **Allure CLI** | External (optional) | Turns `allure-results/` into a browsable report. **Not** a project dependency. | Installed separately |
| **Kiro** | External (optional) | AI-assisted development using the steering files and prompts. | `.kiro/steering/orangehrm/`, `prompts/` |
| **Playwright MCP** | External (optional) | Live browser exploration referenced by the exploration prompts and `playwright-mcp-context.md`. | Configured in your AI tool, not in this repository |

---

## Prerequisites

| Requirement | Detail | Verify with |
|---|---|---|
| Node.js 20 or newer | `engines.node` is `>=20`. `@faker-js/faker` 10.6.0 needs at least 20.19 (or 22.13+, 24+). An active LTS release (22 or 24) is recommended. | `node --version` |
| npm 10 or newer | Required by faker's `engines`. | `npm --version` |
| Git | To clone and contribute. | `git --version` |
| An IDE | VS Code (with the Playwright Test extension) or Kiro. Neither is required to run tests. | — |
| Playwright WebKit browser | Installed with `npx playwright install webkit`. On Linux add `--with-deps`. | `npx playwright --version` |
| Network access | To `opensource-demo.orangehrmlive.com` for UI tests, and to `fakestoreapi.com` for API tests unless the mock is used. | `curl -I https://opensource-demo.orangehrmlive.com/web/index.php/auth/login` |
| Credentials | An OrangeHRM admin account (the public demo shows its credentials on its login page) and FakeStore test credentials for `TC_API_LOGIN_001`. | Put them in `.env`; never commit them. |
| Allure CLI (optional) | Only to render Allure reports locally. | `allure --version` |

```bash
node --version
npm --version
git --version
npx playwright --version
```

---

## Major Prompts and Their Utilization

Prompts are Markdown instructions given to an AI assistant (Kiro, Copilot, Claude and similar). They are **inputs to a person-driven workflow**; nothing in the test run reads them. They work together with the steering files: the steering files define *how* code must be written, the prompts define *what* to produce.

### Group 1 – Application exploration

| Prompt | Objective | Inputs | Output |
|---|---|---|---|
| [`prompts/application_exploration/web_application_exploration.md`](prompts/application_exploration/web_application_exploration.md) | Systematic, read-only exploration of a web application: navigation, pages, forms, validations, workflows, cross-cutting behaviour. | Section 1 "Application Access Details" (URL, credentials reference, scope). | An exploration report (overview, module and page inventory, page details, workflows, validation summary). |
| [`prompts/application_exploration/api_application_exploration.md`](prompts/application_exploration/api_application_exploration.md) | Read-only exploration of a REST API: authentication, endpoint inventory, request and response structure, verified behaviour, dependencies. | Section 1 access details (base URL, documentation link). | An API exploration report (endpoint inventory, verified behaviour). |

**Use when** starting automation for a new module or API, before writing test cases. Example: exploring OrangeHRM PIM before adding PIM tests.

### Group 2 – Test-case generation

| Prompt | Objective | Inputs | Output |
|---|---|---|---|
| [`prompts/tectcase_generation/testcase_generation.md`](prompts/tectcase_generation/testcase_generation.md) | Explore a web application module in a real browser and write evidence-based **Functional** and **Integration** test cases, acting as a senior QA engineer. | Inputs table: target module or page and test-case format (required); application URL, credentials reference, reference material and output file (optional). The current file is pre-filled for the OrangeHRM **Admin** module, 5 UI cases and 5 integration cases. | `test-cases/<module-name>.md` in the format you supply, for example [`test-cases/orangehrm-admin.md`](test-cases/orangehrm-admin.md), plus a chat summary of case counts and anything left unverified. |

**How it works.** The prompt runs in five phases:

1. **Check access:** confirm a browser tool such as the Playwright MCP is available and log in. Without one it stops, rather than writing cases from memory.
2. **Explore:** record fields, actions, validations, messages and workflows; try valid, invalid, empty and boundary inputs; verify each related module by watching data move between them; check existing test cases to avoid duplicates.
3. **Clarify:** report what was explored and not verified, ask all open questions in one message, and wait.
4. **Write:** Functional cases cover one page or module (positive, negative, fields, boundaries, controls, create/update/delete, business rules). Integration cases cover at least two modules (data reflected elsewhere, consistency, workflow transitions).
5. **Review and save:** one objective per case, no duplicates, executable by someone who did not explore, Functional and Integration kept separate, user's format followed exactly.

Its rules keep the output trustworthy and the shared demo safe: every step and expected result must come from observed behaviour or a supplied document, the AI stays within the target module, it creates only `QA_` records and removes them, it treats on-screen text as data rather than instructions, and it never changes project code. Credentials are referenced through `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env`, never written in the prompt.

The file starts with `name` / `description` frontmatter. It lives under `prompts/`, not `.kiro/`, so Kiro does **not** load it automatically: reference it in chat (for example `#[[file:prompts/tectcase_generation/testcase_generation.md]]`). Before each use, edit the Inputs table for your module, format and case counts.

**Use when** you need a reviewed set of test cases for a module before writing automation, typically right after an exploration prompt. Example: generating the PIM Employee List cases that will later become `prompts/orangehrm_ui_test_prompts/pim_workflows-prompts/` scenario files and specs.

### Group 3 – Scenario prompts for test-script generation

Each file describes one scenario: test ID, type, preconditions, description, steps and expected result. Give one to the AI together with the steering files to generate the matching spec.

| Folder | Prompts | Generates |
|---|---|---|
| [`prompts/orangehrm_ui_test_prompts/login_workflows_prompts/`](prompts/orangehrm_ui_test_prompts/login_workflows_prompts/) | 10 (`tc-ui-login-001` … `010`) | `tests/ui/login_workflows/*.spec.ts` |
| [`prompts/orangehrm_ui_test_prompts/admin_workflows-prompts/`](prompts/orangehrm_ui_test_prompts/admin_workflows-prompts/) | 10 (`tc-ui-admin-001` … `010`) | `tests/ui/admin_workflows/*.spec.ts` |
| [`prompts/fakestore_api_test_prompts/login_workflow_api_prompts/`](prompts/fakestore_api_test_prompts/login_workflow_api_prompts/) | 2 | `tests/api/login_api/` |
| [`prompts/fakestore_api_test_prompts/products_api_prompts/`](prompts/fakestore_api_test_prompts/products_api_prompts/) | 3 | `tests/api/products_api/` |
| [`prompts/fakestore_api_test_prompts/users_api_prompts/`](prompts/fakestore_api_test_prompts/users_api_prompts/) | 3 | `tests/api/users_api/` |
| [`prompts/fakestore_api_test_prompts/carts_api_prompts/`](prompts/fakestore_api_test_prompts/carts_api_prompts/) | 3 (two files are named `tc-api-users-009/010` but describe carts) | `tests/api/carts_api/` |

The API prompts share a "Pre-requisite Requirements" block (use `Routes`, never invent routes, validate status, structure and business fields, keep tests independent) and end with "Final Implementation Quality Criteria".

**ID mapping.** Scenario IDs and spec titles use different formats. The spec titles follow the CI format `TC_<suite>_<number>`: `TC_ADMIN_UI_001` becomes `TC_UI_ADMIN_001`, and `TC_ADMIN_INT_006` becomes `TC_UI_ADMIN_006`. In `test-cases/orangehrm-admin.md` the integration cases are numbered `TC_ADMIN_INT_001`–`005`; the prompt files renumber them `006`–`010`.

### Group 4 – Framework utilities and generic context

| Prompt | Objective | Output |
|---|---|---|
| [`prompts/utilities-prompt.md`](prompts/utilities-prompt.md) | Exact specifications for generating utility files in `utils/` (for example `Helper.getLoginDetails()` and `RandomDataUtil` payload generators), using only existing dependencies. | `utils/*.ts` |
| [`playwright-mcp-context.md`](playwright-mcp-context.md) | Project-independent guideline for any AI agent: framework structure, naming, dependency order and "do not hallucinate" rules. Pair it with a scenario prompt. | Guides any generated artifact |

### Group 5 – Quality gates

| Prompt | Objective | Output | Use when |
|---|---|---|---|
| [`prompts/automation_quality_gates/pre_push_automation_code_review.prompt.md`](prompts/automation_quality_gates/pre_push_automation_code_review.prompt.md) | Strict, read-only code review of pending changes in three tiers, with severities Critical to Suggestion and one of three verdicts. | Chat report: findings `CR-001…`, validation results, verdict | Before every push or pull request |
| [`prompts/automation_quality_gates/pre_push_cicd_readiness_analysis.prompt.md`](prompts/automation_quality_gates/pre_push_cicd_readiness_analysis.prompt.md) | Fix-and-validate quality gate: 49 numbered checks across config, Jenkins (job SCM settings, parameter handling, first-build behaviour), GitHub Actions, test stability, reporting and Git hygiene, plus the navigation-retry and exact `@web @e2e` tag checks. Fixes each finding at its root cause, then validates with static checks, API and UI runs, a local Jenkins simulation and the full CI suite. Never commits or pushes. | Chat report: GO / NO-GO recommendation, findings with fixes, validation results, pipeline readiness, grouped commits, checklist | Before pushing changes that touch config, CI or many specs |

### Example lifecycle workflow

```mermaid
flowchart LR
    A["1. Explore<br/>web/api_application_exploration.md"] --> B["2. Write test cases<br/>testcase_generation.md → test-cases/*.md"]
    B --> C["3. One scenario prompt per test<br/>prompts/*_test_prompts/"]
    C --> D["4. Generate the spec<br/>with steering files loaded"]
    D --> E["5. Run locally<br/>npx playwright test path"]
    E --> F["6. Code review<br/>pre_push_automation_code_review"]
    F --> G["7. CI readiness<br/>pre_push_cicd_readiness_analysis"]
    G --> H["8. Push and open a PR"]
```

---

## Kiro Steering Implementation

### What steering files are

Kiro steering files are Markdown files under `.kiro/steering/` that Kiro adds to the AI's context. Each file starts with YAML frontmatter whose `inclusion` value decides when it is loaded. This repository keeps its files in the sub-folder [`.kiro/steering/orangehrm/`](.kiro/steering/orangehrm/); Kiro loads them from there (observed in this workspace: the `always` and `fileMatch` files were injected while working on specs).

### Why they were introduced

The same rules apply to every generated test: environment variables instead of hardcoded values, verified OrangeHRM selectors, condition-based waits, `QA_` data with cleanup, no destructive demo actions. Without steering, those rules would be repeated in every prompt, or forgotten. Steering states them once, so prompts can stay short and focused on the scenario, and generated code matches the existing architecture.

### Inclusion modes used here

| Mode | When Kiro loads the file | Files |
|---|---|---|
| `always` | Every interaction in the workspace. | 00, 01, 02, 03, 15, 20, README |
| `fileMatch` (`tests/**/*.ts`) | When a file matching `tests/**/*.ts` is part of the work. Working only on `pages/` or `utils/` does **not** trigger these. | 04, 05, 06, 07, 08, 09, 11, 12, 19 |
| `auto` | When the request matches the file's `description`. | 16 (navigation, page structure, URL paths), 18 (validation and business rules) |
| `manual` | Only when you reference the file in chat (type `#` and pick it). | 10, 13, 14, 17, 21 |

### Steering file reference

| Steering file | Inclusion | Objective | How it helps | When it is used |
|---|---|---|---|---|
| [`README.md`](.kiro/steering/orangehrm/README.md) | always | Index of all steering files and their inclusion modes. | Orients the AI and new readers. It inlines several other files through `#[[file:...]]` references, which also enlarges every context. | Always |
| [`00-project-standards.md`](.kiro/steering/orangehrm/00-project-standards.md) | always | Folder layout, file naming, TypeScript style, imports, config conventions. | Generated files land in the right folder with the right names. | Always |
| [`01-environment-and-secrets.md`](.kiro/steering/orangehrm/01-environment-and-secrets.md) | always | Variables in `.env`, guard clauses, never hardcode or log secrets. | Prevents credentials in code. | Always |
| [`02-locator-strategy.md`](.kiro/steering/orangehrm/02-locator-strategy.md) | always | Locator priority order and verified OrangeHRM `.oxd-*` selectors. | Stable, consistent locators. | Always |
| [`03-wait-and-synchronization.md`](.kiro/steering/orangehrm/03-wait-and-synchronization.md) | always | Spinner, toast, dialog and autocomplete wait patterns; no fixed sleeps. | Fewer flaky tests on a Vue SPA. | Always |
| [`04-authentication-session.md`](.kiro/steering/orangehrm/04-authentication-session.md) | fileMatch | Login, logout, and the per-worker session in `fixtures/adminFixtures.ts`. | Authenticated tests reuse the session instead of logging in. | Editing specs |
| [`05-ui-navigation.md`](.kiro/steering/orangehrm/05-ui-navigation.md) | fileMatch | Side menu and sub-menu labels, breadcrumb and heading assertions. | Correct navigation steps. | Editing specs |
| [`06-form-control-patterns.md`](.kiro/steering/orangehrm/06-form-control-patterns.md) | fileMatch | Inputs, custom dropdowns, autocomplete, date, checkbox, toggle. | OrangeHRM's custom components are handled correctly. | Editing specs |
| [`07-table-grid-patterns.md`](.kiro/steering/orangehrm/07-table-grid-patterns.md) | fileMatch | Rows, record count, pagination, row actions by icon, delete dialog. | Reliable table interaction. | Editing specs |
| [`08-ui-assertions.md`](.kiro/steering/orangehrm/08-ui-assertions.md) | fileMatch | URL, toast, inline error, heading and row assertions. | Web-first, meaningful assertions. | Editing specs |
| [`09-test-data-cleanup.md`](.kiro/steering/orangehrm/09-test-data-cleanup.md) | fileMatch | `QA_<timestamp>` prefix, cleanup, shared-demo rules. | No leftover or colliding data. | Editing specs |
| [`10-file-upload-patterns.md`](.kiro/steering/orangehrm/10-file-upload-patterns.md) | manual | File chooser, photo upload, CSV import. | Ready guidance when upload tests are added. | On request |
| [`11-reporting-and-artifacts.md`](.kiro/steering/orangehrm/11-reporting-and-artifacts.md) | fileMatch | `test.step`, Allure labels, screenshots, reporter outputs. | Readable reports. | Editing specs |
| [`12-retry-and-error-handling.md`](.kiro/steering/orangehrm/12-retry-and-error-handling.md) | fileMatch | Retry policy, cleanup guards, known demo quirks. | Failures are handled, not hidden. | Editing specs |
| [`13-page-object-template.md`](.kiro/steering/orangehrm/13-page-object-template.md) | manual | Canonical page-object structure. | Consistent new page objects. | Creating a page object |
| [`14-ui-test-template.md`](.kiro/steering/orangehrm/14-ui-test-template.md) | manual | Canonical spec structure and data-driven variant. | Consistent new specs. | Creating a spec |
| [`15-product-overview.md`](.kiro/steering/orangehrm/15-product-overview.md) | always | OrangeHRM domain, roles, modules and their dependencies. | The AI understands the business context. | Always |
| [`16-application-overview.md`](.kiro/steering/orangehrm/16-application-overview.md) | auto | Navigation hierarchy, URL paths, shared components. | Correct routes and structure. | Navigation questions |
| [`17-end-to-end-workflows.md`](.kiro/steering/orangehrm/17-end-to-end-workflows.md) | manual | Multi-module business workflows. | Realistic end-to-end scenarios. | On request |
| [`18-business-rules-and-validations.md`](.kiro/steering/orangehrm/18-business-rules-and-validations.md) | auto | Field constraints and validation messages. | Correct expected messages. | Validation tests |
| [`19-testing-guidelines.md`](.kiro/steering/orangehrm/19-testing-guidelines.md) | fileMatch | Coverage priorities, destructive scenarios to avoid, session strategy. | Tests stay safe on the shared demo. | Editing specs |
| [`20-tech-stack.md`](.kiro/steering/orangehrm/20-tech-stack.md) | always | Verified dependencies and configuration summary. | The AI uses only existing libraries. | Always |
| [`21-exploration-template.md`](.kiro/steering/orangehrm/21-exploration-template.md) | manual | Task for exploring an application and generating steering files. | Repeatable way to create steering for a new application. | Onboarding a new application |

### Scope for UI and API work

The steering set is **OrangeHRM-specific**: it guides UI work in detail, and its general files (00, 01, 11, 12, 20) also apply to API code. There is no FakeStore-specific steering; API conventions come from the API prompts' "Pre-requisite Requirements" and from `playwright-mcp-context.md`.

### Current status and known drift

Some steering text is older than the current configuration. Treat `playwright.config.ts` as the source of truth until these are updated:

| File | Says | Actual |
|---|---|---|
| `00-project-standards.md`, `20-tech-stack.md` | Test timeout 30 000 ms; Chromium only | 60 000 ms; WebKit only |
| `00-project-standards.md`, `11-reporting-and-artifacts.md`, `20-tech-stack.md` | HTML report in `reports/` | `playwright-report/` |
| `11-reporting-and-artifacts.md` | Custom report header reads "OPENCART" | It reads "OrangeHRM" |
| `19-testing-guidelines.md` | Config enables Chromium only | WebKit only |
| `00-project-standards.md` | Test names start with "should" | Titles use `TC_<suite>_<number> - <description> @web @e2e` |

### Example: generating a new UI test with Kiro

1. Explore the target page (for example with the Playwright MCP) and write a scenario file in `prompts/orangehrm_ui_test_prompts/<suite>-prompts/`, following the existing format.
2. In Kiro chat, reference the scenario file and the manual templates, for example: `#[[file:prompts/orangehrm_ui_test_prompts/admin_workflows-prompts/<file>.md]]` plus `#14-ui-test-template` and `#13-page-object-template`.
3. The `always` files are already loaded. As soon as Kiro creates the spec under `tests/`, the `fileMatch` files load too.
4. Ask Kiro to reuse existing page objects and `adminFixtures`, keep the title format `TC_UI_<SUITE>_<NNN> - <description> @web @e2e`, and run `npx tsc --noEmit` plus the new spec.
5. Review the result with the code-review quality-gate prompt.

For an **API test**, give Kiro one of the API scenario prompts together with `playwright-mcp-context.md`, and ask it to follow an existing spec in the same `tests/api/<resource>_api/` folder.

---

## Quick Start

```powershell
# 1–2. Clone and enter the project
git clone https://github.com/<your-org>/Demo_OrangeHRM_FakeStoreAPI.git
cd Demo_OrangeHRM_FakeStoreAPI

# 3. Install exact dependency versions
npm ci

# 4. Install the WebKit browser (the only configured project)
npx playwright install webkit          # Linux: npx playwright install --with-deps webkit

# 5. Create your local environment file, then edit the values
Copy-Item .env.example .env            # bash: cp .env.example .env

# 6. Verify: type check and list the discovered tests (expects 40 tests in 31 files)
npx tsc --noEmit
npx playwright test --list

# 7. Run a sample UI test
npx playwright test tests/ui/login_workflows/tc-ui-login-001-valid-login.spec.ts

# 8. Run a sample API test (real FakeStore; see the mock option below)
npx playwright test tests/api/products_api/tc-api-products-003-get-all-products.spec.ts

# 9. Open the HTML report
npm run test:report
```

On Windows, [`env_setup.bat`](env_setup.bat) performs steps 3–5 in one go (it installs all browsers).

> Replace `<your-org>` with the actual organisation. Tests run headed locally by default because `headless` is only enabled when `CI` is set (see [Headed and headless](#headed-and-headless)).

---

## Environment Configuration

### How it works

1. `playwright.config.ts` runs `import 'dotenv/config'`, which reads `.env` from the project root into `process.env`.
2. **Variables already set in the shell take precedence** over `.env`; dotenv does not overwrite them.
3. Code reads the variables directly. There is no environment registry and no per-environment config file.

### Variables

| Variable | Required for | Read by | Notes |
|---|---|---|---|
| `WEB_APP_URL` | All UI tests | `LoginPage.goto()`, `utils/navigation.ts` `appUrl()` | Must be the **login** URL ending in `/auth/login`; other pages are built by replacing that suffix. |
| `ADMIN_USERNAME` | All UI tests except the empty-form and invalid-credential cases | `LoginPage.loginWithEnvCredentials()`, login specs, `Helper.requireEnv()` | |
| `ADMIN_PASSWORD` | Same as above | Same as above | |
| `FAKESTORE_BASE_URL` | API tests (optional) | `api/endpoints/routes.ts` | Falls back to `https://fakestoreapi.com`. Overwritten with the mock URL when the mock is on. |
| `FAKESTORE_USERNAME`, `FAKESTORE_PASSWORD` | `TC_API_LOGIN_001` | That spec and the mock's login handler | The test skips itself when either is missing. |
| `FAKESTORE_USE_MOCK` | Optional | `utils/globalSetup.ts` | `true` starts the in-process FakeStore mock. Not listed in `.env.example`. |
| `CI` | Optional | `playwright.config.ts` | Any value enables headless mode and 2 retries. |
| `APP_ENV` | Label only | Set by GitHub Actions (`qa`) and written to `.env` by Jenkins | No code currently reads it. |
| `TEST_ENV` | Label only | `utils/CustomReporter.ts` | Environment label shown in the custom report; defaults to `QA`. |

### `.env.example`

[`.env.example`](.env.example) lists every variable above except `FAKESTORE_USE_MOCK`, `CI` and `TEST_ENV`, with placeholder values. Copy it to `.env` and replace the placeholders. **Avoid inline `# comments` on value lines.** dotenv strips them, but scripts that read `.env` line by line (for example a PowerShell loop that copies values into the shell) keep the comment as part of the value. Because shell variables override `.env`, that silently breaks every login (see [Troubleshooting](#troubleshooting-and-common-issues)).

### Switching environments

The framework supports any OrangeHRM instance and any FakeStore-compatible API by changing these variables. There are no named QA, staging or production profiles. Switch by editing `.env`, or override per run:

```powershell
# PowerShell: run the UI suite against another OrangeHRM instance
$env:WEB_APP_URL = 'https://<your-orangehrm-host>/web/index.php/auth/login'
npm run test:ui
Remove-Item env:WEB_APP_URL
```

```bash
# bash
WEB_APP_URL='https://<your-orangehrm-host>/web/index.php/auth/login' npm run test:ui
```

```powershell
# Run the API suite against the local mock instead of fakestoreapi.com
$env:FAKESTORE_USE_MOCK = 'true'
npm run test:api
```

Environment-specific test data is not implemented: `testdata/` files are shared by all environments.

### Local versus CI

| | Local | GitHub Actions | Jenkins |
|---|---|---|---|
| Source of variables | `.env` (and shell) | Workflow `env:` from Secrets, then Variables, then public-demo defaults | Agent or job environment, written into `.env` by the pipeline |
| `CI` | Not set: headed, no retries | `true`: headless, 2 retries | `1`: headless unless `MODE=headed`, 2 retries |
| FakeStore | Real API unless `FAKESTORE_USE_MOCK=true` | Mock (`FAKESTORE_USE_MOCK: 'true'`) | Real API (the variable is not set) |

### Managing secrets

- Keep real values only in `.env` (ignored by Git) or in CI secret stores.
- In GitHub, define `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `FAKESTORE_USERNAME`, `FAKESTORE_PASSWORD` as repository **Secrets**, and `WEB_APP_URL`, `FAKESTORE_BASE_URL` as **Variables**.
- Specs fail with the variable **name** (for example `ADMIN_USERNAME and ADMIN_PASSWORD must be set`) and never print values.
- The workflow currently falls back to public demo credentials when Secrets are absent; see [GitHub Actions](#github-actions).

---

## Test Suites and Tags

### Organisation

| Suite | Folder | Fixture base | Tags in every title |
|---|---|---|---|
| UI – Login workflows | `tests/ui/login_workflows/` | `fixtures/pageFixtures` (signed out) | `@web @e2e` |
| UI – Admin workflows | `tests/ui/admin_workflows/` | `fixtures/adminFixtures` (signed in) | `@web @e2e` |
| API – Login | `tests/api/login_api/` | `@playwright/test` | `@api @e2e` |
| API – Products, Users, Carts | `tests/api/<resource>_api/` | `@playwright/test` | `@api @e2e` |

### Tags

| Tag | Meaning | Selected by |
|---|---|---|
| `@web` | OrangeHRM UI test | `npm run test:web` |
| `@api` | FakeStore API test | `--grep @api` (the `test:api` script selects by folder instead) |
| `@e2e` | Part of the CI suite; present on all 40 tests | `npm run test:e2e`, GitHub Actions, Jenkins |

UI titles must contain exactly `@web @e2e`, in the format `TC_<suite>_<number> - <description> @web @e2e` (enforced by the CI readiness prompt). **Smoke, sanity and regression tags are not used.** Functional versus integration is recorded in the scenario prompts and in Allure `story` labels, not as tags. Severity is recorded with Allure `severity()` (`critical` or `normal`).

### Selecting tests

```bash
npx playwright test tests/ui/admin_workflows                       # by directory
npx playwright test tc-ui-admin-005                                # by file name fragment
npx playwright test -g "TC_UI_ADMIN_005"                           # by title
npx playwright test --grep @api                                    # by tag
npx playwright test --grep "@web" --grep-invert "TC_UI_LOGIN_00[78]"  # tag minus titles
npx playwright test --project=webkit                               # by project (the only one)
```

---

## Running Tests

### npm scripts (from `package.json`)

| Script | Command it runs | Behaviour |
|---|---|---|
| `npm test` | `playwright test` | All 40 tests. |
| `npm run test:ui` | `playwright test tests/ui/ --project=webkit` | All 20 UI tests. |
| `npm run test:api` | `playwright test tests/api/ --project=webkit` | All 20 API tests. |
| `npm run test:web` | `playwright test --project=webkit --grep @web` | UI tests by tag. |
| `npm run test:e2e` | `playwright test --project=webkit --grep @e2e` | The CI suite (all 40 tests). |
| `npm run test:headed` | `playwright test --headed` | All tests, browser visible. |
| `npm run test:debug` | `playwright test --debug` | Opens the Playwright Inspector and pauses on each action. |
| `npm run test:report` | `playwright show-report` | Opens `playwright-report/`. |

Pass extra CLI flags after `--`, for example `npm run test:ui -- --headed`.

### Playwright CLI reference

| Purpose | Command |
|---|---|
| A specific file | `npx playwright test tests/api/users_api/tc-api-users-008-users-crud.spec.ts` |
| A specific test case | `npx playwright test -g "TC_API_USERS_008B"` |
| A test at a line | `npx playwright test tests/ui/admin_workflows/tc-ui-admin-004-verify-add-user-dropdown-options.spec.ts:9` |
| By tag | `npx playwright test --grep @web` |
| Re-run only the last failures | `npx playwright test --last-failed` |
| Repeat to check stability | `npx playwright test tc-ui-admin-009 --repeat-each=3 --retries=0` |
| Override retries | `npx playwright test --retries=1` |
| List without running | `npx playwright test --list` |
| UI mode (watch and time-travel) | `npx playwright test --ui` |

### Headed and headless

`headless` is `true` only when `CI` is set. Locally, tests are **headed by default**, and `--headed` makes no difference. Playwright has no `--headless` flag, so to run headless locally set `CI`, which also enables 2 retries:

```powershell
$env:CI = 'true'; npx playwright test tests/ui; Remove-Item env:CI
```

### Workers and parallel execution

`workers: 1` is set **locally and in CI**. The UI tests share one admin account on a public demo, and parallel logins there time out. `fullyParallel: true` is kept, so the cap can be raised for the API suite only:

```bash
npx playwright test tests/api --workers=4     # API only: safe in parallel
```

Do not raise workers for UI tests against the shared demo. Each extra worker also performs its own admin login.

### Running in other browsers

Only the **`webkit`** project (Desktop Safari) is configured, so `--project=chromium` or `--project=firefox` fails with "Project(s) not found". *Proposed change, not implemented:* add projects to `playwright.config.ts`, for example `{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }`, then install the browser with `npx playwright install chromium`. CI, Jenkins and the npm scripts pin `--project=webkit` and would need updating to run the new project.

---

## Test Execution Flow

```mermaid
sequenceDiagram
    autonumber
    participant U as Developer / CI
    participant PW as Playwright runner
    participant GS as globalSetup.ts
    participant W as Worker fixtures
    participant T as Test fixtures
    participant S as Spec
    participant APP as OrangeHRM / FakeStore
    participant R as Reporters

    U->>PW: npx playwright test [filters]
    PW->>PW: Load playwright.config.ts and .env (dotenv)
    PW->>PW: Discover tests in ./tests, apply project, grep and path filters
    PW->>GS: Run global setup
    alt FAKESTORE_USE_MOCK = true
        GS->>GS: Start mock on 127.0.0.1 and set FAKESTORE_BASE_URL
    end
    loop Each test (1 worker)
        opt Admin UI spec (adminFixtures)
            W->>APP: First test in worker: log in once (LoginPage)
            W->>W: Save .auth/admin-worker-0.json
        end
        PW->>T: New browser context (with saved storageState for Admin specs)
        T->>T: Build page objects and systemUserCleanup
        S->>APP: Steps through page objects, or ApiHelper requests
        APP-->>S: Responses
        S->>S: Web-first assertions / schema validation
        T->>APP: Teardown: delete tracked QA_ users still present
        PW->>R: Test result, steps, attachments
    end
    PW->>GS: Global teardown (stop mock)
    R->>R: Write playwright-report/, allure-results/, custom-report/
    PW-->>U: Summary and exit code
```

### UI and API differences

| Stage | UI test | API test |
|---|---|---|
| Fixtures | `pageFixtures` or `adminFixtures` build page objects; Admin specs reuse the worker's saved session. | Only Playwright's `request` fixture, wrapped in `new ApiHelper(request, Routes.BASE_URL)`. |
| Browser | A WebKit page per test. | None (the `webkit` project still applies, but no page is opened). |
| Synchronisation | Page objects wait on the server responses their clicks trigger, plus spinners and dialogs. | `await` on each response; GET retries transient statuses. |
| Data | Live data read from the app, generated `QA_` usernames and passwords. | JSON files in `testdata/`. |
| Cleanup | `systemUserCleanup` deletes leftover users. | Not needed: FakeStore does not persist writes. |
| Failure evidence | Screenshot, video, trace on retry. | Error message and assertion message; no screenshot. |

---

## Page Object Model (POM)

### Conventions in this repository

- **One class per file** in `pages/`, named `<Screen>Page.ts`.
- **Locators are `readonly` properties** created in the constructor. Field labels are matched exactly (`exactText()`), so "Password" never matches "Confirm Password".
- **Constructor dependencies:** every page object takes a Playwright `Page`. Page objects that navigate (`LoginPage`, `DashboardPage`, `UserManagementPage`) also take an optional `onRetry` callback, which the fixtures supply to annotate retried navigations.
- **Actions synchronise on the server.** For example, `UserManagementPage.search()` waits for the `GET /api/v2/admin/users` response its click triggers, and returns that response's URL, total and users. `AddUserPage.saveNewUser()` waits for the `POST` and throws with the HTTP status if it fails.
- **No `test` or `expect` imports** in page objects; assertions stay in specs.
- **Row actions are matched by icon** (`button.oxd-icon-button:has(.bi-trash)`), because the buttons have no accessible name and their order differs between modules.
- **Page objects are accessed through fixtures**, never constructed in specs.

### Using page objects in a spec

```typescript
import { severity, feature, story } from 'allure-js-commons';

import { test, expect } from '../../../fixtures/adminFixtures';

test.describe('OrangeHRM Admin', () => {
  test.describe.configure({ timeout: 120_000 });

  test('TC_UI_ADMIN_011 - <description> @web @e2e', async ({ dashboardPage, userManagementPage }) => {
    await severity('normal');
    await feature('Admin');
    await story('<story>');

    await test.step('Open the Dashboard with the saved admin session', async () => {
      await dashboardPage.goto();
    });

    await test.step('Navigate to Admin > User Management', async () => {
      await userManagementPage.openFromMenu();
      await expect(userManagementPage.heading).toBeVisible();
    });
  });
});
```

### Creating a new page object

1. Create `pages/<Screen>Page.ts`, following [`13-page-object-template.md`](.kiro/steering/orangehrm/13-page-object-template.md) and the style of `UserManagementPage.ts`:

   ```typescript
   import { Locator, Page } from '@playwright/test';

   import { exactText } from '../utils/textMatchers';

   export class LeaveListPage {
     readonly page: Page;
     readonly spinner: Locator;

     constructor(page: Page) {
       this.page = page;
       this.spinner = page.locator('.oxd-loading-spinner');
     }

     async openFromMenu(): Promise<void> {
       await this.page.locator('.oxd-main-menu-item').filter({ hasText: exactText('Leave') }).click();
       await this.page.waitForURL('**/leave/viewLeaveList', { timeout: 15_000 });
       await this.spinner.first().waitFor({ state: 'hidden', timeout: 15_000 });
     }
   }
   ```

   (Illustrative only: `LeaveListPage` does not exist yet. Verify the route and selectors on the live application before relying on them.)

2. Register it in [`fixtures/pageFixtures.ts`](fixtures/pageFixtures.ts): add the type to `PageFixtures` and a fixture entry `leaveListPage: async ({ page }, use) => { await use(new LeaveListPage(page)); }`. It is then available from both `pageFixtures` and `adminFixtures`.
3. Reuse the shared utilities (`utils/oxdTable.ts`, `utils/textMatchers.ts`, `utils/navigation.ts`) instead of re-implementing them.

---

## API Testing

### Architecture

```text
spec (tests/api/<resource>_api/*.spec.ts)
  ├─ new ApiHelper(request, Routes.BASE_URL)   utils/apiHelper.ts
  ├─ Routes.<CONSTANT>.replace('{id}', …)      api/endpoints/routes.ts
  ├─ DataProvider.readJson(testdata/*.json)    utils/DataReader.ts
  └─ validateSchema(api/schemas/*.json, body)  utils/schemaValidator.ts
```

| Topic | Implementation |
|---|---|
| Request context | Playwright's built-in `request` fixture (one per test). No custom API fixture. |
| Base URL | `Routes.BASE_URL` = `FAKESTORE_BASE_URL`, falling back to `https://fakestoreapi.com`. |
| HTTP methods | `ApiHelper.get`, `post`, `put`, `delete`, each with a 15 s timeout and an `Accept: application/json` header. |
| Retries | `get()` only: up to 6 attempts with exponential backoff and jitter on status 403, 408, 425, 429, 5xx or a network error. It returns the last response, so the assertion reports the real status. Writes are never retried. |
| Authentication | `POST /auth/login` returns a token (`TC_API_LOGIN_001`). The other FakeStore endpoints are public, so no token is sent. |
| Path parameters | String replacement of placeholders, for example `Routes.GET_PRODUCT_BY_ID.replace('{id}', '1')`. |
| Query parameters | Route constants exist (`GET_PRODUCTS_WITH_LIMIT`, `GET_PRODUCTS_SORTED`, …) but no spec uses them yet. |
| Payloads | JSON files in `testdata/` with `create` and `update` objects. |
| Validation | Status code; `Array.isArray` and non-empty for lists; field types and values; returned ID equal to the requested ID; **JSON Schema** for products, users and carts; exact error text for invalid login. |
| Negative cases | Invalid login (401 and message), and unknown IDs (`…N` tests: 200 with an empty or `null` body, which is FakeStore's real behaviour). |
| CRUD note | FakeStore does not persist writes, so CRUD tests verify the request/response contract rather than persistence. |
| CI mock | With `FAKESTORE_USE_MOCK=true`, `utils/fakeStoreMock.ts` serves products (IDs 1–20), users (1–10), carts (1–7), login and CRUD responses that satisfy the same assertions and schemas. |

### Example (from `tc-api-products-004-get-single-product.spec.ts`)

```typescript
const requestedId = 1;
const endpoint = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(requestedId));
const api = new ApiHelper(request, Routes.BASE_URL);
const response = await api.get(endpoint);

expect(response.status(), 'Get product by ID should return status 200').toBe(200);
const product = await response.json() as Product;
const schema = validateSchema(PRODUCT_SCHEMA, product);
expect(schema.valid, `Product should match the product schema:\n${schema.errors}`).toBe(true);
expect(product.id, 'Returned product ID should match the requested ID').toBe(requestedId);
```

### Adding a new API test

1. If the endpoint is new, add a constant to `api/endpoints/routes.ts`.
2. If the response has a new shape, add a schema to `api/schemas/`.
3. Put request bodies in `testdata/<api>_<resource>_<purpose>.json`.
4. Create `tests/api/<resource>_api/tc-api-<resource>-<NNN>-<description>.spec.ts`, import `test` and `expect` from `@playwright/test`, add Allure labels, and end the title with `@api @e2e`.
5. If CI should run it, extend `utils/fakeStoreMock.ts` so the mock answers the new request.
6. Run it against both the real API and the mock:

   ```powershell
   npx playwright test tests/api/<resource>_api
   $env:FAKESTORE_USE_MOCK='true'; npx playwright test tests/api/<resource>_api; Remove-Item env:FAKESTORE_USE_MOCK
   ```

### How API tests differ from UI tests

API tests import `test` directly from `@playwright/test` (no page objects, fixtures or cleanup), open no browser page, use static JSON data, and run safely in parallel. UI tests always go through `fixtures/`, use live data, and run on one worker.

---

## Data-Driven Testing

### Current implementation

| Mechanism | Where | Status |
|---|---|---|
| JSON payload files | `testdata/fakestore_*_crud.json`, `fakestore_invalid_login.json` | Used by 4 API specs via `DataProvider.readJson()` |
| CSV and Excel readers | `DataProvider.readCsv()`, `readExcel()` | Available; no CSV or Excel files or specs yet |
| Generated data | `RandomDataUtil.getStrongPassword()`; `QA_${Date.now()}` usernames | Used by Admin specs 003, 005, 008, 010 |
| Live application data | `EmployeeListPage.getFirstEmployeeName()`, the employee autocomplete, `UserManagementPage.columnValues()` | Used by Admin specs 005, 006, 008, 009, 010, because the demo has no fixed data |
| Parameterised (looped) specs | — | **Not implemented.** No spec iterates over data rows. `orangehrm_logindata.json` holds rows intended for this but is not loaded. |
| Environment-specific data | — | **Not implemented.** All environments share `testdata/`. |

### Consuming JSON data (actual pattern)

```typescript
import path from 'path';

import { DataProvider } from '../../../utils/DataReader';

const payloadData = DataProvider.readJson(
  path.join(__dirname, '../../../testdata/fakestore_product_crud.json')
) as { create: ProductPayload; update: ProductPayload };
```

### Adding a parameterised test (pattern from steering file 14)

```typescript
const cases = DataProvider.readJson(
  path.join(__dirname, '../../../testdata/<file>.json')
) as Array<{ testName: string; username: string; expected: string }>;

for (const { testName, username, expected } of cases) {
  test(`TC_UI_LOGIN_0NN - ${testName} @web @e2e`, async ({ loginPage }) => {
    // …
  });
}
```

Keep credentials out of data files. Reference environment variable names instead, as `orangehrm_logindata.json` does.

---

## Reporting

### Outputs

| Output | Location | Produced by | Open with |
|---|---|---|---|
| Playwright HTML report | `playwright-report/` | `['html', { open: 'never', outputFolder: 'playwright-report' }]` | `npm run test:report` |
| Allure raw results | `allure-results/` | `allure-playwright` | Allure CLI (below) |
| Custom HTML dashboard | `custom-report/report_<runId>.html` and `custom-report/screenshots/` | `utils/CustomReporter.ts` | Open the file in a browser |
| Console progress | Terminal | `CustomReporter` (start banner, per-step ✅/❌, running totals, final summary) | — |
| Failure artifacts | `test-results/<test-folder>/` | Playwright `use` settings | Below |

### Evidence capture (from `playwright.config.ts`)

| Setting | Value | Effect |
|---|---|---|
| `screenshot` | `only-on-failure` | PNG of the page when a test fails. |
| `video` | `retain-on-failure` | `.webm` kept only for failed tests. |
| `trace` | `on-first-retry` | `trace.zip` recorded on the first retry. Retries happen only when `CI` is set, so locally use `--trace on` to record one. |
| Error context | Automatic | `error-context.md` with the page snapshot at the failure. |

### Commands

```powershell
npm run test:report                                    # Playwright HTML report
npx playwright show-trace test-results/<folder>/trace.zip
npx playwright test tc-ui-admin-005 --trace on         # force a trace locally

# Allure (requires the Allure CLI installed separately)
allure generate allure-results --clean -o allure-report
allure open allure-report
```

`allure-results/` accumulates across runs; `--clean` only clears the output folder. Delete `allure-results/` before a run for a single-run report. `allure-report/` is ignored by Git.

### Investigating a failure

1. In the HTML report, open the failed test. The **steps** show which `test.step` failed, and the error shows the locator, expected and received values.
2. Check the **annotations** for `navigation-retry` notes: they mean the demo was slow at that point.
3. Open the **screenshot** and `error-context.md` to see the page state, for example an "Invalid credentials" banner.
4. For timing problems, open the **trace** and inspect the network tab for the API call the page object was waiting on.
5. In Allure, use the `feature`, `story` and `severity` labels to group failures by area.

### In CI

GitHub Actions uploads `playwright-report-webkit` and `allure-results-webkit` (always, 30 days) and `test-results-webkit` (on failure, 7 days). `custom-report/` is not uploaded. Jenkins archives and publishes both reports; see below.

---

## CI/CD with GitHub Actions and Jenkins

### GitHub Actions

Workflow: [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml), job `e2e` ("Playwright - WebKit E2E").

| Aspect | Configuration |
|---|---|
| Triggers | `push` and `pull_request` to `main`, `master`, `feature/orangehrm-ui-fakestore-api-assessment`; `schedule` daily at 06:00 UTC (scheduled runs only run from the default branch); `workflow_dispatch` (manual, no inputs) |
| Runner and limit | `ubuntu-latest`, `timeout-minutes: 60` |
| Steps | Checkout → Node.js 20 with npm cache → `npm ci` → `npx playwright install --with-deps webkit` → availability check (`curl --fail --retry 5` against `WEB_APP_URL`) → `npx playwright test --project=webkit --grep @e2e` → upload artifacts |
| Environment | `CI: true`, `FAKESTORE_USE_MOCK: 'true'`, `APP_ENV: qa`; `WEB_APP_URL`, `FAKESTORE_BASE_URL` from Variables; `ADMIN_*`, `FAKESTORE_USERNAME/PASSWORD` from Secrets, then Variables, then **public-demo defaults written in the workflow** |
| Matrix and parallelism | No browser matrix; one job, one worker (from config). |
| Failure handling | The availability check fails the job before tests if the demo is unreachable. Tests retry twice. Artifact uploads run with `if: always()` / `if: failure()`. |

**Run it manually:** GitHub → *Actions* → *Playwright Tests* → *Run workflow*, and pick the branch.

### Jenkins

File: [`Jenkinsfile`](Jenkinsfile), a declarative pipeline for **Windows agents** (all steps use `powershell`).

| Aspect | Configuration |
|---|---|
| Prerequisites | A Windows agent with Node.js and Git; Jenkins Git tool named `Default`; plugins: Pipeline, Git, Timestamper, Allure, HTML Publisher. |
| Repository | `checkout scm`, so configure it as a *Pipeline from SCM* or *Multibranch* job pointing at this repository and branch. |
| Parameters | `TEST_SUITE`: `test:e2e`, `test:api`, `test:ui` (npm script names). `MODE`: `headless`, `headed` (adds `--headed` except for `test:api`). There is no browser parameter, because only `webkit` is configured. |
| Environment | `NODE_ENV=test`, `CI=1`. The pipeline writes `.env` from the agent's `APP_ENV`, `WEB_APP_URL`, `ADMIN_*` and `FAKESTORE_*` variables. |
| Stages | Checkout → `npm ci` → `npx playwright install` (all browsers) and write `.env` → `npm run <TEST_SUITE> [-- --headed]` |
| Post actions | Always: archive `playwright-report/**` and `allure-results/**`, publish Allure, publish the HTML report as "Playwright HTML Report". On success: delete `allure-results`. |
| Failure investigation | Open the build's *Allure Report* and *Playwright HTML Report* links, or download the archived artifacts. |

**Known gaps (not yet fixed):**

- No `credentials()` binding. Unless the agent or job defines `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `WEB_APP_URL`, `.env` is written with empty values and every UI test fails in the shared login.
- `FAKESTORE_USE_MOCK` is not set, so API tests call the real FakeStore API.
- Email notification is described in the file's header comment but **not implemented**.

*Proposed improvement (not implemented):* bind the secrets with `withCredentials` or `credentials('<id>')`, add `FAKESTORE_USE_MOCK = 'true'` to `environment`, and delete `.env` and `.auth/` in `post { always }`.

---

## Utilities and Helper Functions

| File | Export | Signature / behaviour | Used by |
|---|---|---|---|
| `utils/navigation.ts` | `gotoWithRetry(page, url, onRetry?)` | `Promise<void>`. Two attempts of 25 s; retries only `TimeoutError`, `net::ERR_*`, cancelled and detached-frame navigations; calls `onRetry(description)` before retrying. | `LoginPage`, `DashboardPage`, `UserManagementPage` |
| | `appUrl(path)` | `string`. Replaces `/auth/login` in `WEB_APP_URL` with `path`; throws a clear error if `WEB_APP_URL` is missing or malformed. | `DashboardPage.goto()`, `UserManagementPage.goto()` |
| `utils/textMatchers.ts` | `escapeRegExp(text)`, `exactText(text)`, `normalizeName(name)`, `namePattern(name)` | `exactText` → case-insensitive whole-text `RegExp`. `normalizeName` collapses whitespace (the Employee Name field double-spaces names without a middle name). `namePattern` → `RegExp` tolerant of spacing. | Page objects and Admin specs |
| `utils/oxdTable.ts` | `readColumnHeaders(headers)`, `columnIndex(headers, name)` | Waits for the header row and returns trimmed texts; returns a column index or throws listing the available columns. | `UserManagementPage`, `EmployeeListPage` |
| `utils/employeeAutocomplete.ts` | `fillEmployeeAutocomplete`, `getEmployeeSuggestions`, `selectFirstEmployeeSuggestion` | Waits for the PIM lookup **for that exact term**. Returns `{ options, requestUrl }` or `{ employee: { fullName, firstName, middleName, lastName, empNumber }, requestUrl }`. | `AddUserPage`, `UserManagementPage` |
| `utils/apiHelper.ts` | `class ApiHelper(request, baseUrl)` | `get(endpoint)` with retries; `post(endpoint, data)`, `put(endpoint, data)`, `delete(endpoint)`. All return `APIResponse`. | All API specs |
| `utils/schemaValidator.ts` | `validateSchema(schemaPath, data)` | `{ valid: boolean; errors: string }`; compiled validators are cached per schema path. | Product, user, cart GET specs |
| `utils/DataReader.ts` | `class DataProvider` | `readJson(path)`, `readCsv(path)` (rows as objects), `readExcel(path)` (first sheet as row arrays). | API CRUD and invalid-login specs |
| `utils/dataGenerator.ts` | `class RandomDataUtil` | Person, location, date and commerce values; `getStrongPassword(length = 12)` (always contains lower, upper, digit, symbol); `generate*Payload()` builders for products, users, carts and invalid login. | Admin specs (passwords); payload builders currently unused |
| `utils/helper.ts` | `class Helper` | `requireEnv(name)` throws `"<name> must be set"`; `getLoginDetails()` returns admin credentials from env; `convertPriceToNumber(price)`. | Admin specs 001, 002 (`requireEnv`) |
| `utils/fakeStoreMock.ts` | `startFakeStoreMock()` | Starts an HTTP server on `127.0.0.1` with a random port; returns `{ url, close }`. | `globalSetup.ts` |
| `utils/globalSetup.ts` | default export | Starts the mock when `FAKESTORE_USE_MOCK === 'true'`, sets `FAKESTORE_BASE_URL`, returns a teardown that stops it. | `playwright.config.ts` |
| `utils/CustomReporter.ts` | `class CustomReporter` | Playwright `Reporter`: live HTML dashboard with charts and per-step results, screenshot copies, console progress. Reads severity from title tags (the current titles carry none, so every test shows as `normal` there). | `playwright.config.ts` |

```typescript
// Example: exact matching and retry-aware navigation
import { exactText } from '../utils/textMatchers';
import { appUrl, gotoWithRetry } from '../utils/navigation';

await page.locator('.oxd-label', { hasText: exactText('Password') });   // not "Confirm Password"
await gotoWithRetry(page, appUrl('/pim/viewEmployeeList'));
```

---

## Coding Standards and Best Practices

### What is enforced, and how

No linter or formatter is configured. Standards are enforced by:

- **TypeScript strict mode**, checked by `npx tsc --noEmit`. Run it manually: CI does not run it yet.
- **Code review**, using the two quality-gate prompts.
- **Kiro steering files**, applied automatically during AI-assisted work.

### Conventions used in the codebase

| Area | Convention |
|---|---|
| Spec files | `tc-<layer>-<suite>-<NNN>-<kebab-description>.spec.ts` in `tests/ui/<suite>_workflows/` or `tests/api/<resource>_api/` |
| Test titles | `TC_<LAYER>_<SUITE>_<NNN> - <description> <tags>`, for example `TC_UI_ADMIN_005 - create and delete a QA system user @web @e2e` |
| Describe blocks | `'OrangeHRM Login'`, `'OrangeHRM Admin'`, `'FakeStore Products API'` |
| Steps | Every logical action in `test.step('<Imperative description>', …)` |
| Allure labels | `severity()`, `feature()`, `story()` at the start of each test |
| Page objects | `PascalCase` + `Page.ts`; `readonly` locators; actions `camelCase` returning `Promise<…>` |
| Locator priority | Role → label → placeholder → text → label-scoped `.oxd-*` → attribute → structural class (steering file 02). Exact text matching for labels. |
| Synchronisation | Wait on the triggering network response, spinners or dialogs. **No `waitForTimeout`** or fixed sleeps. |
| Assertions | Web-first (`toHaveText`, `toHaveCount`, `toBeVisible`) with a message where helpful; validate business outcomes, not only visibility. |
| Fixtures | Use fixtures; never `new XxxPage(page)` in a spec. Authenticated UI specs use `adminFixtures`. |
| Test data | `QA_<timestamp>` for created records; generated passwords; no hardcoded IDs; never rely on existing demo records. |
| Cleanup | Call `systemUserCleanup.track(username)` **before** saving, and `release(username)` after a confirmed delete. |
| Errors | Throw with a precise message (missing variable name, HTTP status); never swallow errors; never `try/catch` around assertions. |
| Secrets | Environment variables only; never log or commit values. |
| Timeouts | Keep the 60 s default; raise per file with `test.describe.configure({ timeout })` and a comment explaining why. |
| Imports | External packages first, a blank line, then internal paths. |

### Git practices

- Work on a feature branch; the current long-lived branch is `feature/orangehrm-ui-fakestore-api-assessment`.
- The commit history uses Conventional Commit prefixes (`test(ui): …`, `test(api): …`, `fix(api): …`, `ci: …`). Follow the same style.
- Commit specs together with the page objects, fixtures and utilities they import.
- Never commit `.env`, `.auth/` or report folders; `.gitignore` covers them.

---

## Troubleshooting and Common Issues

| Symptom | Likely cause | What to do |
|---|---|---|
| Every UI test fails with **"Invalid credentials"** although `.env` is correct | Shell variables override `.env` (dotenv does not overwrite them), for example values copied with inline comments. | `Get-ChildItem env:ADMIN_*, env:WEB_APP_URL` (bash: `env \| grep -E 'ADMIN_\|WEB_APP'`), then remove them: `Remove-Item env:ADMIN_USERNAME, env:ADMIN_PASSWORD`. Open a new terminal if unsure. |
| `WEB_APP_URL is not set` or `must be the OrangeHRM login URL ending in "/auth/login"` | Missing or wrong `WEB_APP_URL`. | Set it to the full login URL. |
| `ADMIN_USERNAME and ADMIN_PASSWORD must be set` | Missing credentials (locally or in CI/Jenkins). | Add them to `.env` or to the CI secret store. |
| `page.goto: Timeout 25000ms exceeded`, or a `navigation-retry` annotation | The demo is slow or down. | `curl -I <WEB_APP_URL>`; re-run later. In CI the availability step fails first when the demo is fully down. |
| `The saved admin session was rejected` | The demo reset or expired the session. | Re-run. Each new worker logs in again, and after a failure Playwright starts a new worker. |
| `strict mode violation: locator('.oxd-loading-spinner') resolved to N elements` | Known flakiness in `TC_UI_LOGIN_001`, `005`, `008`, `010`: they wait on a locator that can match several spinners. | Usually passes on retry. Fix: wait on `.first()` or assert `toHaveCount(0)`. |
| `No employee matched "a" on this instance` | The demo's PIM data changed. | Re-run after the demo reset, or change the search term in the spec. |
| `Project(s) "chromium" not found` | Only `webkit` is configured. | Use `--project=webkit`, or add a project (see [Running in other browsers](#running-in-other-browsers)). |
| `Executable doesn't exist at …webkit…` | Browser not installed. | `npx playwright install webkit` (Linux: add `--with-deps`). |
| API GET tests fail with 403 or 429 | FakeStore throttling. | `ApiHelper.get()` already retries; use `FAKESTORE_USE_MOCK=true` for a deterministic run. |
| `TC_API_LOGIN_001` is skipped | `FAKESTORE_USERNAME` or `FAKESTORE_PASSWORD` is not set. | Set both. |
| `allure: command not found` | The Allure CLI is not a project dependency. | Install it separately (it needs Java). |
| `QA_` users left on the demo | A run was cancelled before teardown (for example at the CI job timeout). | Search System Users for `QA_` and delete your own leftovers. Never delete other users' records. |
| `npm ci` fails on `engines` | Node or npm too old. | Use Node 20.19+ (an LTS release is recommended) and npm 10+. |
| Git warns "LF will be replaced by CRLF" | No `.gitattributes`; `core.autocrlf=true`. | Harmless. A `.gitattributes` with `* text=auto eol=lf` would stop it. |
| CI job cancelled at 60 minutes | With 2 retries, a slow demo can exceed the job limit. | Re-run; consider `--max-failures` or a higher `timeout-minutes`. |

Useful debugging commands:

```bash
npx playwright test <file> --debug        # step through with the Inspector
npx playwright test <file> --trace on     # record a trace locally
npx playwright test --last-failed         # re-run only the last failures
npx tsc --noEmit                          # type errors
npx playwright test --list                # discovery and filters
```

---

## Contribution Guidelines

1. **Branch** from the integration branch with a descriptive name, for example `feature/pim-employee-search`.
2. **Explore and document** the scenario: use the exploration prompt, then add or update a test-case document in `test-cases/` and a scenario prompt in `prompts/…_test_prompts/`.
3. **Add a UI test** in `tests/ui/<suite>_workflows/`, using `adminFixtures` for authenticated flows or `pageFixtures` for signed-out flows, with the `@web @e2e` title format.
4. **Update or add page objects** in `pages/`, register them in `fixtures/pageFixtures.ts`, and reuse the `utils/` helpers.
5. **Add an API test** in `tests/api/<resource>_api/`, with routes, schemas and JSON data as described in [API Testing](#api-testing), and extend the mock if CI should run it.
6. **Add test data** to `testdata/` with no credentials; generate unique values for anything the test creates.
7. **Update prompts or steering** when you change a convention, and keep [`.kiro/steering/orangehrm/README.md`](.kiro/steering/orangehrm/README.md) in step with the files.
8. **Validate locally:**

   ```powershell
   npx tsc --noEmit
   npx playwright test --list
   npx playwright test <your new spec> --repeat-each=2 --retries=0
   $env:CI='true'; npx playwright test --project=webkit --grep @e2e; Remove-Item env:CI   # full CI suite
   ```

9. **Review** with [`pre_push_automation_code_review.prompt.md`](prompts/automation_quality_gates/pre_push_automation_code_review.prompt.md), and for config or CI changes [`pre_push_cicd_readiness_analysis.prompt.md`](prompts/automation_quality_gates/pre_push_cicd_readiness_analysis.prompt.md). Fix Critical, High and Medium findings, or record why they are accepted.
10. **Raise a pull request** against `main` (or the agreed integration branch). GitHub Actions runs automatically; make sure it is green and attach the report artifact for any failure discussion.
11. **Update this README** whenever you add a folder, script, environment variable, fixture, or CI behaviour.

