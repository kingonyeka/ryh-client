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
