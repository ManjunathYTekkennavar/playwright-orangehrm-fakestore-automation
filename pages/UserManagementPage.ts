import { Locator, Page, Response } from '@playwright/test';

import {
  getEmployeeSuggestions,
  selectFirstEmployeeSuggestion,
  type EmployeeSelection,
  type EmployeeSuggestions,
} from '../utils/employeeAutocomplete';
import { appUrl, gotoWithRetry, navigateFromMenu, type RetryListener } from '../utils/navigation';
import { columnIndex, readColumnHeaders } from '../utils/oxdTable';
import { exactText } from '../utils/textMatchers';

const USERS_API_PATH = '/api/v2/admin/users';

/** One system user as the users API returns it, reduced to the fields tests check. */
export type SystemUserRecord = {
  userName: string;
  empNumber: number | null;
};

/** What a Search or Reset click asked the server for, and what it returned. */
export type UserSearchResult = {
  requestUrl: string;
  total: number;
  users: SystemUserRecord[];
};

export class UserManagementPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly usernameInput: Locator;
  readonly employeeNameInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly addButton: Locator;
  readonly recordCount: Locator;
  readonly tableHeaders: Locator;
  readonly tableRows: Locator;
  readonly spinner: Locator;
  readonly successToast: Locator;
  readonly successToastMessage: Locator;
  readonly deleteDialog: Locator;
  private readonly onRetry?: RetryListener;

  /** `onRetry` receives a note for each retried navigation, for the test report. */
  constructor(page: Page, onRetry?: RetryListener) {
    this.page = page;
    this.onRetry = onRetry;
    // On this page the "System Users" title is an h5; the h6 elements are the breadcrumb.
    this.heading = page.locator('h5.oxd-text', { hasText: 'System Users' });
    this.usernameInput = this.filterGroup('Username').locator('.oxd-input');
    this.employeeNameInput = this.filterGroup('Employee Name').locator('.oxd-autocomplete-text-input input');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.recordCount = page.locator('.orangehrm-horizontal-padding .oxd-text').first();
    this.tableHeaders = page.locator('.oxd-table-header [role="columnheader"]');
    this.tableRows = page.locator('.oxd-table-card');
    this.spinner = page.locator('.oxd-loading-spinner');
    // Deleting the last row of a filtered list raises a success toast and an
    // "Info / No Records Found" toast at the same time, so the success toast is
    // selected by its modifier class rather than by position.
    this.successToast = page.locator('.oxd-toast--success');
    this.successToastMessage = this.successToast.locator('.oxd-text--toast-message');
    this.deleteDialog = page.locator('.oxd-dialog-container-default');
  }

  /** Direct navigation, for cleanup that must not depend on the current page. */
  async goto(): Promise<void> {
    await gotoWithRetry(this.page, appUrl('/admin/viewSystemUsers'), this.onRetry);
    await this.spinner.waitFor({ state: 'hidden', timeout: 15_000 });
    await this.heading.waitFor({ state: 'visible', timeout: 15_000 });
  }

  async openFromMenu(): Promise<void> {
    await navigateFromMenu(this.page, 'Admin', '**/admin/viewSystemUsers', this.onRetry);
    await this.heading.waitFor({ state: 'visible', timeout: 20_000 });
    // .first(): the page can render several spinners at once, which would break strict mode.
    await this.spinner.first().waitFor({ state: 'hidden', timeout: 20_000 });
  }

  // The caller waits for the Add User form with AddUserPage.waitForLoaded().
  async clickAdd(): Promise<void> {
    await this.addButton.click();
  }

  // Displayed value of a filter dropdown (User Role, Status), e.g. "-- Select --".
  filterDropdownValue(label: string): Locator {
    return this.filterGroup(label).locator('.oxd-select-text-input');
  }

  async selectFilter(label: string, optionText: string): Promise<void> {
    await this.filterGroup(label).locator('.oxd-select-text').click();
    const panel = this.page.locator('.oxd-select-dropdown');
    await panel.waitFor({ state: 'visible', timeout: 10_000 });
    await panel.locator('[role="option"]', { hasText: exactText(optionText) }).click();
    await panel.waitFor({ state: 'hidden', timeout: 5_000 });
  }

  async searchByUsername(username: string): Promise<UserSearchResult> {
    await this.usernameInput.fill(username);
    return this.search();
  }

  /** Clicks Search and returns the request it sent and the users it returned. */
  async search(): Promise<UserSearchResult> {
    return this.clickAndReadUsers(this.searchButton);
  }

  /**
   * Clicks Reset and returns the request it sent and the users it returned. The
   * shared demo changes between runs, so tests compare the UI with this live
   * result instead of a count captured earlier.
   */
  async reset(): Promise<UserSearchResult> {
    return this.clickAndReadUsers(this.resetButton);
  }

  /**
   * Picks the first Employee Name suggestion in the filter panel. The panel and
   * the Add User form share the same autocomplete, served by PIM.
   */
  async selectEmployeeFilter(searchTerm: string): Promise<EmployeeSelection> {
    return selectFirstEmployeeSuggestion(this.page, this.employeeNameInput, searchTerm);
  }

  /** Reads the Employee Name hints for a term without selecting one. */
  async employeeFilterSuggestions(searchTerm: string): Promise<EmployeeSuggestions> {
    return getEmployeeSuggestions(this.page, this.employeeNameInput, searchTerm);
  }

  // Matches a cell whose whole text is the username (case-insensitive), so a
  // User Role cell reading "Admin" does not match a search for another user.
  rowByUsername(username: string): Locator {
    return this.tableRows.filter({
      has: this.page.locator('[role="cell"]', { hasText: exactText(username) }),
    });
  }

  /**
   * Opens the delete confirmation for a row. The row action buttons have no
   * accessible name, and on this page the trash icon is the FIRST button and
   * the pencil is the second, so the button is matched by its icon rather than
   * by position.
   */
  async openDeleteDialog(username: string): Promise<void> {
    await this.rowByUsername(username).locator('button.oxd-icon-button:has(.bi-trash)').click();
    await this.deleteDialog.waitFor({ state: 'visible', timeout: 10_000 });
  }

  /**
   * Confirms the open delete dialog and fails with the HTTP status if the server
   * rejects the delete, so a failed delete is not mistaken for a missing toast.
   */
  async confirmDelete(): Promise<void> {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (candidate) =>
          candidate.url().includes(USERS_API_PATH) && candidate.request().method() === 'DELETE',
        { timeout: 20_000 },
      ),
      this.deleteDialog.getByRole('button', { name: 'Yes, Delete' }).click(),
    ]);
    if (!response.ok()) {
      throw new Error(`Deleting the system user failed with HTTP ${response.status()}`);
    }
    // The success toast auto-dismisses in a few seconds, so the caller asserts it
    // straight after this returns; the table refresh is covered by row assertions.
    await this.deleteDialog.waitFor({ state: 'hidden', timeout: 10_000 });
  }

  /** Removes a user if it is still present. Used by cleanup. */
  async deleteUserIfPresent(username: string): Promise<boolean> {
    await this.searchByUsername(username);
    if ((await this.rowByUsername(username).count()) === 0) {
      return false;
    }
    await this.openDeleteDialog(username);
    await this.confirmDelete();
    return true;
  }

  /** Reads one column's value from every visible row. */
  async columnValues(columnName: string): Promise<string[]> {
    const index = columnIndex(await readColumnHeaders(this.tableHeaders), columnName);
    const values: string[] = [];
    for (const row of await this.tableRows.all()) {
      const cells = await row.locator('[role="cell"]').allInnerTexts();
      values.push((cells[index] ?? '').trim());
    }
    return values;
  }

  // Resolves the cell by its column header so a column reorder does not break the lookup.
  async cellInRow(row: Locator, columnName: string): Promise<Locator> {
    const index = columnIndex(await readColumnHeaders(this.tableHeaders), columnName);
    return row.locator('[role="cell"]').nth(index);
  }

  private filterGroup(label: string): Locator {
    return this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('.oxd-label', { hasText: exactText(label) }) });
  }

  // Waits for the users request so the table is not read before it refreshes.
  private async clickAndReadUsers(button: Locator): Promise<UserSearchResult> {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (candidate) =>
          candidate.url().includes(USERS_API_PATH) && candidate.request().method() === 'GET',
        { timeout: 15_000 },
      ),
      button.click(),
    ]);
    await this.spinner.waitFor({ state: 'hidden', timeout: 15_000 });
    return parseUsersResponse(response);
  }
}

async function parseUsersResponse(response: Response): Promise<UserSearchResult> {
  if (!response.ok()) {
    throw new Error(`Listing system users failed with HTTP ${response.status()}`);
  }
  const body = (await response.json()) as {
    data?: Array<{ userName?: string; employee?: { empNumber?: number } | null }>;
    meta?: { total?: unknown };
  };
  const total = body.meta?.total;
  if (typeof total !== 'number') {
    throw new Error(`Users response from ${response.url()} has no numeric meta.total`);
  }
  return {
    requestUrl: response.url(),
    total,
    users: (body.data ?? []).map((user) => ({
      userName: user.userName ?? '',
      empNumber: user.employee?.empNumber ?? null,
    })),
  };
}
