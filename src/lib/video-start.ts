// "Go back to that moment": a page with a video takes `?t=<seconds>` and opens it there.

export const START_PARAM = 't';

/** "42" → 42; anything that isn't a whole number of seconds → undefined (starts as usual). */
export function parseStart(value: string | string[] | undefined) {
  return typeof value === 'string' && /^\d{1,6}$/.test(value) ? Number(value) : undefined;
}

/** A page's address at a moment of its video. */
export const hrefAt = (href: string, seconds: number) =>
  `${href}?${START_PARAM}=${Math.floor(seconds)}`;

/** Vimeo starts at `#t=`, without playing by itself. Replaces a start the address already has. */
export const videoUrlAt = (url: string, seconds: number) =>
  `${url.split('#')[0] ?? url}#t=${Math.floor(seconds)}s`;
