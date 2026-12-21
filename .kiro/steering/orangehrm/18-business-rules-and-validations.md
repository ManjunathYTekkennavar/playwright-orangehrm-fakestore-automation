---
inclusion: auto
name: business-rules-and-validations
description: Loaded when writing tests or code that involves OrangeHRM form validation, field constraints, error messages, or business rules
---

# OrangeHRM – Business Rules and Validations

Evidence labels: [Observed] = directly confirmed · [Inferred] = reasoned from observations

---

## Universal Form Behaviour [Observed]

- Required fields: orange asterisk on label via `.oxd-label--required`
- Required field error text: **`"Required"`** — `.oxd-input-field-error-message` below the field
- Errors appear **on submit only** — not on blur or change
- Labels are **not** linked to inputs via `for`/`id` pairs — scope inputs via `.oxd-input-group` wrapper
- Custom dropdowns (`.oxd-select-text`) are not native `<select>` — do not use `selectOption()`
- Date field placeholder: **`yyyy-dd-mm`** — not `yyyy-mm-dd`
- Autocomplete shows `"Searching..."` text before results arrive — wait for `.oxd-autocomplete-option` before clicking

---

## Login Page [Observed]

| Field / Scenario | Rule | Message / Behaviour |
|---|---|---|
| Username empty | Required | `"Required"` below field |
| Password empty | Required | `"Required"` below field |
| Wrong credentials (any combination) | — | `"Invalid credentials"` in `.oxd-alert-content` |
| Error specificity | Error never reveals which field is wrong | Same `"Invalid credentials"` for wrong username, wrong password, or both |
| Username case | Case-insensitive | `admin` and `Admin` both succeed |
| `.oxd-alert-content` presence | Not in DOM on initial load | Injected after failed submit — use `waitFor({ state: 'visible' })` |

---

## Admin > User Management [Observed]

| Field | Constraint | Error Message |
|-------|-----------|--------------|
| Username | Required, 5–40 characters, must be unique | `"Required"` / `"Already exists"` |
| Password | Required, min 8 chars, must contain uppercase + lowercase + digit + special character | `"Required"` / strength error |
| Confirm Password | Must match Password | Mismatch validation |
| Employee Name | Required autocomplete | `"Required"` |
| User Role | Required dropdown (Admin / ESS) | `"Required"` |
| Status | Required dropdown (Enabled / Disabled) | `"Required"` |

---

## PIM > Add Employee [Observed]

| Field | Constraint | Error Message |
|-------|-----------|--------------|
| First Name | Required | `"Required"` |
| Last Name | Required | `"Required"` |
| Employee ID | Auto-generated, editable, must be unique | `"Employee Id already exists"` |

**[Observed]** Employee ID is pre-filled when the page loads. On the shared demo, concurrent users may claim the same ID. Always overwrite the auto-filled value with a unique timestamp-based ID.

---

## Leave > Apply [Observed]

| Field | Constraint |
|-------|-----------|
| Leave Type | Required dropdown |
| From Date | Required; must be in future or current period |
| To Date | Required; must be ≥ From Date |
| Available balance | Displayed in form; zero balance may block submission |

---

## Recruitment > Add Candidate [Observed]

| Field | Constraint |
|-------|-----------|
| First Name, Last Name | Required text |
| Email | Required, valid email format |
| Vacancy | Required dropdown |
| Date of Application | Defaults to today, editable |

---

## Toast Messages (exact text) [Observed]

| Action | Toast Text |
|--------|-----------|
| Create any record | `"Successfully Saved"` |
| Update any record | `"Successfully Updated"` |
| Delete any record | `"Successfully Deleted"` |

Toast selector: `.oxd-toast` — auto-dismisses after ~3–4 seconds. Assert text in `.oxd-toast-content .oxd-text` immediately after the triggering action.

---

## Confirm Dialog [Observed]

Selector: `.oxd-dialog-container-default`
Confirm button label: **"Yes, Delete"**
Cancel button label: **"No, Cancel"**

Also used for Maintenance module re-authentication prompt (contains a password input inside the same dialog class — distinguish by checking for the password input).

---

## Dropdown Placeholder [Observed]

First option in most dropdowns is `"-- Select --"` with an empty string value. Never select this intentionally in test data.

---

## Access and Permission Rules

| Rule | Evidence |
|------|---------|
| Maintenance requires re-authentication even when already logged in | [Observed] |
| Unauthenticated direct URL access redirects to `/auth/login` | [Observed] |
| ESS users cannot access Admin, PIM (all employees), Recruitment, or Maintenance | [Inferred] from role design |
| Candidate records past "Application Initiated" cannot be UI-deleted | [Observed] |
