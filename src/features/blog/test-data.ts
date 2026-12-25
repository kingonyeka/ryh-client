import type { Post, PostList, PostSummary } from './schemas';

// Shaped like ryh-api's answers (BlogService.publicSummary / publicList / publicPost).

const DIETER = {
  id: 'author-dieter',
  slug: 'dr-dieter-wefuan',
  name: 'Dr. Dieter Wefuan',
  credentials: null,
  displayName: 'Dr. Dieter Wefuan',
  title: 'Physician and founder of Reclaim Your Health',
  avatarUrl: null,
};

/** A post in a list (GET /v1/blog/posts). */
export function makePostSummary(overrides: Partial<PostSummary> = {}): PostSummary {
  return {
    slug: 'insulin-resistance-in-plain-words',
    title: 'Insulin resistance, in plain words',
    subtitle: 'What is going on, and three things you can try this week.',
    category: 'Blood sugar',
    tags: ['Blood sugar'],
    authorName: 'Dr. Dieter Wefuan',
    author: DIETER,
    coverImageUrl: null,
    publishedAt: '2026-12-10T09:00:00.000Z',
    reviewedAt: null,
    readMinutes: 7,
    ...overrides,
  };
}

/** GET /v1/blog/posts: one page. */
export function makePostList(overrides: Partial<PostList> = {}): PostList {
  return {
    total: 3,
    categoryCounts: [
      { name: 'Blood sugar', count: 2 },
      { name: 'Food', count: 1 },
    ],
    featured: null,
    startHere: [],
    posts: [
      makePostSummary({
        slug: 'why-cravings-hit-after-dinner',
        title: 'Why cravings hit after dinner',
      }),
      makePostSummary(),
      makePostSummary({
        slug: '5-breakfasts-that-keep-you-full',
        title: '5 breakfasts that keep you full until lunch',
        category: 'Food',
        authorName: 'Jess Moreno, RD',
        author: null,
      }),
    ],
    ...overrides,
  };
}

/** BL4·02's article as Markdown. */
export const A1C_BODY = [
  '## Key takeaways',
  '- A1c shows your average blood sugar over the last 2 to 3 months.\n- Below 5.7% is in the normal range.',
  '## What A1c measures',
  'Sugar in your blood sticks to your red blood cells.',
  '## What the numbers mean',
  '| A1c | What it means |\n| --- | --- |\n| Below 5.7% | Normal range |\n| 6.5% or higher | Diabetes range |',
  '> “Don’t chase one number.”\n> — Dr. Dieter Wefuan',
  '[[ask-chelsea]]',
  '## Questions for your doctor',
  '- What is my A1c, and how has it changed?\n- When should I test again?',
  '1. Book a check-up\n2. Bring your results',
  '### Before your visit',
].join('\n\n');

/** GET /v1/blog/posts/:slug. */
export function makePost(overrides: Partial<Post> = {}): Post {
  return {
    ...makePostSummary({
      slug: 'how-to-read-your-a1c-result',
      title: 'How to read your A1c result',
      subtitle:
        'What the number means, why it moves slowly, and what to ask at your next check-up.',
      tags: ['A1c', 'Lab results'],
      reviewedAt: '2026-12-14T09:00:00.000Z',
      readMinutes: 8,
    }),
    author: {
      ...DIETER,
      bio: 'Physician and founder of Reclaim Your Health.',
    },
    body: A1C_BODY,
    seo: { title: 'How to read your A1c result', description: 'Plain answers about A1c.' },
    askChelsea: {
      prompt: 'Got your own A1c result?',
      questions: ['What is a normal A1c?', 'Can food help my A1c?'],
    },
    relatedCourseSlug: 'blood-sugar-basics',
    related: [makePostSummary()],
    ...overrides,
  };
}
