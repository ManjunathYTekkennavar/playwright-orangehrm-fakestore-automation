import { test, expect } from '@playwright/test';
import path from 'path';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { DataProvider } from '../../../utils/DataReader';
import { ApiHelper } from '../../../utils/apiHelper';

test.describe('FakeStore API Authentication', () => {
  test('TC_API_LOGIN_002 - invalid login returns authentication error @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Authentication');
    await story('Invalid API login');

    const credentials = DataProvider.readJson(
      path.join(__dirname, '../../../testdata/fakestore_invalid_login.json')
    ) as { username: string; password: string };
    const api = new ApiHelper(request, Routes.BASE_URL);

    const response = await api.post(Routes.AUTH_LOGIN, credentials);

    expect(response.status(), 'Invalid login should return status 401').toBe(401);

    const body = await response.text();
    expect(body.trim(), 'Error message should describe invalid credentials')
      .toBe('username or password is incorrect');
  });
});
