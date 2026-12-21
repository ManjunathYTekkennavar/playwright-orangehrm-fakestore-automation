import { APIRequestContext } from '@playwright/test';

export class ApiHelper {
  constructor(private request: APIRequestContext, private baseUrl: string) {}

  async get(endpoint: string) {
    const response = await this.request.get(`${this.baseUrl}${endpoint}`);
    return response;
  }

  async post(endpoint: string, data: object) {
    const response = await this.request.post(`${this.baseUrl}${endpoint}`, { data });
    return response;
  }

  async put(endpoint: string, data: object) {
    const response = await this.request.put(`${this.baseUrl}${endpoint}`, { data });
    return response;
  }

  async delete(endpoint: string) {
    const response = await this.request.delete(`${this.baseUrl}${endpoint}`);
    return response;
  }
}
