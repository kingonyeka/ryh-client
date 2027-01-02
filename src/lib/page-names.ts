// What a Back link calls the page it returns to ("← Home", "← Learn"). Longest match first, so a
// course's own page isn't called "Learn". A page that isn't here gets a plain "Back".

const PAGE_NAMES: readonly [prefix: string, name: string][] = [
  ['/learn/coaching', 'Coaching'],
  ['/learn/', 'Course'],
  ['/learn', 'Learn'],
  ['/home', 'Home'],
  ['/consultations', 'Consultations'],
  ['/calendar', 'My calendar'],
  ['/notes', 'My notes'],
  ['/reports', 'My reports'],
  ['/messages', 'Messages'],
  ['/certificates', 'Certificate'],
  ['/profile/payments', 'Payments'],
  ['/profile', 'Profile'],
  ['/orders', 'Order'],
  ['/courses', 'Courses'],
];

/** Pages worth going back to: not a step of a checkout, sign-in or the call itself. */
const NOT_BACK_TARGETS = [
  '/book',
  '/checkout',
  '/enroll',
  '/assessment',
  '/auth',
  '/login',
  '/signup',
];

const isUnder = (path: string, prefix: string) =>
  prefix.endsWith('/') ? path.startsWith(prefix) : path === prefix || path.startsWith(`${prefix}/`);

/** "Home" for `/home`, "Course" for `/learn/complete-course`; undefined for anything else. */
export function pageName(url: string) {
  const path = url.split(/[?#]/)[0] ?? url;
  return PAGE_NAMES.find(([prefix]) => isUnder(path, prefix))?.[1];
}

/** Whether a Back link may return to this page. */
export function isBackTarget(url: string) {
  const path = url.split(/[?#]/)[0] ?? url;
  return path.startsWith('/') && !NOT_BACK_TARGETS.some((prefix) => isUnder(path, prefix));
}
