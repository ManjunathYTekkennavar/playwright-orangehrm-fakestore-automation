import path from 'path';
import { test, expect } from '@playwright/test';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { DataProvider } from '../../../utils/DataReader';
import { ApiHelper } from '../../../utils/apiHelper';

type UserPayload = {
  email: string;
  username: string;
  password: string;
  name: {
    firstname: string;
    lastname: string;
  };
  address: {
    city: string;
    street: string;
    number: number;
    zipcode: string;
    geolocation: {
      lat: string;
      long: string;
    };
  };
  phone: string;
};

type CreatedUserResponse = {
  id: unknown;
};

type UpdatedUserResponse = Partial<UserPayload>;

const payloadData = DataProvider.readJson(
  path.join(__dirname, '../../../testdata/fakestore_user_crud.json')
) as { create: UserPayload; update: UserPayload };

// Note: FakeStore is a mock API. Create, update, and delete operations are not persisted;
// the service echoes the submitted payload back. These tests verify the request/response
// contract (status codes and returned fields) rather than real server-side persistence.
test.describe('FakeStore Users CRUD API', () => {
  test('TC_API_USERS_008A - create user @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Users');
    await story('Create user');

    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.post(Routes.CREATE_USER, payloadData.create);

    expect(response.status(), 'Create user should return status 201').toBe(201);

    const user = await response.json() as CreatedUserResponse;
    expect(Number.isInteger(user.id), 'Created user ID should be an integer').toBe(true);
  });

  test('TC_API_USERS_008B - update user @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Users');
    await story('Update user');

    const requestedId = 1;
    const endpoint = Routes.UPDATE_USER.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.put(endpoint, payloadData.update);

    expect(response.status(), 'Update user should return status 200').toBe(200);

    const user = await response.json() as UpdatedUserResponse;
    expect(user.email, 'Updated email should match submitted email').toBe(payloadData.update.email);
    expect(user.username, 'Updated username should match submitted username').toBe(payloadData.update.username);
  });

  test('TC_API_USERS_008C - delete user @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Users');
    await story('Delete user');

    const requestedId = 1;
    const endpoint = Routes.DELETE_USER.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.delete(endpoint);

    expect(response.status(), 'Delete user should return status 200').toBe(200);

    const body = await response.json() as unknown;
    expect(body, 'Delete response should contain a valid response object').toBeTruthy();
  });
});
