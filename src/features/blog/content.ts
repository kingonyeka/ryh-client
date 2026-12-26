// Copy for the blog, "The Reclaim Journal" (references/blog, BL4·01–03, M·BL4·02).

export const BLOG_HERO = {
  eyebrow: 'The Reclaim Journal',
  title: 'Plain answers about blood sugar, food and energy.',
  /** "and videos" is left out until the journal has videos (user, 2026-12-25). */
  intro: 'Short reads from Dr. Dieter. No jargon, no extreme diets.',
  searchLabel: 'Search the journal',
  searchPlaceholder: 'Search articles, e.g. “A1c”',
  searchButton: 'Search',
  categoriesLabel: 'Topics',
  allPosts: 'All posts',
} as const;

export const BLOG_INDEX = {
  metaTitle: 'The Reclaim Journal',
  latestTitle: 'Latest articles',
  resultsTitle: (total: number) => `${total} ${total === 1 ? 'post' : 'posts'}`,
  pagesLabel: 'Journal pages',
  featuredLabel: 'Featured',
  empty: {
    title: 'No posts yet',
    text: 'Dr. Dieter’s first articles are on their way. Check back soon.',
  },
  noMatch: {
    title: 'No posts match',
    text: 'Try another word or topic.',
    clear: 'Clear filters',
  },
  searchedFor: (q: string) => `for “${q}”`,
  taggedWith: (tag: string) => `tagged “${tag}”`,
  error: {
    title: 'We couldn’t load the journal',
    text: 'Please try again in a moment.',
    retry: 'Try again',
  },
  loading: 'Loading the journal',
} as const;

export const ARTICLE = {
  breadcrumbLabel: 'Breadcrumb',
  blog: 'Blog',
  reviewed: 'Reviewed',
  minRead: (minutes: number) => `${minutes} min read`,
  onThisPage: 'On this page',
  progress: (percent: number, minutesLeft: number) =>
    minutesLeft > 0 ? `${percent}% read · about ${minutesLeft} min left` : `${percent}% read`,
  share: 'Share',
  shareSheet: 'Share this post',
  shareEmail: 'Email this post',
  copyLink: 'Copy the link',
  linkCopied: 'Link copied',
  copyFailed: 'We couldn’t copy the link. Copy it from the address bar.',
  askChelsea: {
    fallbackPrompt: 'Questions about this?',
    text: 'Ask Chelsea what it means for you. She can book you in with Dr. Dieter.',
    button: 'Ask Chelsea',
  },
  helpful: {
    question: 'Was this helpful?',
    yes: 'Yes',
    no: 'Not really',
    thanks: 'Thanks for telling us.',
    failed: 'We couldn’t send that. Please try again.',
  },
  tagsLabel: 'Tags',
  writtenBy: (name: string) => `Written by ${name}`,
  moreOn: (category: string) => `More on ${category.toLowerCase()}`,
  seeAll: 'See all posts',
  notFound: {
    title: 'This post isn’t here',
    text: 'It may have moved, or it isn’t published yet.',
    back: 'Back to the journal',
  },
  error: {
    title: 'We couldn’t load this post',
    text: 'Please try again in a moment.',
    retry: 'Try again',
  },
  loading: 'Loading the post',
  shareSubject: (title: string) => `From the Reclaim Journal: ${title}`,
} as const;

/** BL4·01's orange card in the grid: the newsletter sign-up. */
export const SUNDAY_READ = {
  eyebrow: 'The Sunday read',
  title: 'One short, practical read every Sunday.',
  text: 'Plain-English answers from Dr. Dieter, straight to your inbox.',
  emailLabel: 'Your email',
  button: 'Subscribe',
  note: 'No spam. Unsubscribe anytime.',
  sent: {
    title: 'Check your inbox to confirm.',
    text: 'We’ve sent you a link. The Sunday read starts once you press it.',
  },
  errors: {
    invalid: 'Enter an email address like name@example.com.',
    tooMany: 'Too many tries. Please wait a minute and try again.',
    failed: 'We couldn’t sign you up just now. Please try again.',
  },
} as const;

/** BL4·01's navy band after the grid's second row. `{fit}` is filled in by PriceText. */
export const CONSULTATION_BAND = {
  label: 'Advert',
  title: 'Talk to a doctor about your numbers',
  text: 'A 30-minute video call with Dr. Dieter. Bring your lab results and leave with a plan.',
  button: 'Book a call',
  terms: '{fit} · 30 minutes',
} as const;

/** Labels on paid spots (BL4·01–02), and our own promos that fill them when none is booked. */
export const PROMOS = {
  advert: 'Advert',
  partner: 'Paid partner',
  learnMore: 'Learn more',
  newTab: '(opens in a new tab)',
  relatedCourse: 'Related course',
  viewCourse: 'View course',
  certificate: 'Certificate',
  lessons: (count: number) => `${count} ${count === 1 ? 'lesson' : 'lessons'}`,
  /** `{program}` and `{course}` are filled in by PriceText. */
  program: {
    title: '12-Week Metabolic Reset',
    text: (starts: string) => `Live weekly coaching with Dr. Dieter. Starts ${starts}.`,
    price: '{program}',
    button: 'See dates',
  },
  course: {
    title: 'The Complete Metabolic Course',
    text: 'Learn what your numbers mean and how to move them, one short lesson at a time.',
    price: '{course}',
    button: 'View course',
  },
} as const;

/** The pages the newsletter's emails link to (not drawn: simple pages, user 2026-12-25). */
export const NEWSLETTER_LINKS = {
  confirm: {
    metaTitle: 'Confirm your subscription',
    title: 'Confirm your subscription',
    text: 'Press the button to start getting the Sunday read: one short email a week from Dr. Dieter.',
    button: 'Confirm my subscription',
    doneTitle: 'You’re subscribed',
    doneText: (email: string) => `The Sunday read will go to ${email} every Sunday.`,
  },
  unsubscribe: {
    metaTitle: 'Unsubscribe',
    title: 'Unsubscribe from the Sunday read?',
    text: 'You’ll stop getting our Sunday email. You can sign up again at any time.',
    button: 'Unsubscribe',
    doneTitle: 'You’re unsubscribed',
    doneText: (email: string) => `We won’t send the Sunday read to ${email} again.`,
  },
  invalid: {
    title: 'This link isn’t valid',
    text: 'It may be incomplete. Copy the whole link from the email, or sign up again from the journal.',
  },
  tooMany: 'Too many tries. Please wait a minute and try again.',
  failed: 'We couldn’t do that just now. Please try again.',
  toJournal: 'Read the journal',
} as const;
