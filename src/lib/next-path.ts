/** `?next=`: where to go after signing in or up (e.g. /signup?next=/enroll/cohort). */
export const NEXT_PARAM = 'next';
/** `?from=`: the page a flow was opened from, so its Back returns there (/enroll/check?from=/coaching). */
export const FROM_PARAM = 'from';

/**
 * The page to return to, or null. Only paths on this site ("/enroll/cohort"): never another
 * host ("//evil.example", "https://…") or a backslash trick, so the link can't send people away.
 */
export function safeNextPath(raw: string | null | undefined) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return null;
  return raw;
}

function withParam(href: string, name: string, value: string | null | undefined) {
  if (!value) return href;
  const separator = href.includes('?') ? '&' : '?';
  return `${href}${separator}${name}=${encodeURIComponent(value)}`;
}

/** `href` with `?next=` kept, so moving between log in and sign-up doesn't lose it. */
export function withNext(href: string, next: string | null) {
  return withParam(href, NEXT_PARAM, next);
}

/** `href` with `?from=`, so the page it opens knows where its Back goes. */
export function withFrom(href: string, from: string | null | undefined) {
  return withParam(href, FROM_PARAM, from);
}
