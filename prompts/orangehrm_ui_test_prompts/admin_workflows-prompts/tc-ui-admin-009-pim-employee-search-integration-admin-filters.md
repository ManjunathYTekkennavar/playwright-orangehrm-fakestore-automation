# OrangeHRM Web Test Scenarios

# TC_ADMIN_INT_009 — PIM Employee Search Integration with Admin Filters

- **Test ID:** `TC_ADMIN_INT_009`
- **Test Type:** Integration
- **Pre-conditions:** The tester is on the System Users page and PIM employee records are available.
- **Description:** Verify that the Admin Employee Name filter uses PIM employee hints and filters System Users consistently.

## Test Steps
1. Enter a PIM employee name in the Employee Name filter.
2. Select a valid suggestion.
3. Click Search.
4. Review the Records Found count and table rows.

## Expected Result
The table contains only users associated with the selected PIM employee; the Employee Name column matches the selected PIM employee.

---