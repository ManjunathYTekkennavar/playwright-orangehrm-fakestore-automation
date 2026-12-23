# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

---

# TC_ADMIN_UI_001 — Search a System User by Username

- **Test ID:** `TC_ADMIN_UI_001`
- **Test Type:** Functional
- **Pre-conditions:** The tester is logged in as an administrator and is on the Admin / User Management / System Users page.
- **Description:** Verify that entering a username and clicking Search filters the System Users table.

## Test Steps
1. Open `https://opensource-demo.orangehrmlive.com/web/index.php/admin/viewSystemUsers`.
2. Enter `Admin` in the Username field.
3. Click Search.
4. Review the Records Found count and table rows.

## Expected Result
The page displays `(1) Record Found`; the table contains one row with Username `Admin`, User Role `Admin`, Employee Name `Marlen Frami`, and Status `Enabled`.

---