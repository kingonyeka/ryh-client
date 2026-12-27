/**
 * Learn's chips (Updated Learn, user 2026-12-26: they replace round 5's two places). All is the whole
 * page, Courses the same page without the coaching card, Coaching the coaching area.
 */
export type LearnPlace = 'all' | 'coaching' | 'courses';

/** `?q=` starts Learn with a search. */
export const SEARCH_PARAM = 'q';

/** `?view=courses`: Learn without the coaching card. */
export const VIEW_PARAM = 'view';
export const COURSES_VIEW = 'courses';

const LEARN = '/learn';

export const LEARN_HREFS: Record<LearnPlace, string> = {
  all: LEARN,
  coaching: `${LEARN}/coaching`,
  courses: `${LEARN}?${VIEW_PARAM}=${COURSES_VIEW}`,
};

/** "Your certificates" (CT·01). */
export const CERTIFICATES_HREF = '/certificates';

/** A live class's lobby (MT·05); Home, the calendar and Learn link to it. */
export const classHref = (sessionId: string) =>
  `${LEARN_HREFS.coaching}/classes/${encodeURIComponent(sessionId)}`;

/** The course list with a search filled in. */
export function learnSearchHref(search: string) {
  const query = search.trim();
  return query ? `${LEARN}?${SEARCH_PARAM}=${encodeURIComponent(query)}` : LEARN;
}
