# OrangeHRM Web Test Scenarios

# TC_ADMIN_INT_007 — PIM Employee Selection Prevents Invalid Employee Association

- **Test ID:** `TC_ADMIN_INT_007`
- **Test Type:** Integration
- **Pre-conditions:** The tester is on the Admin Add User page.
- **Description:** Verify that Add User requires selection of a valid PIM employee rather than arbitrary text.

## Test Steps
1. Enter `Marlen` in Employee Name.
2. Do not select an employee suggestion.
3. Click outside the field or click Save.

## Expected Result
The Employee Name field validation shows `Invalid` or `Required` according to whether no suggestion was selected, and the user is not saved.

---