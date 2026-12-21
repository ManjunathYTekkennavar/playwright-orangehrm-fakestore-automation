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

# Products API

## 3. Get All Products

Create a Playwright API test to retrieve all products.

1. Use `GET_ALL_PRODUCTS` from `Routes`.
2. Send a GET request.
3. Verify status `200`.
4. Verify the response body is an array.
5. Verify that the array contains at least one product.
6. Validate important fields such as:
   - `id`
   - `title`
   - `price`
   - `category`
   - `image`

### Expected Result

A non-empty product array is returned with the expected product structure.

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