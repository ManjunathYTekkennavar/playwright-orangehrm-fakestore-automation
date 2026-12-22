# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_008 — Logout clears session and redirects to login

- **Test ID:** `TC_LOGIN_008`
- **Test Type:** Functional
- **Pre-conditions:** User is logged in — navigate to WEB_APP_URL, fill valid credentials, click Login, wait for Dashboard heading

- **Description:** Verify that logging out via the user dropdown ends the session and displays the login form

## Test Steps
1. From the Dashboard, click the user profile dropdown in the top-right header.
2. Click 'Logout' from the dropdown menu.
3. Verify the user is redirected to the login page, the login form is visible, and the profile dropdown is no longer shown.

## Expected Result
URL contains /auth/login; login form with both fields is visible; .oxd-userdropdown-tab is not present in the DOM