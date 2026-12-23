# OrangeHRM Web Test Scenarios

# TC_ADMIN_INT_008 — PIM Employee Name Is Consistent in the Admin User Record

- **Test ID:** `TC_ADMIN_INT_008`
- **Test Type:** Integration
- **Pre-conditions:** A valid PIM employee record exists and the tester is on the Add User page.
- **Description:** Verify that a PIM employee selected in Add User appears with the same name in the resulting Admin System Users record.

## Test Steps
1. Select a valid PIM employee in Employee Name.
2. Complete the remaining required fields with a unique `QA_` username and valid passwords.
3. Select an ESS role and Enabled status.
4. Click Save.
5. Search for the unique username.

## Expected Result
The saved System Users row shows the same employee name as the PIM employee selected in the Add User form.

---