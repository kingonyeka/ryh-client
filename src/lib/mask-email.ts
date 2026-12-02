const MASK = '•••';

/**
 * Shows only the first letter of the mailbox, as identity does: "tolu.adebayo@example.com" →
 * "t•••@example.com". Used in toasts, where the full address shouldn't be repeated.
 */
export function maskEmail(email: string) {
  const trimmed = email.trim();
  const at = trimmed.lastIndexOf('@');
  if (at < 1) return MASK;
  return `${trimmed.charAt(0)}${MASK}${trimmed.slice(at)}`;
}
