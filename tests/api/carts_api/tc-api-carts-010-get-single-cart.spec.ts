import { test, expect } from '@playwright/test';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { ApiHelper } from '../../../utils/apiHelper';

type CartProduct = {
  productId: unknown;
  quantity: unknown;
};

type Cart = {
  id: unknown;
  userId: unknown;
  date: unknown;
  products: CartProduct[];
};

test.describe('FakeStore Carts API', () => {
  test('TC_API_CARTS_010 - get cart by ID @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Carts');
    await story('Get cart by ID');

    const requestedId = 1;
    const endpoint = Routes.GET_CART_BY_ID.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.get(endpoint);

    expect(response.status(), 'Get cart by ID should return status 200').toBe(200);

    const cart = await response.json() as Cart;
    expect(cart.id, 'Returned cart ID should match the requested ID').toBe(requestedId);
    expect(Number.isInteger(cart.userId), 'Cart userId should be an integer').toBe(true);
    expect(typeof cart.date, 'Cart date should be a string').toBe('string');
    expect(cart.date as string, 'Cart date should not be empty').not.toBe('');
    expect(Array.isArray(cart.products), 'Cart products should be an array').toBe(true);
    expect(cart.products.length, 'Cart products array should not be empty').toBeGreaterThan(0);

    for (const product of cart.products) {
      expect(Number.isInteger(product.productId), 'Cart productId should be an integer').toBe(true);
      expect(Number.isInteger(product.quantity), 'Cart product quantity should be an integer').toBe(true);
      expect(product.quantity as number, 'Cart product quantity should be greater than zero').toBeGreaterThan(0);
    }
  });
});
