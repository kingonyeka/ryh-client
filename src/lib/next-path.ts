/** `?next=`: where to go after signing in or up (e.g. /signup?next=/enroll/cohort). */
export const NEXT_PARAM = 'next';

/**
 * The page to return to, or null. Only paths on this site ("/enroll/cohort"): never another
 * host ("//evil.example", "https://…") or a backslash trick, so the link can't send people away.
 */
export function safeNextPath(raw: string | null | undefined) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return null;
  return raw;
}

/** `href` with `?next=` kept, so moving between log in and sign-up doesn't lose it. */
export function withNext(href: string, next: string | null) {
  if (!next) return href;
  const separator = href.includes('?') ? '&' : '?';
  return `${href}${separator}${NEXT_PARAM}=${encodeURIComponent(next)}`;
}
