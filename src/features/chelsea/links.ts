import { env } from '@/env';

const WEB_PROTOCOLS = new Set(['http:', 'https:']);
const WWW_PREFIX = /^www\./i;

/** Where a link from the chat goes: a page of this site (same tab) or another site (new tab). */
export type ChatLink = { kind: 'internal'; href: string } | { kind: 'external'; href: string };

/**
 * Only web links are followed (never `javascript:` and the like). Links to this site keep the
 * visitor in the app, so the chat stays open while they read.
 */
export function chatLink(url: string): ChatLink | null {
  let parsed: URL;
  try {
    parsed = new URL(WWW_PREFIX.test(url) ? `https://${url}` : url);
  } catch {
    return null;
  }
  if (!WEB_PROTOCOLS.has(parsed.protocol)) return null;
  if (parsed.origin === new URL(env.NEXT_PUBLIC_APP_URL).origin) {
    return { kind: 'internal', href: `${parsed.pathname}${parsed.search}${parsed.hash}` };
  }
  return { kind: 'external', href: parsed.href };
}

/** "reclaimyourhealthwithdrdieter.com" from a link, as the card shows it. */
export function domainOf(url: string) {
  try {
    return new URL(WWW_PREFIX.test(url) ? `https://${url}` : url).hostname.replace(WWW_PREFIX, '');
  } catch {
    return url;
  }
}

const URL_PATTERN = /\b(?:https?:\/\/|www\.)[^\s)]+/gi;
/** A full stop or comma after a link ends the sentence, not the link. */
const TRAILING_PUNCTUATION = /[.,!?;:]+$/;

export type TextPart = { kind: 'text'; text: string } | { kind: 'link'; text: string; url: string };

/** Splits a message into text and the links typed in it, so the links can be followed. */
export function splitLinks(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let index = 0;
  for (const match of text.matchAll(URL_PATTERN)) {
    const url = match[0].replace(TRAILING_PUNCTUATION, '');
    const start = match.index;
    if (start > index) parts.push({ kind: 'text', text: text.slice(index, start) });
    parts.push({ kind: 'link', text: url, url });
    index = start + url.length;
  }
  if (index < text.length) parts.push({ kind: 'text', text: text.slice(index) });
  return parts;
}
