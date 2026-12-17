/** Marks an element the tour can light up: `<a {...tourTarget('learn')}>`. */
const ATTRIBUTE = 'data-tour';

export type TourTarget =
  | 'next-visit'
  | 'consultations-card'
  | 'courses-card'
  | 'course-card'
  | 'program-card'
  | 'user-menu'
  /** A tab, in whichever bar is showing. */
  | 'tab-learn'
  | 'tab-reports';

export const tourTarget = (name: TourTarget) => ({ [ATTRIBUTE]: name });

/** The first of these that's on the page and visible (there are two tab bars, one hidden). */
export function findTarget(names: readonly TourTarget[]) {
  for (const name of names) {
    const found = Array.from(document.querySelectorAll<HTMLElement>(`[${ATTRIBUTE}="${name}"]`));
    const visible = found.find((element) => element.getBoundingClientRect().width > 0);
    if (visible) return visible;
  }
  return undefined;
}
