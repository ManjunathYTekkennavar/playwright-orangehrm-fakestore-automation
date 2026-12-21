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
    const maxAttempts = 4;
    let lastResponse: APIResponse | undefined;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await this.request.get(url, {
          timeout: 15_000,
          headers: this.requestHeaders,
        });
        lastResponse = response;
        if (response.status() >= 200 && response.status() < 300) {
          return response;
        }
      } catch (error) {
        lastError = error;
      }

      if (attempt < maxAttempts) {
        // Exponential backoff with jitter to ride out transient upstream
        // failures from the shared public FakeStore API (e.g. intermittent
        // 5xx responses observed on CI).
        const backoff = 500 * 2 ** (attempt - 1) + Math.floor(Math.random() * 250);
        await this.wait(backoff);
      }
    }

    if (lastResponse) {
      // Return the last response so the test assertion reports the real
      // status code when the API is genuinely unavailable.
      return lastResponse;
    }

    throw new Error(
      `GET request failed after ${maxAttempts} attempts: ${url}` +
        (lastError instanceof Error ? ` (${lastError.message})` : '')
    );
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
