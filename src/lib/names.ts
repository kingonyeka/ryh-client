/** "  Jane   Test " → "Jane". Falls back to the whole name if it has no spaces. */
export function getFirstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] || fullName.trim();
}
