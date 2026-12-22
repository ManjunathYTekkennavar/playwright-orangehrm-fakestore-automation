# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_005 — Enter key submits the login form

- **Test ID:** `TC_LOGIN_005`
- **Test Type:** Functional
- **Pre-conditions:** None
- **Description:** Verify that pressing Enter while focused on the Password field submits the form and logs the user in

## Test Steps
1. Open the OrangeHRM login page.
2. Enter a valid username in the Username field.
3. Enter a valid password in the Password field.
4. Press the Enter key while focused on the Password field (do not click Login).
5. Verify the form submits and the Dashboard page loads.

## Expected Result
URL contains /dashboard/index; Dashboard heading is visible; form was submitted by Enter key — button[type="submit"] was never clicked