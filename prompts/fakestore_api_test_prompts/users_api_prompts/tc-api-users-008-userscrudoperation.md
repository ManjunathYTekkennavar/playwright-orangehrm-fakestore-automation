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
# Users API
---

## 8.A User CRUD – Create

Create a Playwright API test to create a user.

1. Use `CREATE_USER` from `Routes`.
2. Send a POST request with valid user information.
3. Verify status `201`.
4. Verify a generated user ID is returned.
5. Validate the returned user information.

### Expected Result

The user is created successfully and a user ID is returned.

---

## 8.B User CRUD – Update

Create a Playwright API test to update a user.

1. Use `UPDATE_USER` from `Routes`.
2. Select a valid user ID.
3. Send a PUT request with updated user information.
4. Verify status `200`.
5. Verify the response contains the updated values.

### Expected Result

The update request succeeds and the response contains the requested changes.

---

## 8.C User CRUD – Delete

Create a Playwright API test to delete a user.

1. Use `DELETE_USER` from `Routes`.
2. Select a valid user ID.
3. Send a DELETE request.
4. Verify status `200`.
5. Validate the response body where applicable.

### Expected Result

The delete request is processed successfully.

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