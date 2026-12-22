# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_009 — Unauthenticated direct URL access redirects to login

- **Test ID:** `TC_LOGIN_009`
- **Test Type:** Session
- **Pre-conditions:** None — do NOT use storageState; ensure no prior session exists

- **Description:** Verify that navigating directly to the dashboard URL without a session redirects to the login page

## Test Steps
1. Open a fresh browser session with no logged-in user.
2. Navigate directly to the Dashboard URL (/web/index.php/dashboard/index).
3. Wait for the page to finish loading.
4. Verify the user is redirected to the login page and the Dashboard is not accessible.

## Expected Result
URL redirects to contain /auth/login; login form is displayed; Dashboard heading is not visible