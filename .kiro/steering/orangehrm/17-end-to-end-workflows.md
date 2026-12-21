---
inclusion: manual
---

# OrangeHRM – End-to-End Business Workflows

Evidence labels: [Observed] = directly confirmed · [Inferred] = reasoned but not fully walked through

---

## Workflow 1 — Employee Onboarding

**Start:** Admin > PIM > Add Employee | **Goal:** Create a new employee with a login account

| # | Actor | Action | Expected Behaviour |
|---|-------|--------|--------------------|
| 1 | Admin | PIM > Add Employee: fill First Name, Last Name, Employee ID | Form accepts input |
| 2 | Admin | Toggle "Create Login Details" ON | Username, Status, Password fields appear |
| 3 | Admin | Fill Username (5–40 chars, unique), set Status Enabled, fill Password | Fields validated |
| 4 | Admin | Click Save | Redirect to employee profile; toast `"Successfully Saved"` |
| 5 | Admin | Profile > Job tab: set Job Title, Sub Unit, Location, Employment Status | Job record saved |
| 6 | Admin | Profile > Salary tab: set Pay Grade, currency, min/max amounts | Salary record saved |

**Prerequisites:** Admin must configure Job Titles, Locations, Sub Units in Admin module first.
**Resulting state:** Employee in Employee List; login account in Admin > User Management.

---

## Workflow 2 — Leave Management Cycle

**Start:** Admin configures leave → employee applies → admin approves

| # | Actor | Action |
|---|-------|--------|
| 1 | Admin | Leave > Configuration > Leave Types: Add leave type |
| 2 | Admin | Leave > Configuration > Leave Period: Set leave year start month |
| 3 | Admin | Leave > Entitlements > Add Entitlement: Assign days to employee for type |
| 4 | Employee | Leave > Apply: Select type, from/to dates, duration, comment; Submit |
| 5 | Admin | Leave > Leave List: Approve or Reject request |
| 6 | Employee | Leave > My Leave: Status updated to Approved / Rejected |

**Failure path:** If entitlement = 0 for the selected leave type, available balance shows 0 and submission may be blocked.

---

## Workflow 3 — Recruitment Pipeline

**Start:** Recruitment > Vacancies | **Goal:** Move a candidate from application to hired

| Stage | Action |
|-------|--------|
| Active vacancy | Add Vacancy: name, Job Title, Hiring Manager, positions |
| Application Initiated | Add Candidate: name, email, resume, link to vacancy |
| Shortlisted | Click Shortlist on candidate profile |
| Interview Scheduled 1 | Schedule Interview: title, interviewers, date/time/duration |
| Interview Passed | Mark Pass on interview result |
| Offer Extended | Click Extend Offer |
| Hired | Mark Offer Accepted |

**Safety note [Observed]:** Candidates past "Application Initiated" cannot be UI-deleted. Use Maintenance > Purge Records to remove if needed.

---

## Workflow 4 — Performance Review Cycle

| # | Action |
|---|--------|
| 1 | Performance > Configure > KPIs: Add KPI linked to a Job Title (name, min/max rating) |
| 2 | Performance > Configure > Trackers: Create tracker for employee, assign reviewers |
| 3 | Performance > Manage Reviews > Add: Assign employee, supervisor, due date, review period |
| 4 | Supervisor rates employee on each KPI |
| 5 | Review status moves Activated → In Progress → Completed |

---

## Workflow 5 — Timesheet Submission and Approval

| # | Actor | Action |
|---|-------|--------|
| 1 | Admin | Time > Project Info > Customers: Add customer |
| 2 | Admin | Time > Project Info > Projects: Add project + activities, assign customer |
| 3 | Employee | Time > Timesheets > My Timesheets: Log hours per day per project/activity |
| 4 | Employee | Submit timesheet (status: Submitted) |
| 5 | Supervisor | Time > Employee Timesheets: Approve or Reject |

**Timesheet states [Observed]:** Not Submitted → Submitted → Approved / Rejected

---

## Workflow 6 — Expense Claim

| # | Actor | Action |
|---|-------|--------|
| 1 | Admin | Claim > Configuration > Claim Types: Add claim type |
| 2 | Admin | Claim > Configuration > Expense Types: Add expense categories |
| 3 | Employee | Claim > Submit Claim: Select claim type, currency, add expense line items |
| 4 | Employee | Submit claim (status: Submitted) |
| 5 | Admin | Claim > Employee Claims: Approve, Reject, or Return |

---

## Workflow 7 — Session and Authentication

| Scenario | Steps | Expected Result |
|----------|-------|----------------|
| Successful login | Fill Username + Password → click Login | Redirect to `/dashboard/index` |
| Logout | User dropdown → Logout | Redirect to `/auth/login`; session cleared |
| Back after logout | Press browser Back | Login page shown OR 401 errors; no authenticated content accessible |
| Direct URL without session | Navigate to `/dashboard/index` without login | Redirect to `/auth/login` |
| Already authenticated → navigate to login URL | Go to `/auth/login` | Redirect to `/dashboard/index` [Inferred] |
| Maintenance access | Click Maintenance in side menu | Re-auth dialog `.oxd-dialog-container-default` appears |
