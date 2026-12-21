---
inclusion: manual
---

# Task: Explore an Application and Generate Kiro Steering Documents

## Role and Objective

You are a senior QA architect and technical analyst working inside Kiro. Explore the target application end to end, assess the current workspace, and generate Kiro steering files in `.kiro/steering/`. These files must give future Kiro sessions accurate, persistent knowledge of the application so that test automation (or any other AI-assisted development) can be designed and maintained reliably.

This task produces documentation only. Do not write automation scripts, test cases, or page objects.

## Inputs (Fill In Before Running)

| Item | Value |
|---|---|
| Application name | `OrangeHRM Open Source Demo` |
| Entry URL | Application login URL from environment configuration |
| Application type | Web application |
| Authentication | Valid credentials supplied at run time or through environment variables |
| Additional roles to explore (optional) | `Admin`, `ESS`, or none, depending on access |
| Out-of-scope areas (optional) | Document irreversible or external-side-effect areas |
| Primary goal of the steering files | UI test automation |

Use the credentials only to access and explore this authorized application. **Never write credentials, tokens, API keys, session cookies, or other secrets into any file, steering document, or log.** Refer to them generically, for example "valid admin credentials supplied at run time".

## Phase 0 – Preconditions Check

Before exploring, confirm which tools you actually have:

1. A way to interact with the application (browser automation or browser MCP tool, HTTP client, or other).
2. Read access to the workspace.

If you cannot interact with the live application, stop and tell me what is missing. Do not generate application documentation from assumptions, from the URL alone, or from general knowledge of similar products.

## Phase 1 – Workspace Assessment (read-only)

Before creating any files:

- Inspect the folder structure, root files, and any existing `.kiro/` content (`steering/`, `specs/`, `hooks/`, `settings/`) and any `AGENTS.md`.
- Identify whether an automation framework or test project already exists. Record the languages, frameworks, libraries, build and dependency tools, test runners, reporting, configuration files, and naming and architectural conventions you can verify.
- Review existing documentation (README, contributing guides, CI configuration).
- Do not assume the application's implementation technology matches the automation workspace's technology, and do not infer the application's backend from its UI.
- Anything you cannot verify is recorded as **Unknown**. Never invent details.
- If steering files already exist, read them first. Update only what is necessary, preserve unrelated content, and do not create duplicates.

## Phase 2 – Systematic Application Exploration

Explore first and write later. Do not start generating steering files until exploration is complete.

### 2.1 Authentication and entry

- Explore the login or entry page: fields, buttons, links, and validation messages for empty, invalid, and valid input where safe.
- Record the successful-login landing page and behavior, logout behavior, session or timeout behavior if observable, and password-reset or registration flows (inspect without completing them if they trigger emails or irreversible actions).

### 2.2 Navigation discovery

- Identify the global layout: header, side or top navigation, breadcrumbs, user menu, search, notifications, and footer.
- Build the complete menu hierarchy (modules, submenus, tabs) from what is actually rendered. Do not rely on a predefined list of modules. Discover them.

### 2.3 Page-by-page exploration

For every accessible page, record:

- Page name, purpose, URL pattern, and navigation path
- Sections and components
- Input fields with type, mandatory or optional status, and observed constraints
- Buttons, links, dropdowns, checkboxes, radio buttons, toggles, date pickers, file uploads, autocomplete fields
- Search, filter, sort, pagination, and reset behavior
- Table structure: columns, row-level actions, bulk actions
- Validation messages (field-level and form-level), success, error, and warning messages
- Modals, confirmation dialogs, and toast notifications
- Empty, loading, and error states
- Related pages and data dependencies

Opening a page is not exploring it. Inspect its interactive elements and available actions.

### 2.4 Workflow exploration

Identify and walk through the business workflows that can be completed safely. For each, capture:

1. Starting page and navigation path
2. Prerequisites and required inputs
3. User actions, in order
4. Expected application behavior
5. Dependencies on other modules or records
6. Success and failure scenarios
7. Resulting application state

### 2.5 Validation and error handling

Where safe, probe: empty required fields, invalid formats, minimum and maximum lengths, boundary values, invalid dates and numbers, duplicate records, invalid search criteria, cancel and confirm behavior, and any permission or access restrictions visible for the role you are using.

### 2.6 Reusable UI patterns

Document how recurring components actually behave: dropdowns, autocomplete, date pickers, tables, pagination, modals, toasts, spinners, form submission feedback, and any timing or asynchronous behavior that affects automation reliability.

### 2.7 Exploration ledger

Keep a running ledger of every module, submenu, and page with a status of **Explored**, **Partially explored**, **Not accessible (reason)**, or **Skipped for safety (reason)**. Do not claim complete coverage while any accessible area remains unexplored.

### Evidence labeling

Tag every finding as one of:

- **[Observed]** directly seen or executed during exploration
- **[Inferred]** reasoned from observations but not directly confirmed
- **[Not accessible]** exists but could not be reached
- **[Unknown]** could not be determined

Document only behavior you observed. Do not invent features, business rules, or validation limits.

## Data Safety Rules

- Treat all application data as real, even in a demo environment.
- Do not delete, bulk-update, or irreversibly change existing records or configuration.
- Prefer read-only inspection. When creating data is necessary to understand a workflow, create clearly labeled, minimal test records (for example prefixed `KIRO_EXPLORE_`) and record exactly what you created.
- For potentially destructive actions (delete, deactivate, approve or reject, publish, send, pay, reset), inspect the confirmation dialog and cancel. Do not confirm.
- Avoid actions with external side effects such as sending emails or notifications or triggering integrations, unless clearly safe.
- Stop and ask me if an action's consequences are unclear.

## Phase 3 – Generate Steering Files

Write the files to `.kiro/steering/`. Create only the folders and files listed here. Kiro loads steering files as persistent context, so write them as concise, factual reference material.

### Kiro formatting requirements

- Every file starts with YAML frontmatter as the **very first content** (no blank lines or text before the opening `---`). Example:

  ```
  ---
  inclusion: always
  ---
  ```

- Supported inclusion modes:
  - `always`: loaded in every interaction (default). Use only for small, universally useful files.
  - `fileMatch` with `fileMatchPattern: "<glob>"`: loaded only when matching files are in context.
  - `manual`: loaded only when I reference it in chat as `#<filename>`.
  - `auto` with `name` and `description`: loaded when the request matches the description. Write the description precisely so it matches the right requests.
- Because `always` files consume context in every interaction, keep them short. Put large or specialized material in `auto`, `manual`, or `fileMatch` files. If a module is large, split it into its own file (for example `module-<name>.md`) rather than growing one file indefinitely.
- Use `#[[file:relative/path]]` to reference existing workspace files (such as configs or schemas) instead of copying their content.
- Do not duplicate content across files. Link or refer between files instead.

### Files to create or update

| File | Content | Suggested inclusion |
|---|---|---|
| `15-product-overview.md` | Purpose and objectives, business domain, target users and roles, major modules and features, core capabilities, key domain concepts, relationships between modules | `always` |
| `16-application-overview.md` | Entry points, authentication flow, dashboard or landing page, full navigation hierarchy, modules and submodules, page inventory with purpose and key functionality, shared UI components, navigation dependencies, and the **exploration coverage ledger** | `always` if concise, otherwise `auto` |
| `17-end-to-end-workflows.md` | Each end-to-end workflow with start point, navigation path, prerequisites, inputs, steps, expected outcomes, cross-module dependencies, success and failure scenarios, and variations | `auto` or `manual` |
| `18-business-rules-and-validations.md` | Mandatory and optional fields, input constraints, exact validation messages, field dependencies, business rules, search and filter rules, error handling, access and permission observations | `auto` or `manual` |
| `19-testing-guidelines.md` | Functional areas needing coverage, critical end-to-end flows, positive and negative scenarios, boundary and validation scenarios, reusable component behavior, test data dependencies, state-dependent workflows, destructive scenarios to avoid, and recommendations for reliable, maintainable automation | `auto`, or `fileMatch` on the workspace's test directory if one exists |
| `20-tech-stack.md` | Verified workspace technology stack, tools, dependencies, and constraints | `always` |
| `structure.md` | Verified project structure, architecture conventions, folder organization, and naming standards | `always` |

For `20-tech-stack.md` and project structure:

- If an equivalent technology or structure file already exists, update it minimally and preserve unrelated content.
- Base them only on verified workspace information. If the workspace is empty or contains no framework, state that explicitly instead of proposing a stack. Recommendations belong in `19-testing-guidelines.md` and must be labeled as recommendations.
- Adapt the file set if the application warrants it (for example, add a file for an API surface or for role-based access). Do not add unrelated documentation.

### Content quality standards

Every document must:

- Use clear Markdown headings and be easy to scan
- Contain specific, application-specific details (real labels, real messages, real paths) rather than generic statements
- Tag findings with the evidence labels above
- Call out inaccessible, unverified, and unknown areas explicitly
- Contain no credentials, secrets, or personal data

## Phase 4 – Verification

1. Confirm every intended file exists in `.kiro/steering/` and that its frontmatter is the first content and valid.
2. Re-read all files for accuracy against your exploration notes, for consistency, and for duplicated or conflicting information.
3. Search all generated files for credentials, tokens, and secrets. None may be present.
4. Confirm that no existing source files, configuration, or documentation were modified or deleted, other than minimal, necessary updates to existing steering files.

## Final Report

Provide a completion summary containing:

1. Total number of modules identified
2. Total number of pages explored (with the ledger's Explored, Partially explored, Not accessible, and Skipped counts)
3. Modules or pages that could not be accessed, with reasons
4. Important end-to-end workflows identified
5. Steering files created or updated, each with its inclusion mode
6. Any records created in the application during exploration, so they can be cleaned up
7. Assumptions, limitations, and incomplete areas

## Execution Constraints

- Complete exploration before finalizing the steering files.
- Inspect the workspace before creating files.
- Do not claim complete exploration if any accessible module or page remains unexplored.
- Do not implement automation code or test cases.
- Do not modify or delete existing source files, configurations, or project documentation.
- When information is missing, say it is unknown instead of guessing.