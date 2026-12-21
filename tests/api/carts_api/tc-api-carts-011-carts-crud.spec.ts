import path from 'path';
import { test, expect } from '@playwright/test';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { DataProvider } from '../../../utils/DataReader';
import { ApiHelper } from '../../../utils/apiHelper';

type CartProduct = {
  productId: number;
  quantity: number;
};

type CartPayload = {
  userId: number;
  date: string;
  products: CartProduct[];
};

type CartResponse = CartPayload & {
  id?: unknown;
};

const payloadData = DataProvider.readJson(
  path.join(__dirname, '../../../testdata/fakestore_cart_crud.json')
) as { create: CartPayload; update: CartPayload };

// Note: FakeStore is a mock API. Create, update, and delete operations are not persisted;
// the service echoes the submitted payload back. These tests verify the request/response
// contract (status codes and returned fields) rather than real server-side persistence.
test.describe('FakeStore Carts CRUD API', () => {
  test('TC_API_CARTS_011A - create cart @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Carts');
    await story('Create cart');

    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.post(Routes.CREATE_CART, payloadData.create);

    expect(response.status(), 'Create cart should return status 201').toBe(201);

    const cart = await response.json() as CartResponse;
    expect(cart.id, 'Created cart ID should be present').toBeTruthy();
    expect(Number.isInteger(cart.id), 'Created cart ID should be an integer').toBe(true);
    expect(cart.userId, 'Created cart userId should match the submitted userId').toBe(payloadData.create.userId);
    expect(cart.products, 'Created cart products should match the submitted products').toEqual(payloadData.create.products);
  });

  test('TC_API_CARTS_011B - update cart @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Carts');
    await story('Update cart');

    const requestedId = 1;
    const endpoint = Routes.UPDATE_CART.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.put(endpoint, payloadData.update);

    expect(response.status(), 'Update cart should return status 200').toBe(200);

    const cart = await response.json() as CartResponse;
    expect(cart.userId, 'Updated cart userId should match the submitted userId').toBe(payloadData.update.userId);
    expect(cart.products, 'Updated cart products should match the submitted products').toEqual(payloadData.update.products);
    expect(cart.products[0].quantity, 'Updated product quantity should reflect the quantity change').toBe(5);
  });

  test('TC_API_CARTS_011C - delete cart @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Carts');
    await story('Delete cart');

    const requestedId = 1;
    const endpoint = Routes.DELETE_CART.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.delete(endpoint);

    expect(response.status(), 'Delete cart should return status 200').toBe(200);

    const body = await response.json() as unknown;
    expect(body, 'Delete response should contain a valid response object').toBeTruthy();
  });
});
