# OrangeHRM Web Test Scenarios

# TC_ADMIN_INT_010 — Add User and Delete User Synchronize with Admin User Records

- **Test ID:** `TC_ADMIN_INT_010`
- **Test Type:** Integration
- **Pre-conditions:** The tester can create and delete a temporary record and a valid PIM employee exists.
- **Description:** Verify end-to-end synchronization when a QA system user is created and deleted through the Admin module.

## Test Steps
1. Create a temporary `QA_` system user associated with a PIM employee.
2. Save the user and confirm the success message.
3. Search for the username.
4. Confirm the record appears with role, employee name, and status.
5. Delete the QA record and confirm the deletion dialog.

## Expected Result
The temporary user is added to the System Users records after Save and is removed after Delete confirmation. Searching for the deleted username no longer returns the record.