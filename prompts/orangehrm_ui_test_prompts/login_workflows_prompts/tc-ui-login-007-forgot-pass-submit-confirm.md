# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_007 — Forgot password — submit with username shows confirmation

- **Test ID:** `TC_LOGIN_007`
- **Test Type:** Functional
- **Pre-conditions:** None
- **Description:** Verify submitting the forgot-password form with a valid username displays a confirmation message

## Test Steps
1. Open the OrangeHRM login page.
2. Click the 'Forgot your password?' link.
3. Enter a valid username on the Reset Password page.
4. Click the 'Reset Password' button and wait for loading to complete.
5. Verify a password reset confirmation message is displayed.

## Expected Result
A confirmation message is visible (text contains successfully or a success state element is present); no crash 404 or server error page appears