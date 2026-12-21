# FakeStore REST API

**Base URL:** `https://fakestoreapi.com`

## Pre-requisite Requirements

For every prompt:

- Create a **Playwright API test using TypeScript**.
- Use the existing Playwright project/framework structure.
- Use Playwright's `request` fixture / APIRequestContext according to the existing project framework.
- Use the existing `Routes` constants when the project already defines them.
- Do not invent route names that are not present in the project.
- Keep request construction, response parsing, and assertions clear for beginners.
- Validate status codes, response structure, and important business fields.
- Add meaningful test and assertion messages.
- Avoid weak assertions such as checking only that a response exists.
- Use API response data as input to later operations in workflow tests.
- Keep independent tests independent; do not rely on another test's execution order unless the prompt explicitly requires a workflow.
- For CRUD tests, use deterministic test data and capture returned IDs.
- Where the API's behavior is not guaranteed by the supplied test material, validate the response contract rather than adding unsupported assumptions.

---

# User Authentication Flows

## 1. Successful Login

Create a Playwright API test using TypeScript to verify successful authentication.

1. Use `AUTH_LOGIN` from `Routes`.
2. Send a POST request with valid username and password.
3. Verify status code `201`.
4. Parse the JSON response.
5. Verify that `token` exists.
6. Verify that `token` is a non-empty string.

### Expected Result

Status `201` is returned and a non-empty authentication token is provided.

---

# Final Implementation Quality Criteria

The generated API tests must:

- Use TypeScript and Playwright API testing.
- Follow the existing project's `Routes` structure.
- Validate both status codes and response content.
- Use strong assertions for important fields.
- Produce useful failure messages.
- Avoid duplicated setup where the existing framework already provides fixtures.
- Keep independent tests isolated.
- Use response chaining only where the prompt explicitly defines a workflow.
- Keep the implementation simple enough for beginners to understand.