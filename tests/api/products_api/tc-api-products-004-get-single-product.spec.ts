import { test, expect } from '@playwright/test';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { ApiHelper } from '../../../utils/apiHelper';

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
});
