# OrangeHRM Web Test Scenarios

# TC_ADMIN_UI_003 — Add User Required-Field and Password Validation

- **Test ID:** `TC_ADMIN_UI_003`
- **Test Type:** Negative
- **Pre-conditions:** The tester is logged in as an administrator and is on the System Users page.
- **Description:** Verify validation when required Add User fields are empty and password confirmation does not match.

## Test Steps
1. Click Add.
2. Leave User Role, Employee Name, Status, Username, Password, and Confirm Password empty.
3. Enter a value in Password.
4. Enter a different value in Confirm Password.
5. Click Save.

## Expected Result
The Add User page remains open. Required validation is shown for User Role, Employee Name, Status, Username, and Password; Confirm Password shows `Passwords do not match`.

---