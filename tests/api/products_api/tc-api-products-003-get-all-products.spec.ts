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
  category: unknown;
  image: unknown;
};

test.describe('FakeStore Products API', () => {
  test('TC_API_PRODUCTS_003 - get all products @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Products');
    await story('Get all products');
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.get(Routes.GET_ALL_PRODUCTS);
    expect(response.status(), 'Get all products should return status 200').toBe(200);
    const products = await response.json() as unknown;
    expect(Array.isArray(products), 'Response body should be an array').toBe(true);
    expect((products as unknown[]).length, 'Product array should not be empty').toBeGreaterThan(0);
    for (const product of products as Product[]) {
      const schema = validateSchema(PRODUCT_SCHEMA, product);
      expect(schema.valid, `Product should match the product schema:\n${schema.errors}`).toBe(true);
      expect(Number.isInteger(product.id), 'Product id should be an integer').toBe(true);
      expect(typeof product.title, 'Product title should be a string').toBe('string');
      expect(typeof product.price, 'Product price should be a number').toBe('number');
      expect(typeof product.category, 'Product category should be a string').toBe('string');
      expect(typeof product.image, 'Product image should be a non-empty string').toBe('string');
      expect(product.image as string, 'Product image should not be empty').not.toBe('');
    }
  });
});
