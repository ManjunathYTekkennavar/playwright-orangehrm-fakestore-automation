# Playwright TypeScript Automation Framework

This repository contains Playwright API and UI automation tests.

## Prerequisites

- Node.js 20 or newer
- npm
- Playwright browser binaries

## Installation

```powershell
npm ci
npx playwright install --with-deps
Copy-Item .env.example .env
```

Edit `.env` and replace placeholder values. Never commit `.env`.

## Environment variables

| Variable | Purpose |
|---|---|
| `APP_ENV` | Environment label |
| `WEB_APP_URL` | OrangeHRM login page URL |
| `ADMIN_USERNAME` | OrangeHRM login username |
| `ADMIN_PASSWORD` | OrangeHRM login password |
| `FAKESTORE_BASE_URL` | FakeStore API base URL |
| `FAKESTORE_USERNAME` | FakeStore API username |
| `FAKESTORE_PASSWORD` | FakeStore API password |

## Running tests

```powershell
npm test
npm run test:api
npm run test:ui
npm run test:headed
npm run test:report
```

API tests are under `tests/api/`. UI-only tests are under `tests/ui/`.

## Reports

The Playwright HTML report is written to `playwright-report/`. Allure raw results are written to `allure-results/`.
Both directories are generated artifacts and must not be committed.

## CI configuration

GitHub Actions requires repository secrets:

- `WEB_APP_URL`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `FAKESTORE_USERNAME`
- `FAKESTORE_PASSWORD`

`FAKESTORE_BASE_URL` may be configured as a secret or repository variable; it may also fall back to the public FakeStore URL in code.

Jenkins must expose the same environment variable names through Jenkins credentials or environment configuration. The pipeline writes a local `.env` for execution only; `.env` remains excluded from Git.
