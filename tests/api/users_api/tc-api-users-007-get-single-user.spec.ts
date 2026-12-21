import path from 'path';

import { test, expect } from '@playwright/test';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { ApiHelper } from '../../../utils/apiHelper';
import { validateSchema } from '../../../utils/schemaValidator';

const USER_SCHEMA = path.join(__dirname, '../../../api/schemas/user_api_schema.json');

type User = {
  id: unknown;
  email: unknown;
  username: unknown;
  name: unknown;
  address: unknown;
  phone: unknown;
};

test.describe('FakeStore Users API', () => {
  test('TC_API_USERS_007 - get user by ID @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Users');
    await story('Get user by ID');
    const requestedId = 1;
    const endpoint = Routes.GET_USER_BY_ID.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.get(endpoint);
    expect(response.status(), 'Get user by ID should return status 200').toBe(200);
    const user = await response.json() as User;
    const schema = validateSchema(USER_SCHEMA, user);
    expect(schema.valid, `User should match the user schema:\n${schema.errors}`).toBe(true);
    expect(user.id, 'Returned user ID should match the requested ID').toBe(requestedId);
    expect(typeof user.email, 'User email should be a string').toBe('string');
    expect(user.email as string, 'User email should not be empty').not.toBe('');
    expect(typeof user.username, 'User username should be a string').toBe('string');
    expect(user.username as string, 'User username should not be empty').not.toBe('');
    expect(typeof user.name, 'User name should be an object').toBe('object');
    expect(user.name, 'User name should not be null').not.toBeNull();
    expect(typeof user.address, 'User address should be an object').toBe('object');
    expect(user.address, 'User address should not be null').not.toBeNull();
    expect(typeof user.phone, 'User phone should be a string').toBe('string');
    expect(user.phone as string, 'User phone should not be empty').not.toBe('');
  });

  // Negative case: FakeStore does not return 404 for an unknown user ID.
  // It responds with status 200 and a null body instead of a record.
  test('TC_API_USERS_007N - get user by non-existent ID returns no record @api @e2e', async ({ request }) => {
    await severity('normal');
    await feature('Users');
    await story('Get user by ID - negative');
    const endpoint = Routes.GET_USER_BY_ID.replace('{id}', '999999');
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.get(endpoint);
    expect(response.status(), 'Unknown user ID should still return status 200').toBe(200);
    const body = (await response.text()).trim();
    expect(body === '' || body === 'null', 'Unknown user ID should return an empty or null body').toBe(true);
  });
});
