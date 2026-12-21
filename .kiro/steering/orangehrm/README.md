---
inclusion: always
---

# OrangeHRM Steering Files – Index and Usage Guide

This folder contains Kiro steering files for the OrangeHRM web automation
project. Files are loaded according to their frontmatter inclusion mode.
Read this file first to understand what each steering file covers and when it applies.

---

## Application Under Test

- **Name:** OrangeHRM Open Source Demo
- **Tech stack:** Playwright + TypeScript
- **Framework:** Vue 3 SPA (Symfony 5.4 backend, REST API v2)
- **URL:** stored in `process.env.WEB_APP_URL`
- **Credentials:** `process.env.ADMIN_USERNAME` / `process.env.ADMIN_PASSWORD`

> Never hardcode the URL or credentials. Always read from environment variables.
> See #[[file:.kiro/steering/orangehrm/01-environment-and-secrets.md]].

---

## Steering File Index

| File | Inclusion | Covers |
|------|-----------|--------|
| `00-project-standards.md` | always | Folder layout, naming rules, TypeScript style |
| `01-environment-and-secrets.md` | always | `.env` variables, `.env.example`, secret handling |
| `02-locator-strategy.md` | always | Locator priority order, OrangeHRM-specific selectors |
| `03-wait-and-synchronization.md` | always | Spinner, toast, modal, autocomplete waits |
| `04-authentication-session.md` | tests/**/*.ts | Login, logout, `storageState` session reuse |
| `05-ui-navigation.md` | tests/**/*.ts | Side menu, sub-menu, breadcrumb navigation |
| `06-form-control-patterns.md` | tests/**/*.ts | Text input, dropdown, date picker, autocomplete |
| `07-table-grid-patterns.md` | tests/**/*.ts | Row reads, search, pagination, row actions, delete |
| `08-ui-assertions.md` | tests/**/*.ts | URL, toast, field value, inline error assertions |
| `09-test-data-cleanup.md` | tests/**/*.ts | Unique data generation, cleanup, shared demo rules |
| `10-file-upload-patterns.md` | manual | File chooser, photo upload, CSV import |
| `11-reporting-and-artifacts.md` | tests/**/*.ts | test.step, screenshots, Allure, custom reporter |
| `12-retry-and-error-handling.md` | tests/**/*.ts | Retry policy, flakiness guard, shared-demo errors |
| `13-page-object-template.md` | manual | Canonical page object class structure |
| `14-ui-test-template.md` | manual | Canonical spec file structure |
| `15-product-overview.md` | always | Product domain, roles, modules, and relationships |
| `16-application-overview.md` | auto | Navigation hierarchy and shared application components |
| `17-end-to-end-workflows.md` | manual | End-to-end workflow references |
| `18-business-rules-and-validations.md` | auto | Application rules and validation messages |
| `19-testing-guidelines.md` | fileMatch | UI coverage and test reliability guidance |
| `20-tech-stack.md` | always | Verified framework, dependencies, and configuration |
| `21-exploration-template.md` | manual | Application exploration process and evidence rules |

---

## How Kiro Uses These Files

- Files with `inclusion: always` are injected into every agent context
  automatically.
- Files with `inclusion: fileMatch` and `fileMatchPattern: "tests/**/*.ts"` are
  injected when the agent is working on any file inside `tests/`.
- Files with `inclusion: manual` are injected only when you explicitly reference
  them with `#[[file:...]]` in a prompt.

---

## Cross-File References

The files reference each other with `#[[file:...]]` links where relevant:

- #[[file:.kiro/steering/orangehrm/00-project-standards.md]]
- #[[file:.kiro/steering/orangehrm/01-environment-and-secrets.md]]
- #[[file:.kiro/steering/orangehrm/02-locator-strategy.md]]
- #[[file:.kiro/steering/orangehrm/03-wait-and-synchronization.md]]
- #[[file:.kiro/steering/orangehrm/04-authentication-session.md]]
- #[[file:.kiro/steering/orangehrm/05-ui-navigation.md]]
- #[[file:.kiro/steering/orangehrm/06-form-control-patterns.md]]
- #[[file:.kiro/steering/orangehrm/07-table-grid-patterns.md]]
- #[[file:.kiro/steering/orangehrm/08-ui-assertions.md]]
- #[[file:.kiro/steering/orangehrm/09-test-data-cleanup.md]]
- #[[file:.kiro/steering/orangehrm/10-file-upload-patterns.md]]
- #[[file:.kiro/steering/orangehrm/11-reporting-and-artifacts.md]]
- #[[file:.kiro/steering/orangehrm/12-retry-and-error-handling.md]]
- #[[file:.kiro/steering/orangehrm/13-page-object-template.md]]
- #[[file:.kiro/steering/orangehrm/14-ui-test-template.md]]
- #[[file:.kiro/steering/orangehrm/15-product-overview.md]]
- #[[file:.kiro/steering/orangehrm/16-application-overview.md]]
- #[[file:.kiro/steering/orangehrm/17-end-to-end-workflows.md]]
- #[[file:.kiro/steering/orangehrm/18-business-rules-and-validations.md]]
- #[[file:.kiro/steering/orangehrm/19-testing-guidelines.md]]
- #[[file:.kiro/steering/orangehrm/20-tech-stack.md]]
