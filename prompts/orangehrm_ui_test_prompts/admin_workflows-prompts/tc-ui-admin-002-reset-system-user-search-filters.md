
# OrangeHRM Web Test Scenarios

# TC_ADMIN_UI_002 — Reset System User Search Filters

- **Test ID:** `TC_ADMIN_UI_002`
- **Test Type:** Functional
- **Pre-conditions:** The tester is on the System Users page and has entered a value in at least one search filter.
- **Description:** Verify that Reset clears the search fields and restores the unfiltered user list.

## Test Steps
1. Enter `Admin` in the Username field.
2. Click Search and confirm the table is filtered.
3. Click Reset.

## Expected Result
The Username field is cleared, filter dropdowns return to `-- Select --`, and the complete System Users list is restored.

---