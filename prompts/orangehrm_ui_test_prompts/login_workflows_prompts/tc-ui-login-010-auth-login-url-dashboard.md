# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_010 — Authenticated user navigating to login URL redirects to dashboard

- **Test ID:** `TC_LOGIN_010`
- **Test Type:** Session
- **Pre-conditions:** User is logged in — navigate to WEB_APP_URL, fill valid credentials, click Login, wait for Dashboard heading

- **Description:** Verify that a logged-in user who visits the login page URL is automatically redirected to the dashboard

## Test Steps
1. While already logged in on the Dashboard, navigate directly to the login page URL.
2. Wait for the page to finish loading.
3. Verify the user is automatically redirected back to the Dashboard and the login form is not shown.

## Expected Result
URL resolves to /dashboard/index; Dashboard heading is visible; login form is not shown — authenticated users cannot see the login page