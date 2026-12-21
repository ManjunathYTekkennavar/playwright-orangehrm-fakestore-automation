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
  test('TC_API_USERS_006 - get all users @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Users');
    await story('Get all users');
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.get(Routes.GET_ALL_USERS);
    expect(response.status(), 'Get all users should return status 200').toBe(200);
    const users = await response.json() as unknown;
    expect(Array.isArray(users), 'Response body should be an array').toBe(true);
    expect((users as unknown[]).length, 'User array should not be empty').toBeGreaterThan(0);
    for (const user of users as User[]) {
      const schema = validateSchema(USER_SCHEMA, user);
      expect(schema.valid, `User should match the user schema:\n${schema.errors}`).toBe(true);
      expect(Number.isInteger(user.id), 'User id should be an integer').toBe(true);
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
    }
  });
});
