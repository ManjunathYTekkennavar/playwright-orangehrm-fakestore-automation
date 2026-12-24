import { Locator, Page } from '@playwright/test';

import { navigateFromMenu, type RetryListener } from '../utils/navigation';
import { columnIndex, readColumnHeaders } from '../utils/oxdTable';
import { normalizeName } from '../utils/textMatchers';

export type PimEmployeeName = {
  /** The "First (& Middle) Name" cell, which holds both parts in one column. */
  firstAndMiddleName: string;
  lastName: string;
  /** Full name as the Employee Name autocomplete renders it. */
  fullName: string;
};

export class EmployeeListPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly tableHeaders: Locator;
  readonly tableRows: Locator;
  readonly spinner: Locator;
  private readonly onRetry?: RetryListener;

  /** `onRetry` receives a note for each retried navigation, for the test report. */
  constructor(page: Page, onRetry?: RetryListener) {
    this.page = page;
    this.onRetry = onRetry;
    // "Employee Information" is the card title; the h6 elements are the breadcrumb.
    this.heading = page.locator('h5.oxd-text', { hasText: 'Employee Information' });
    this.tableHeaders = page.locator('.oxd-table-header [role="columnheader"]');
    this.tableRows = page.locator('.oxd-table-card');
    this.spinner = page.locator('.oxd-loading-spinner');
  }

  async openFromMenu(): Promise<void> {
    await navigateFromMenu(this.page, 'PIM', '**/pim/viewEmployeeList', this.onRetry);
    await this.heading.waitFor({ state: 'visible', timeout: 20_000 });
    // .first(): the page can render several spinners at once, which would break strict mode.
    await this.spinner.first().waitFor({ state: 'hidden', timeout: 20_000 });
  }

  /**
   * Reads the name of the first listed employee. The shared demo has no fixed
   * employee records, so tests take a real name from PIM instead of hardcoding one.
   */
  async getFirstEmployeeName(): Promise<PimEmployeeName> {
    const firstRow = this.tableRows.first();
    await firstRow.waitFor({ state: 'visible', timeout: 15_000 });

    const headers = await readColumnHeaders(this.tableHeaders);
    const cells = (await firstRow.locator('[role="cell"]').allInnerTexts()).map((text) => text.trim());

    const firstAndMiddleName = cells[columnIndex(headers, 'First (& Middle) Name')];
    const lastName = cells[columnIndex(headers, 'Last Name')];
    if (!firstAndMiddleName || !lastName) {
      throw new Error('The first employee row has no name values to read');
    }

    return {
      firstAndMiddleName,
      lastName,
      fullName: normalizeName(`${firstAndMiddleName} ${lastName}`),
    };
  }
}
