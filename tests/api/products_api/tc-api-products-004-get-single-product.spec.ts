import path from 'path';

import { test, expect } from '@playwright/test';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { ApiHelper } from '../../../utils/apiHelper';
import { validateSchema } from '../../../utils/schemaValidator';

const PRODUCT_SCHEMA = path.join(__dirname, '../../../api/schemas/product_api_schema.json');

type Product = {
  id: unknown;
  title: unknown;
  price: unknown;
  description: unknown;
  category: unknown;
  image: unknown;
  rating: unknown;
};

test.describe('FakeStore Products API', () => {
  test('TC_API_PRODUCTS_004 - get product by ID @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Products');
    await story('Get product by ID');
    const requestedId = 1;
    const endpoint = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.get(endpoint);
    expect(response.status(), 'Get product by ID should return status 200').toBe(200);
    const product = await response.json() as Product;
    const schema = validateSchema(PRODUCT_SCHEMA, product);
    expect(schema.valid, `Product should match the product schema:\n${schema.errors}`).toBe(true);
    expect(product.id, 'Returned product ID should match the requested ID').toBe(requestedId);
    expect(typeof product.title, 'Product title should be a string').toBe('string');
    expect(product.title as string, 'Product title should not be empty').not.toBe('');
    expect(typeof product.price, 'Product price should be a number').toBe('number');
    expect(typeof product.description, 'Product description should be a string').toBe('string');
    expect(typeof product.category, 'Product category should be a string').toBe('string');
    expect(typeof product.image, 'Product image should be a non-empty string').toBe('string');
    expect(product.image as string, 'Product image should not be empty').not.toBe('');
    expect(typeof product.rating, 'Product rating should be an object').toBe('object');
  });

  // Negative case: FakeStore does not return 404 for an unknown product ID.
  // It responds with status 200 and an empty (or null) body instead of a record.
  test('TC_API_PRODUCTS_004N - get product by non-existent ID returns no record @api @e2e', async ({ request }) => {
    await severity('normal');
    await feature('Products');
    await story('Get product by ID - negative');
    const endpoint = Routes.GET_PRODUCT_BY_ID.replace('{id}', '999999');
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.get(endpoint);
    expect(response.status(), 'Unknown product ID should still return status 200').toBe(200);
    const body = (await response.text()).trim();
    expect(body === '' || body === 'null', 'Unknown product ID should return an empty or null body').toBe(true);
  });
});
