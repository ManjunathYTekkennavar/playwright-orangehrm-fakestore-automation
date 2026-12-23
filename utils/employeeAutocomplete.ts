import { Locator, Page, Response } from '@playwright/test';

import { normalizeName } from './textMatchers';

/**
 * Shared behaviour of the OrangeHRM Employee Name autocomplete, which appears
 * both on the Add User form and in the System Users filter panel. Suggestions
 * are served by the PIM employee endpoint.
 */

const EMPLOYEES_API_PATH = '/api/v2/pim/employees';

export type SelectedEmployee = {
  /** Name as the autocomplete shows it: first, middle and last, single-spaced. */
  fullName: string;
  firstName: string;
  middleName: string;
  lastName: string;
  /**
   * PIM record number. When several employees share a display name this is the
   * first record with that name in the PIM response.
   */
  empNumber: number;
};

export type EmployeeSuggestions = {
  options: string[];
  requestUrl: string;
};

export type EmployeeSelection = {
  employee: SelectedEmployee;
  requestUrl: string;
};

type PimEmployeeRecord = {
  empNumber?: number;
  firstName?: string;
  middleName?: string;
  lastName?: string;
};

/**
 * Types a term and waits for the PIM lookup for that term. Matching the
 * `nameOrId` parameter keeps a late response from an earlier lookup from being
 * taken as the result of this one.
 */
export async function fillEmployeeAutocomplete(
  page: Page,
  input: Locator,
  searchTerm: string,
): Promise<Response> {
  const [response] = await Promise.all([
    page.waitForResponse(
      (candidate) =>
        candidate.url().includes(EMPLOYEES_API_PATH) &&
        candidate.request().method() === 'GET' &&
        new URL(candidate.url()).searchParams.get('nameOrId') === searchTerm,
      { timeout: 20_000 },
    ),
    input.fill(searchTerm),
  ]);
  return response;
}

/** Types a term and returns the rendered suggestions without selecting one. */
export async function getEmployeeSuggestions(
  page: Page,
  input: Locator,
  searchTerm: string,
): Promise<EmployeeSuggestions> {
  const response = await fillEmployeeAutocomplete(page, input, searchTerm);
  const dropdown = suggestionPanel(page);
  await firstRealOption(dropdown).waitFor({ state: 'visible', timeout: 15_000 });

  const options = (await dropdown.locator('.oxd-autocomplete-option').allInnerTexts()).map(
    normalizeName,
  );
  return { options, requestUrl: response.url() };
}

/**
 * Types a term, clicks the first suggestion and returns the selected employee
 * with the name parts held by PIM. Last names can contain spaces, so the parts
 * cannot be derived by splitting the displayed name.
 */
export async function selectFirstEmployeeSuggestion(
  page: Page,
  input: Locator,
  searchTerm: string,
): Promise<EmployeeSelection> {
  const response = await fillEmployeeAutocomplete(page, input, searchTerm);
  const dropdown = suggestionPanel(page);
  const option = firstRealOption(dropdown);
  await option.waitFor({ state: 'visible', timeout: 15_000 });

  const optionText = normalizeName(await option.innerText());
  if (optionText === 'No Records Found') {
    throw new Error(`No employee matched "${searchTerm}" on this instance`);
  }

  await option.click();
  await dropdown.waitFor({ state: 'hidden', timeout: 10_000 });

  const record = await matchedEmployee(response, optionText);
  return {
    employee: { ...record, fullName: normalizeName(await input.inputValue()) },
    requestUrl: response.url(),
  };
}

/** Reads the clicked suggestion back from the PIM response that produced it. */
async function matchedEmployee(
  response: Response,
  optionText: string,
): Promise<Omit<SelectedEmployee, 'fullName'>> {
  const body = (await response.json()) as { data?: PimEmployeeRecord[] };
  const match = (body.data ?? []).find(
    (employee) =>
      normalizeName(
        [employee.firstName, employee.middleName, employee.lastName].filter(Boolean).join(' '),
      ) === optionText,
  );
  if (!match?.firstName || !match.lastName || typeof match.empNumber !== 'number') {
    throw new Error(`PIM response has no complete record for the selected "${optionText}"`);
  }
  return {
    firstName: match.firstName,
    middleName: match.middleName ?? '',
    lastName: match.lastName,
    empNumber: match.empNumber,
  };
}

function suggestionPanel(page: Page): Locator {
  return page.locator('.oxd-autocomplete-dropdown');
}

// "Searching...." is rendered as an option while results load; skip it.
function firstRealOption(dropdown: Locator): Locator {
  return dropdown.locator('.oxd-autocomplete-option').filter({ hasNotText: 'Searching' }).first();
}
