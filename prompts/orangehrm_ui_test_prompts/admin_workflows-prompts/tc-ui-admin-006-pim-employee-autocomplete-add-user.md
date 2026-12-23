# OrangeHRM Web Test Scenarios

# TC_ADMIN_INT_006 — PIM Employee Autocomplete in Add User

- **Test ID:** `TC_ADMIN_INT_006`
- **Test Type:** Integration
- **Pre-conditions:** The tester is logged in as an administrator and a PIM employee named Marlen Bailey Frami exists.
- **Description:** Verify that the Admin Add User Employee Name field retrieves employee data maintained by PIM.

## Test Steps
1. Open Admin / User Management / System Users.
2. Click Add.
3. Enter `Marlen` in Employee Name.
4. Review the autocomplete suggestions.

## Expected Result
The Employee Name field displays `Marlen Bailey Frami` as an autocomplete option sourced from PIM employee data.

---