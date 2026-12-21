import { test, expect } from '@playwright/test';
import path from 'path';
import { severity, feature, story } from 'allure-js-commons';
import { Routes } from '../../../api/endpoints/routes';
import { DataProvider } from '../../../utils/DataReader';
import { ApiHelper } from '../../../utils/apiHelper';

type ProductPayload = {
  title: string;
  price: number;
  description: string;
  image: string;
  category: string;
};

type ProductResponse = ProductPayload & {
  id: unknown;
};

const payloadData = DataProvider.readJson(
  path.join(__dirname, '../../../testdata/fakestore_product_crud.json')
) as { create: ProductPayload; update: ProductPayload };

// Note: FakeStore is a mock API. Create, update, and delete operations are not persisted;
// the service echoes the submitted payload back. These tests verify the request/response
// contract (status codes and returned fields) rather than real server-side persistence.
test.describe('FakeStore Products CRUD API', () => {
  test('TC_API_PRODUCTS_005A - create product @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Products');
    await story('Create product');

    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.post(Routes.CREATE_PRODUCT, payloadData.create);

    expect(response.status(), 'Create product should return status 201').toBe(201);

    const product = await response.json() as ProductResponse;
    expect(Number.isInteger(product.id), 'Created product ID should be an integer').toBe(true);
    expect(product.title, 'Created title should match submitted title').toBe(payloadData.create.title);
    expect(product.price, 'Created price should match submitted price').toBe(payloadData.create.price);
  });

  test('TC_API_PRODUCTS_005B - update product @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Products');
    await story('Update product');

    const requestedId = 1;
    const endpoint = Routes.UPDATE_PRODUCT.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.put(endpoint, payloadData.update);

    expect(response.status(), 'Update product should return status 200').toBe(200);

    const product = await response.json() as ProductResponse;
    expect(product.id, 'Returned product ID should match the requested ID').toBe(requestedId);
    expect(product.title, 'Updated title should match submitted title').toBe(payloadData.update.title);
    expect(product.price, 'Updated price should match submitted price').toBe(payloadData.update.price);
  });

  test('TC_API_PRODUCTS_005C - delete product @api @e2e', async ({ request }) => {
    await severity('critical');
    await feature('Products');
    await story('Delete product');

    const requestedId = 1;
    const endpoint = Routes.DELETE_PRODUCT.replace('{id}', String(requestedId));
    const api = new ApiHelper(request, Routes.BASE_URL);
    const response = await api.delete(endpoint);

    expect(response.status(), 'Delete product should return status 200').toBe(200);

    const body = await response.json() as unknown;
    expect(body, 'Delete response should contain a valid response object').toBeTruthy();
  });
});
