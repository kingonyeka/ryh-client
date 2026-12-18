/** Learn's three places: everything, the courses only, and coaching (L·A1, CE·01). */
export type LearnPlace = 'all' | 'courses' | 'coaching';

/** `?show=courses` lists the courses only. */
export const SHOW_PARAM = 'show';
/** `?q=` starts Learn with a search, e.g. one typed on a coaching page. */
export const SEARCH_PARAM = 'q';

export const LEARN_HREFS: Record<LearnPlace, string> = {
  all: '/learn',
  courses: `/learn?${SHOW_PARAM}=courses`,
  coaching: '/learn/coaching',
};

/** A live class's lobby (MT·05); Home, the calendar and Learn link to it. */
export const classHref = (sessionId: string) =>
  `${LEARN_HREFS.coaching}/classes/${encodeURIComponent(sessionId)}`;

/** The course list with a search filled in. */
export function learnSearchHref(search: string) {
  const query = search.trim();
  return query
    ? `${LEARN_HREFS.all}?${SEARCH_PARAM}=${encodeURIComponent(query)}`
    : LEARN_HREFS.all;
}
