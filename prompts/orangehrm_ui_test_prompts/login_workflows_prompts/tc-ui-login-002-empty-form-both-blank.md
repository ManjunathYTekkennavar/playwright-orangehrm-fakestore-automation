# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_001 — Empty form submission — both fields blank

- **Test ID:** `TC_LOGIN_002`
- **Test Type:** Negative
- **Pre-conditions:** None
- **Description:** Verify submitting the form with both fields empty shows Required under each field and stays on the login page

## Test Steps
1. Open the OrangeHRM login page.
2. Leave both the Username and Password fields blank.
3. Click the Login button.
4. Verify a 'Required' error message appears under both fields and the user stays on the login page.

## Expected Result
Two Required error messages visible — one under Username one under Password; URL remains at /auth/login