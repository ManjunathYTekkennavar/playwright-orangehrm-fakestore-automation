import path from 'path';

import { test as base } from './pageFixtures';
import { LoginPage } from '../pages/LoginPage';

type AdminWorkerFixtures = {
  /** Path of a storage-state file holding a logged-in admin session. */
  adminStorageState: string;
};

/**
 * Page fixtures for tests that need an admin session but do not test the login
 * form. Each worker logs in once and every test in that worker starts from the
 * saved session, instead of logging in through the form in every test.
 *
 * The login runs fresh each time a worker starts rather than reusing a file
 * from an earlier run, because the shared demo resets and expires sessions.
 * Login tests keep importing `pageFixtures`, so they still start signed out.
 */
// The first type argument is empty because this file adds no test-scoped fixtures.
export const test = base.extend<{}, AdminWorkerFixtures>({
  adminStorageState: [
    async ({ browser }, use, workerInfo) => {
      const file = path.resolve(__dirname, '..', '.auth', `admin-worker-${workerInfo.parallelIndex}.json`);
      const context = await browser.newContext();
      try {
        await new LoginPage(await context.newPage()).loginWithEnvCredentials();
        await context.storageState({ path: file });
      } finally {
        await context.close();
      }
      await use(file);
    },
    // A login on the slow shared demo, with room for one navigation retry.
    { scope: 'worker', timeout: 120_000 },
  ],

  storageState: async ({ adminStorageState }, use) => {
    await use(adminStorageState);
  },
});

export { expect } from '@playwright/test';
