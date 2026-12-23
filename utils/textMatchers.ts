/** Escapes a string so it can be embedded literally in a RegExp. */
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Matches an element whose whole text equals `text`, ignoring case and outer
 * whitespace. Use it where a substring match would be ambiguous, for example
 * "Password" against "Confirm Password", or a username against a role "Admin".
 */
export function exactText(text: string): RegExp {
  return new RegExp(`^\\s*${escapeRegExp(text)}\\s*$`, 'i');
}

/**
 * Collapses runs of whitespace. The Employee Name field fills its value as
 * "first middle last", so an employee with no middle name gets a double space
 * ("12345  12"), while the suggestion list and PIM render one. Compare names
 * through this.
 */
export function normalizeName(name: string): string {
  return name.replace(/\s+/g, ' ').trim();
}

/** Matches a field value equal to the name, whatever the spacing between words. */
export function namePattern(name: string): RegExp {
  const words = normalizeName(name).split(' ').map(escapeRegExp);
  return new RegExp(`^\\s*${words.join('\\s+')}\\s*$`);
}
