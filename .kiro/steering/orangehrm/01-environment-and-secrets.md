---
inclusion: always
---

# 01 – Environment Variables and Credentials

## Purpose

Defines how credentials, base URLs, and environment-specific values are stored
and accessed across the OrangeHRM automation project. Every generated file must
follow these rules — no exceptions.

---

## When Kiro Should Apply It

- Any time a file needs the application URL, username, or password.
- When generating page objects, spec files, fixtures, or config files.
- When reviewing code for hardcoded secrets.

---

## Environment Variable Reference

| Variable | Used for |
|----------|---------|
| `WEB_APP_URL` | Full OrangeHRM login page URL |
| `ADMIN_USERNAME` | Admin login username |
| `ADMIN_PASSWORD` | Admin login password |
| `APP_ENV` | Current environment tag (e.g., `qa`) |

These variables are defined in `.env` (gitignored) and documented in
`.env.example` (committed, with placeholder values only).

---

## Rules and Constraints

**Do:**
- Read all credentials and URLs with `process.env.VARIABLE_NAME`.
- Assert that required variables are present at the start of setup files or
  global fixtures using a guard such as:
  ```typescript
  if (!process.env.WEB_APP_URL) throw new Error('WEB_APP_URL is not set');
  ```
- Keep `.env.example` up to date whenever a new variable is added.
- Load `.env` via `dotenv` only in utility files that run outside Playwright
  (e.g., `dbClient.ts`). Playwright loads `.env` automatically through its
  config.

**Do not:**
- Hardcode any URL, username, password, or token anywhere in source files.
- Commit `.env` to version control (it is in `.gitignore`).
- Log the value of any credential variable.
- Use `process.env.VARIABLE!` non-null assertion without a preceding guard.

---

## `.env.example` (committed placeholder)

```dotenv
# Environment
APP_ENV=qa

# OrangeHRM Web Application
WEB_APP_URL=https://your-orangehrm-instance/web/index.php/auth/login
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_admin_password

# Database (optional – only needed for DB-layer tests)
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=
```

---

## Reading Variables in TypeScript

```typescript
// In a Playwright spec or page object
const baseUrl  = process.env.WEB_APP_URL   ?? '';
const username = process.env.ADMIN_USERNAME ?? '';
const password = process.env.ADMIN_PASSWORD ?? '';
```

```typescript
// In playwright.config.ts (use object)
use: {
  baseURL: process.env.WEB_APP_URL,
},
```

---

## OrangeHRM-Specific Notes

- The full login page path is stored as `WEB_APP_URL`. The current
  `playwright.config.ts` has no `baseURL` setting. Until one is added, login
  page objects should call `page.goto(process.env.WEB_APP_URL!)` after a guard.
- For relative navigation in an environment with `baseURL` configured, derive
  application paths from `/web/index.php/...` rather than duplicating the host.
- The demo is public and shared. Credentials are well-known, but they must still
  come from environment variables so the framework works with any OrangeHRM
  instance by changing only `.env`.
