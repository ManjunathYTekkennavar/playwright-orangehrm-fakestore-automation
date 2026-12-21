import type { FullConfig } from '@playwright/test';

import { startFakeStoreMock } from './fakeStoreMock';

/**
 * Starts the in-process FakeStore mock when FAKESTORE_USE_MOCK is enabled
 * (CI), and points FAKESTORE_BASE_URL at it so test workers use the mock.
 * Returns a teardown function that stops the server after the run.
 * When the flag is not set, tests run against the real FakeStore API.
 */
async function globalSetup(_config: FullConfig): Promise<(() => Promise<void>) | void> {
  if (process.env.FAKESTORE_USE_MOCK !== 'true') {
    return;
  }

  const mock = await startFakeStoreMock();
  process.env.FAKESTORE_BASE_URL = mock.url;

  return async () => {
    await mock.close();
  };
}

export default globalSetup;
