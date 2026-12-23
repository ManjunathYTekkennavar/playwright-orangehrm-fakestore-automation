# OrangeHRM Web Test Scenarios

# TC_ADMIN_UI_005 — Create and Delete a QA System User

- **Test ID:** `TC_ADMIN_UI_005`
- **Test Type:** Positive
- **Pre-conditions:** The tester is on the System Users page and has selected a valid employee record with `QA_` test naming available.
- **Description:** Verify that an administrator can create a temporary QA system user and remove it permanently.

## Test Steps
1. Click Add.
2. Select `ESS` as User Role.
3. Enter and select `Marlen Bailey Frami` in Employee Name.
4. Select `Enabled` as Status.
5. Enter a unique username beginning with `QA_`.
6. Enter a strong password and the same value in Confirm Password.
7. Click Save.
8. Search for the unique username and confirm the new row.
9. Click Delete for the QA record.
10. Confirm with `Yes, Delete`.

## Expected Result
Save displays `Successfully Saved` and the new record is searchable with the selected employee name, ESS role, and Enabled status. Delete displays `Are you Sure?`; confirming it displays `Successfully Deleted` and removes the record from the filtered results.

---