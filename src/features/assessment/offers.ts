import { withFrom } from '@/lib/next-path';

import { PROFILE_HREF } from './questions';

// What the profile says about each product it can recommend (P2·10A/B/C). The API sends the
// title, blurb and reasons; the rest is the frames' copy, keyed by the commerce slug.

export const COURSES_HREF = '/courses';
/** "Enroll in the Reset": its Back returns to the profile. */
export const ENROLL_HREF = withFrom('/enroll/cohort', PROFILE_HREF);
export const MASTERCLASS_SLUG = 'metabolism-masterclass';
export const RESET_SLUG = '12-week-reset';

export type OfferIcon = 'consultation' | 'course';

const bookTime = (type: 'fit' | 'strategy') => `/book/time?type=${type}&from=profile`;

type PrimaryCopy = {
  heading: string;
  chips: readonly string[];
  cta: { label: string; href: string };
};

const PRIMARY: Record<string, PrimaryCopy> = {
  'fit-consultation': {
    heading: 'Start with a 30-minute Fit Consultation',
    chips: ['30 min', 'Video call with Dr. Dieter', 'Your profile reviewed first'],
    cta: { label: 'Choose a time', href: bookTime('fit') },
  },
  'strategy-consultation': {
    heading: 'Start with a 75-minute Strategy Consultation',
    chips: ['75 min', 'Video call with Dr. Dieter', 'Written personal plan'],
    cta: { label: 'Choose a time', href: bookTime('strategy') },
  },
  'complete-course': {
    heading: 'Start with the Complete Course',
    chips: ['Self-paced', '13 modules', 'Video and reading'],
    cta: { label: 'Start the course', href: COURSES_HREF },
  },
};

/** The recommended product's heading, chips and button; a plain fallback for any other. */
export function primaryCopy(slug: string, title: string, kind: string): PrimaryCopy {
  return (
    PRIMARY[slug] ?? {
      heading: `Start with the ${title}`,
      chips: [],
      cta:
        kind === 'program'
          ? { label: 'Enroll in the Reset', href: ENROLL_HREF }
          : { label: 'Find out more', href: COURSES_HREF },
    }
  );
}

type AlternativeCopy = {
  icon: OfferIcon;
  eyebrow: string;
  /** The first chip; the price follows it. */
  format: string;
  description: string;
  bestIf: string;
  cta: { label: string; href: string };
  /** "Or start with the $97 Masterclass" under the course. */
  showsMasterclass?: boolean;
};

const STRATEGY_ALTERNATIVE: AlternativeCopy = {
  icon: 'consultation',
  eyebrow: 'Another consultation',
  format: '75 min',
  description:
    "A longer one-to-one review with a written personal plan. Best if you'd rather not join a group program.",
  bestIf: 'Best if you want a full personal plan',
  cta: { label: 'Book 75-min consultation', href: bookTime('strategy') },
};

const COURSE_ALTERNATIVE: AlternativeCopy = {
  icon: 'course',
  eyebrow: 'Learn at your own pace',
  format: 'Self-paced',
  description:
    'All 13 modules on video and reading, on your schedule. Free if you later enroll in the 12-week Reset.',
  bestIf: 'Best if you want to learn before you commit',
  cta: { label: 'Explore the course', href: COURSES_HREF },
  showsMasterclass: true,
};

// The Fit Consultation reads differently next to each recommendation (P2·10B vs P2·10C).
const FIT_ALTERNATIVE: Record<string, AlternativeCopy> = {
  'strategy-consultation': {
    icon: 'consultation',
    eyebrow: 'Shorter consultation',
    format: '30 min',
    description:
      'A shorter call to check whether the 12-week Reset fits you. Your profile is reviewed first.',
    bestIf: 'Best if you mainly want to talk about the program',
    cta: { label: 'Book 30-min consultation', href: bookTime('fit') },
  },
  'complete-course': {
    icon: 'consultation',
    eyebrow: 'Talk it through',
    format: '30 min',
    description:
      "Prefer a doctor's view first? A 30-minute video call with Dr. Dieter. Your profile is reviewed first.",
    bestIf: "Best if you'd like to ask questions before you start",
    cta: { label: 'Book 30-min consultation', href: bookTime('fit') },
  },
};

const MASTERCLASS_ALTERNATIVE: AlternativeCopy = {
  icon: 'course',
  eyebrow: 'Start small',
  format: 'On demand',
  description:
    'One recorded session on the core method, with a workbook. A low-cost way to see if the approach suits you.',
  bestIf: 'Best if you want a taste before the full course',
  cta: { label: 'Watch the Masterclass', href: COURSES_HREF },
};

/** An alternative's card copy, given what's recommended first. */
export function alternativeCopy(
  slug: string,
  primarySlug: string,
  fallback: { kind: string; blurb: string },
): AlternativeCopy {
  if (slug === 'strategy-consultation') return STRATEGY_ALTERNATIVE;
  if (slug === 'complete-course') return COURSE_ALTERNATIVE;
  if (slug === MASTERCLASS_SLUG) return MASTERCLASS_ALTERNATIVE;
  const fit = slug === 'fit-consultation' ? FIT_ALTERNATIVE[primarySlug] : undefined;
  if (fit) return fit;
  const isConsultation = fallback.kind === 'consultation';
  return {
    icon: isConsultation ? 'consultation' : 'course',
    eyebrow: isConsultation ? 'Another consultation' : 'Learn at your own pace',
    format: isConsultation ? '30 min' : 'Self-paced',
    description: fallback.blurb,
    bestIf: '',
    cta: isConsultation
      ? { label: 'Book a consultation', href: bookTime('fit') }
      : { label: 'Explore the course', href: COURSES_HREF },
  };
}
