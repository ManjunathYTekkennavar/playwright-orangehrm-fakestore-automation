import path from 'path';

import { test, expect } from '@playwright/test';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { ApiHelper } from '../../../utils/apiHelper';
import { validateSchema } from '../../../utils/schemaValidator';

const CART_SCHEMA = path.join(__dirname, '../../../api/schemas/cart_api_schema.json');

type Cart = {
  id: unknown;
  userId: unknown;
  date: unknown;
  products: unknown;
};

test.describe('FakeStore Carts API', () => {
  test('TC_API_CARTS_009 - get all carts @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Carts');
    await story('Get all carts');
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.get(Routes.GET_ALL_CARTS);
    expect(response.status(), 'Get all carts should return status 200').toBe(200);
    const carts = await response.json() as unknown;
    expect(Array.isArray(carts), 'Response body should be an array').toBe(true);
    expect((carts as unknown[]).length, 'Cart array should not be empty').toBeGreaterThan(0);
    for (const cart of carts as Cart[]) {
      const schema = validateSchema(CART_SCHEMA, cart);
      expect(schema.valid, `Cart should match the cart schema:\n${schema.errors}`).toBe(true);
      expect(Number.isInteger(cart.id), 'Cart id should be an integer').toBe(true);
      expect(Number.isInteger(cart.userId), 'Cart userId should be an integer').toBe(true);
      expect(typeof cart.date, 'Cart date should be a string').toBe('string');
      expect(cart.date as string, 'Cart date should not be empty').not.toBe('');
      expect(Array.isArray(cart.products), 'Cart products should be an array').toBe(true);
      expect((cart.products as unknown[]).length, 'Cart products array should not be empty').toBeGreaterThan(0);
    }
  });
});
