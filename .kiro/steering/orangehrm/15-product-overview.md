---
inclusion: always
---

# OrangeHRM – Product Overview

## Purpose and Business Domain

[Observed] OrangeHRM is a web-based Human Resource Management System (HRMS). It manages the full employee lifecycle — recruitment, onboarding, daily HR operations, leave, time tracking, performance reviews, and expense claims. It is used by HR administrators and employees.

## Target Users and Roles

| Role | Description |
|------|-------------|
| Admin | Full system access — all modules, configuration, user management |
| ESS (Employee Self-Service) | Restricted access — own profile, own leave, own timesheets, own claims, Directory, Buzz |

## Major Modules and Relationships

```
Admin ──configures──▶ PIM (job titles, org units, locations, employment status)
PIM ──employee records──▶ Leave, Time, Performance, Claim, Recruitment, Directory
Leave ──requires──▶ PIM employee + Leave Types configured in Leave module
Time ──requires──▶ PIM employee + Projects/Customers in Time > Project Info
Performance ──requires──▶ PIM employee + KPIs in Performance > Configure
Claim ──requires──▶ PIM employee + Claim/Expense Types in Claim > Configuration
Recruitment ──optionally creates──▶ PIM employee record on hire
```

## Module Summary

| Module | Business Purpose |
|--------|----------------|
| Admin | System config, user accounts, org structure, job definitions |
| PIM | Central employee records — the master HR data store |
| Leave | Leave types, entitlements, applications, approvals, calendar |
| Time | Timesheets, attendance punch-in/out, project management |
| Recruitment | Vacancy posting, candidate tracking, interview scheduling |
| My Info | Employee's own PIM profile (self-service) |
| Performance | KPIs, performance trackers, formal review cycles |
| Directory | Read-only employee contact directory |
| Maintenance | Data purge and access audit log (requires re-authentication) |
| Claim | Expense claim submission and approval |
| Buzz | Internal social feed |
| Dashboard | Widgets summarising attendance, leave, and social activity |

## Key Domain Concepts

- **Employee record** – Central entity in PIM. Has a unique numeric Employee ID.
- **Leave entitlement** – Days assigned to an employee for a specific leave type within a leave period.
- **Timesheet** – Weekly grid of hours logged per Project and Activity. Submitted for approval.
- **Vacancy pipeline** – Stages: Application Initiated → Shortlisted → Interview Scheduled → Offer Extended → Hired.
- **Performance review** – Formal cycle assigned to employee + supervisor, rated against KPIs.
- **Claim** – Expense request with line items. Submitted by employee, approved by admin.

## Instance Notes

[Observed] This is a shared public demo. Data resets periodically. Concurrent users create and delete records.
All credentials are supplied at run time via environment variables — never hardcoded.
See `.kiro/steering/orangehrm/01-environment-and-secrets.md`.
