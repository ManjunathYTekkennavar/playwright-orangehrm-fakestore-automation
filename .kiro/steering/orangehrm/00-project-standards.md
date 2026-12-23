---
inclusion: always
---

# 00 – Project Conventions

## Purpose

Defines the folder layout, file naming rules, TypeScript style, and import
conventions that every generated file in this project must follow. Kiro must
apply these rules to all code it writes or modifies.

---

## Folder Layout

```
Demo_OrangeHRM_FakeStoreAPI/
├── .env                        # Environment variables (gitignored)
├── .env.example                # Placeholder env file (committed)
├── .github/workflows/          # CI workflow
├── .kiro/steering/orangehrm/   # These steering files
├── api/
│   ├── endpoints/routes.ts     # FakeStore API route constants
│   └── schemas/                # JSON schema files for API response validation
├── pages/                      # Page Object classes
├── prompts/                    # Prompt documents for AI-assisted generation
├── testdata/                   # Static JSON/CSV/Excel test data files
├── tests/
│   ├── ui/                     # OrangeHRM UI test specs
│   └── api/                    # FakeStore API test specs
├── utils/                      # Shared utility classes and helpers
├── package.json
├── playwright.config.ts
└── tsconfig.json
```

---

## Naming Conventions

| Artifact | Convention | Example |
|----------|-----------|---------|
| Page object file | `PascalCase` + `Page.ts` | `LoginPage.ts` |
| Test spec file | lowercase kebab-case + `.spec.ts` | `login.spec.ts`, `employee-list.spec.ts` |
| Utility file | `camelCase.ts` or `PascalCase.ts` | `helper.ts`, `DataReader.ts` |
| Class name | `PascalCase` | `LoginPage`, `RandomDataUtil` |
| Method name | `camelCase` | `loginWithEnvCredentials()` |
| Test describe block | Module name + feature | `'OrangeHRM Login'` |
| Test name | Sentence starting with `should` | `'should login with valid credentials'` |
| Constant | `UPPER_SNAKE_CASE` | `BASE_URL` |

---

## TypeScript Style

- Target: `ES2022`. Module: `Node16`. Strict mode is on.
- All files use `.ts` extensions.
- Always declare types. Avoid `any` where possible; use `unknown` and narrow.
- Use `async`/`await`. Never mix `.then()` chaining with `await` in the same
  block.
- Import order: external packages first, then internal paths. One blank line
  between groups.
- No `console.log` in test files or utility files.
- No hardcoded strings for URLs, credentials, or environment-specific values.

---

## Import Conventions

```typescript
// External packages first
import { test, expect, Page } from '@playwright/test';
import { faker } from '@faker-js/faker';

// Internal imports
import { LoginPage }      from '../pages/LoginPage';
import { RandomDataUtil } from '../utils/dataGenerator';
import { DataProvider }   from '../utils/DataReader';
```

---

## Playwright Config Conventions

The active `playwright.config.ts` sets:

- `timeout`: 30 000 ms per test
- `testDir`: `./tests`
- `fullyParallel`: true, with `workers: 1` locally and in CI (parallel logins
  time out on the shared demo)
- `retries`: 2 in CI, 0 locally
- `headless`: true in CI, false locally
- `viewport`: 1280 × 720
- Reporter: HTML (`reports/`), custom reporter, Allure (`allure-results/`)
- Active browser: **Chromium only** (Firefox and WebKit are commented out)

Do not change these settings in generated code. Reference them when setting
test-level timeouts or when deciding whether parallel execution is safe.

---

## Rules and Constraints

- **Do** place UI tests in `tests/ui/`, API tests in `tests/api/`.
- **Do** place all page objects in `pages/` with one class per file.
- **Do** place shared utilities in `utils/`. Never put utility logic inside
  spec files.
- **Do not** create files outside the folders listed above without explicit
  instruction.
- **Do not** modify `playwright.config.ts`, `tsconfig.json`, or `package.json`
  unless specifically asked.
- **Do not** install new npm packages without explicit instruction.
