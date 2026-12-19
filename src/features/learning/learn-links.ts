/** Learn's two places: the self-paced courses and live coaching (feedback round 5: no "All"). */
export type LearnPlace = 'courses' | 'coaching';

/** `?q=` starts Learn with a search. */
export const SEARCH_PARAM = 'q';

export const LEARN_HREFS: Record<LearnPlace, string> = {
  courses: '/learn',
  coaching: '/learn/coaching',
};

/** A live class's lobby (MT·05); Home, the calendar and Learn link to it. */
export const classHref = (sessionId: string) =>
  `${LEARN_HREFS.coaching}/classes/${encodeURIComponent(sessionId)}`;

/** The course list with a search filled in. */
export function learnSearchHref(search: string) {
  const query = search.trim();
  return query
    ? `${LEARN_HREFS.courses}?${SEARCH_PARAM}=${encodeURIComponent(query)}`
    : LEARN_HREFS.courses;
}
