# OrangeHRM Web Test Scenarios

**Application URL:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`

Implement these scenarios following the framework conventions defined in `kiro\steering\orangehrm` and `playwright-mcp-context.md`.

---

# TC_LOGIN_004 — Valid username with wrong password

- **Test ID:** `TC_LOGIN_004`
- **Test Type:** Negative
- **Pre-conditions:** None
- **Description:** Verify that an incorrect username and password shows the Invalid credentials banner and does not redirect

## Test Steps
1. Open the OrangeHRM login page.
2. Enter a valid username.
3. Enter an incorrect password (e.g., wrongpassword123).
4. Click the Login button.
5. Verify an 'Invalid credentials' error banner appears and the user stays on the login page.

## Expected Result
.oxd-alert-content is visible with text Invalid credentials; URL remains at /auth/login; confirms error message does not reveal which field is wrong