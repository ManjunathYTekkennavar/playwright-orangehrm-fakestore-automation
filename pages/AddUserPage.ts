import { Locator, Page } from '@playwright/test';

import {
  fillEmployeeAutocomplete,
  getEmployeeSuggestions,
  selectFirstEmployeeSuggestion,
  type EmployeeSuggestions,
  type SelectedEmployee,
} from '../utils/employeeAutocomplete';
import { exactText } from '../utils/textMatchers';

const PASSWORD_VALIDATION_API_PATH = '/api/v2/auth/public/validation/password';
const USERS_API_PATH = '/api/v2/admin/users';

/** Values for a new system user. The employee is the first PIM match for the term. */
export type NewSystemUser = {
  role: 'Admin' | 'ESS';
  employeeSearchTerm: string;
  status: 'Enabled' | 'Disabled';
  username: string;
  password: string;
};

export class AddUserPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly employeeNameInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveButton: Locator;
  readonly formLoader: Locator;
  readonly dropdownPanel: Locator;
  readonly dropdownOptions: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator('.orangehrm-main-title', { hasText: 'Add User' });
    this.employeeNameInput = this.fieldGroup('Employee Name').locator('.oxd-autocomplete-text-input input');
    this.usernameInput = this.fieldGroup('Username').locator('.oxd-input');
    this.passwordInput = this.fieldGroup('Password').locator('input[type="password"]');
    this.confirmPasswordInput = this.fieldGroup('Confirm Password').locator('input[type="password"]');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.formLoader = page.locator('.oxd-form-loader');
    // Only one select panel is rendered at a time, so it is not scoped to a field.
    this.dropdownPanel = page.locator('.oxd-select-dropdown');
    this.dropdownOptions = this.dropdownPanel.locator('[role="option"]');
  }

  async waitForLoaded(): Promise<void> {
    // 'commit': the Add button is a full page load, and the heading wait below
    // already proves the form rendered, so the page 'load' event is not needed.
    await this.page.waitForURL('**/admin/saveSystemUser', { waitUntil: 'commit', timeout: 20_000 });
    await this.formLoader.waitFor({ state: 'hidden', timeout: 15_000 });
    await this.heading.waitFor({ state: 'visible', timeout: 15_000 });
  }

  /**
   * Fills the whole form and saves it. Returns the selected employee so the
   * caller can check how the saved record names them. The caller registers the
   * username for cleanup before calling this, because the save can succeed on
   * the server even when this method later fails.
   */
  async createUser(user: NewSystemUser): Promise<SelectedEmployee> {
    await this.selectDropdown('User Role', user.role);
    const employee = await this.selectFirstEmployee(user.employeeSearchTerm);
    await this.selectDropdown('Status', user.status);
    await this.usernameInput.fill(user.username);
    await this.fillPassword(user.password);
    await this.fillConfirmPassword(user.password);
    await this.saveNewUser();
    return employee;
  }

  /**
   * Typing a password starts a debounced strength check on the server. A Save
   * click made while that check is pending is ignored, so wait for it to finish.
   */
  async fillPassword(password: string): Promise<void> {
    await Promise.all([
      this.page.waitForResponse(
        (response) =>
          response.url().includes(PASSWORD_VALIDATION_API_PATH) &&
          response.request().method() === 'POST',
        { timeout: 15_000 },
      ),
      this.passwordInput.fill(password),
    ]);
  }

  async fillConfirmPassword(password: string): Promise<void> {
    await this.confirmPasswordInput.fill(password);
  }

  /** Clicks Save without expecting a request, for validation tests. */
  async clickSave(): Promise<void> {
    await this.saveButton.click();
  }

  /**
   * Clicks Save and waits for the create-user request. Fails with the HTTP
   * status if the server rejects it, so a failed save is not reported as a
   * missing toast.
   */
  async saveNewUser(): Promise<void> {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (candidate) =>
          candidate.url().includes(USERS_API_PATH) && candidate.request().method() === 'POST',
        { timeout: 20_000 },
      ),
      this.saveButton.click(),
    ]);
    if (!response.ok()) {
      throw new Error(`Saving the system user failed with HTTP ${response.status()}`);
    }
  }

  async selectDropdown(label: string, optionText: string): Promise<void> {
    await this.openDropdown(label);
    await this.dropdownOptions.filter({ hasText: exactText(optionText) }).click();
    await this.dropdownPanel.waitFor({ state: 'hidden', timeout: 5_000 });
  }

  // Displayed value of a dropdown field, e.g. "-- Select --".
  dropdownValue(label: string): Locator {
    return this.fieldGroup(label).locator('.oxd-select-text-input');
  }

  async openDropdown(label: string): Promise<void> {
    await this.fieldGroup(label).locator('.oxd-select-text').click();
    await this.dropdownPanel.waitFor({ state: 'visible', timeout: 10_000 });
  }

  // Escape closes the panel without changing the selected value.
  async closeDropdown(): Promise<void> {
    await this.page.keyboard.press('Escape');
    await this.dropdownPanel.waitFor({ state: 'hidden', timeout: 5_000 });
  }

  /**
   * Types into Employee Name and returns the rendered suggestions with the URL
   * the field queried, so a test can confirm which service supplied them.
   */
  async searchEmployee(searchTerm: string): Promise<EmployeeSuggestions> {
    return getEmployeeSuggestions(this.page, this.employeeNameInput, searchTerm);
  }

  /**
   * Picks the first suggestion and returns the selected employee with the name
   * parts held by PIM. The shared demo has no fixed employee list, so callers
   * assert against what this returns rather than a hardcoded name.
   */
  async selectFirstEmployee(searchTerm: string): Promise<SelectedEmployee> {
    const { employee } = await selectFirstEmployeeSuggestion(
      this.page,
      this.employeeNameInput,
      searchTerm,
    );
    return employee;
  }

  /** Types into Employee Name and leaves it without picking a suggestion. */
  async enterEmployeeNameWithoutSelecting(searchTerm: string): Promise<void> {
    await fillEmployeeAutocomplete(this.page, this.employeeNameInput, searchTerm);
  }

  /** Moves focus out of Employee Name, which triggers its validation. */
  async blurEmployeeName(): Promise<void> {
    await this.employeeNameInput.press('Tab');
  }

  // Inline validation message under the field with this exact label.
  fieldError(label: string): Locator {
    return this.fieldGroup(label).locator('.oxd-input-field-error-message');
  }

  // Exact match so "Password" does not also select the "Confirm Password" group.
  private fieldGroup(label: string): Locator {
    return this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('.oxd-label', { hasText: exactText(label) }) });
  }
}
