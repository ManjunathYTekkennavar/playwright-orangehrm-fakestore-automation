---
inclusion: always
---

# Technology Stack – Verified

All entries [Observed] from workspace files unless labelled.

## Automation Framework

| Item | Value |
|------|-------|
| Language | TypeScript — strict mode (`strict: true`) |
| Test runner | `@playwright/test` v1.66.1 |
| Node.js module system | ES2022 target, Node16 module resolution |
| Package manager | npm (uses `package-lock.json`) |
| Active browser project | Chromium only — Firefox and WebKit projects are commented out in `playwright.config.ts` |

## Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@faker-js/faker` | ^10.6.0 | Random test data generation |
| `allure-playwright` | ^3.16.0 | Allure report integration |
| `ajv` | ^8.20.0 | JSON schema validation |
| `dotenv` | ^18.0.10 | Environment variable loading |
| `csv-parse` | ^7.0.3 | CSV test data reading |
| `xlsx` | ^0.18.5 | Excel test data reading |
| `luxon` | ^3.7.2 | Date/time utilities |
| `@axe-core/playwright` | ^4.14.1 | Accessibility scanning |

## Dev Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@playwright/test` | ^1.66.1 | Test runner |
| `@types/node` | ^26.6.12 | Node.js type definitions |

## Application Under Test

| Item | Value |
|------|-------|
| Application | OrangeHRM Open Source Demo |
| Frontend | Vue 3 SPA |
| Backend | PHP / Symfony 5.4, REST API v2 — [Inferred] |
| Session | HttpOnly cookie — cannot be read via `document.cookie` |
| Entry URL | `process.env.WEB_APP_URL` |

## Playwright Configuration Summary

| Setting | Value |
|---------|-------|
| `testDir` | `./tests` |
| `timeout` | 30 000 ms |
| `fullyParallel` | `true` |
| `retries` | 2 in CI, 0 locally |
| `workers` | 1 in CI, default locally |
| `headless` | `true` in CI, `false` locally |
| `viewport` | 1280 × 720 |
| `trace` | `on-first-retry` |
| `screenshot` | `only-on-failure` |
| `video` | `retain-on-failure` |

Full config: `playwright.config.ts`

## Reporters

| Reporter | Output Location | Open Command |
|----------|----------------|-------------|
| Playwright HTML | `reports/` | `npm run test:report` |
| Custom HTML | `custom-report/report_<runId>.html` | Open directly in browser |
| Allure | `allure-results/` | `npx allure generate && npx allure open` |

## CI/CD

GitHub Actions: `.github/workflows/playwright.yml`
Triggers: push/PR to main or master, daily schedule at 06:00 UTC, manual dispatch with browser and suite selectors.
