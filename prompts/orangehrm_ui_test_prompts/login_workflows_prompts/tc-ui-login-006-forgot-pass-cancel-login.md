# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_006 — Forgot password — Cancel returns to login

- **Test ID:** `TC_LOGIN_006`
- **Test Type:** Functional
- **Pre-conditions:** None
- **Description:** Verify clicking Forgot your password? navigates to the reset page and clicking Cancel returns to the login form

## Test Steps
1. Open the OrangeHRM login page.
2. Click the 'Forgot your password?' link.
3. Verify the Reset Password page opens with the Username field and 'Reset Password' button visible.
4. Click the 'Cancel' button.
5. Verify the user returns to the login page with both Username and Password fields visible.

## Expected Result
After step 3: URL contains /auth/requestPasswordResetCode; reset form is shown. After step 7: URL contains /auth/login; login form with both fields is visible