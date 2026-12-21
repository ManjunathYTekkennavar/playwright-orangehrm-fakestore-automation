# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_001 — Successful Login with Valid Credentials

- **Test ID:** `TC_LOGIN_001`
- **Test Type:** Functional
- **Pre-conditions:** None
- **Description:** Verify login with correct username and password lands on the Dashboard with the authenticated header visible.

## Test Steps
1. Open the OrangeHRM login page.
2. Enter a valid username in the Username field.
3. Enter a valid password in the Password field.
4. Click the Login button.
5. Verify the Dashboard page opens with the 'Dashboard' heading and user profile menu visible.

## Expected Result
URL contains /dashboard/index; h6.oxd-text reads Dashboard; .oxd-userdropdown-tab is visible in the header

