import { test, expect } from '@playwright/test';
import { Routes } from '../../../api/endpoints/routes';
import { ApiHelper } from '../../../utils/apiHelper';
import { severity, feature, story } from 'allure-js-commons';

test.describe('FakeStore API Authentication', () => {
  test('TC_API_LOGIN_001 - successful login with valid credentials @api @e2e', async ({ request }, testInfo) => {
    await severity('critical');
    await feature('Authentication');
    await story('Successful API login');

    const username = process.env.FAKESTORE_USERNAME;
    const password = process.env.FAKESTORE_PASSWORD;
    if (!username || !password) {
      testInfo.skip(
        true,
        'Set FAKESTORE_USERNAME and FAKESTORE_PASSWORD to execute this valid-login test'
      );
    }

    const credentials = { username: username!, password: password! };
    const api = new ApiHelper(request, Routes.BASE_URL);

    const response = await api.post(Routes.AUTH_LOGIN, credentials);

    expect(response.status(), 'Login should return status 201').toBe(201);

    const body = await response.json() as { token?: unknown };
    expect(body, 'Login response should be a JSON object').toBeTruthy();
    expect(typeof body.token, 'Authentication token should be a string').toBe('string');
    expect(body.token as string, 'Authentication token should not be empty').not.toBe('');
  });
});
