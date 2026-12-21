import { APIRequestContext, APIResponse } from '@playwright/test';

export class ApiHelper {
  constructor(private request: APIRequestContext, private baseUrl: string) {}

  private get requestHeaders(): Record<string, string> {
    return {
      Accept: 'application/json',
      'User-Agent': 'playwright-orangehrm-fakestore-ci',
    };
  }

  private async wait(milliseconds: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, milliseconds));
  }

  async get(endpoint: string): Promise<APIResponse> {
    const url = `${this.baseUrl}${endpoint}`;
    let lastResponse: APIResponse | undefined;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await this.request.get(url, {
          timeout: 15_000,
          headers: this.requestHeaders,
        });
        lastResponse = response;
        if (response.status() >= 200 && response.status() < 300) {
          return response;
        }
      } catch {
        if (attempt === 3) {
          throw new Error(`GET request failed after 3 attempts: ${url}`);
        }
      }

      if (attempt < 3) {
        await this.wait(attempt * 1_000);
      }
    }

    if (lastResponse) {
      return lastResponse;
    }

    throw new Error(`GET request did not return a usable response: ${url}`);
  }

  async post(endpoint: string, data: object) {
    const response = await this.request.post(`${this.baseUrl}${endpoint}`, {
      data,
      timeout: 15_000,
      headers: this.requestHeaders,
    });
    return response;
  }

  async put(endpoint: string, data: object) {
    const response = await this.request.put(`${this.baseUrl}${endpoint}`, {
      data,
      timeout: 15_000,
      headers: this.requestHeaders,
    });
    return response;
  }

  async delete(endpoint: string) {
    const response = await this.request.delete(`${this.baseUrl}${endpoint}`, {
      timeout: 15_000,
      headers: this.requestHeaders,
    });
    return response;
  }
}
