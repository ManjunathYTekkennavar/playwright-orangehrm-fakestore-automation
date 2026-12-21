# Utility Files – Prompts

**Target folder:** `utils/`

## Common Requirements

For every prompt below:

- Create the file in the existing `utils/` folder using TypeScript.
- Use only the existing dependencies already present in `package.json` (`@faker-js/faker`, `dotenv`).
- Do not add any other methods, classes, interfaces, types, constants, dependencies, validation, logging, or functionality beyond what the prompt specifies.
- Do not change the class names, method names, parameter names, return structures, values, or behavior specified below.
- Use clean, beginner-friendly TypeScript suitable for a Playwright automation framework.
- Do not create any additional files.
- Return only the complete code for the requested file.

---

# 1. Create `helper.ts`

## Prompt

Create or update a file named `helper.ts` in the existing folder `utils`.

Create and export a class named `Helper` with exactly this static method:

### 1.1 `getLoginDetails()`

Return exactly this object structure:

- `username` read from `process.env.ADMIN_USERNAME`
- `password` read from `process.env.ADMIN_PASSWORD`

## Expected Result

A `utils/helper.ts` file exporting the `Helper` class with the specified static method for login test data.

---


###  API Payload Generators

Reference link: https://documenter.getpostman.com/view/4790112/2sBY4WnGCZ

Implement exactly these static methods:

- `generateInvalidLoginPayload()`
- `generateProductPayload()`
- `generateUpdatedProductPayload()`
- `generateUserPayload()`
- `generateUserUpdatePayload()`
- `generateCartPayload(userId: number)`
- `generateUpdatedCartPayload(userId: number)`

Required return structures:

- `generateInvalidLoginPayload()` must return:
  - `username` generated using `getUsername()`
  - `password` generated using `getPassword()`

- `generateProductPayload()` must return:
  - `title`
  - `price` as a number
  - `description`
  - `image`
  - `category` in lowercase

- `generateUpdatedProductPayload()` must return the same product payload structure, but the title must start with `Updated `.

- `generateUserPayload()` must return this structure:
  - `email`
  - `username`
  - `password`
  - `name`
    - `firstname`
    - `lastname`
  - `address`
    - `city`
    - `street`
    - `number`
    - `zipcode`
    - `geolocation`
      - `lat`
      - `long`
  - `phone`

- `generateUserUpdatePayload()` must return the same user structure, with the username prefixed with `updated-`.

- `generateCartPayload(userId: number)` and `generateUpdatedCartPayload(userId: number)` must return:
  - `userId`
  - `date` in `YYYY-MM-DD` format
  - `products`
    - `productId`
    - `quantity`

Use the existing methods within `RandomDataUtil` wherever applicable instead of duplicating Faker logic.

## Expected Result

A `utils/dataGenerator.ts` file exporting the `RandomDataUtil` class that generates random person, date, commerce, and API payload data for use in tests.

---


## Final Implementation Quality Criteria
The generated utility files must:

- Exist in the `utils/` folder with the exact file names specified.
- Export the exact class and function names specified (`Helper`, `RandomDataUtil`).
- Match the specified method signatures and return structures exactly.
- Reuse existing dependencies only; do not install or invent new ones.
- Use internal `RandomDataUtil` methods instead of duplicating Faker logic where applicable.
- Be simple enough for beginners to understand.
- Be free of extra functionality, logging, or error handling not requested.