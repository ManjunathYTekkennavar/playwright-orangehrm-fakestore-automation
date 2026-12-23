import { Locator } from '@playwright/test';

/**
 * Reads the column headers of an OrangeHRM `.oxd-table`. The grid renders after
 * the page spinner clears, so this waits for the header row first.
 */
export async function readColumnHeaders(headers: Locator): Promise<string[]> {
  await headers.first().waitFor({ state: 'visible', timeout: 15_000 });
  return (await headers.allInnerTexts()).map((text) => text.trim());
}

/**
 * Returns the position of a column by its header text, so a column reorder
 * does not silently read the wrong cell.
 */
export function columnIndex(headers: string[], columnName: string): number {
  const index = headers.indexOf(columnName);
  if (index === -1) {
    throw new Error(`Column "${columnName}" not found. Columns: ${headers.join(', ')}`);
  }
  return index;
}
