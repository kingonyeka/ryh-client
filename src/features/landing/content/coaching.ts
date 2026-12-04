/** Frame 03: the 12-Week Metabolic Reset page. */

// TODO(catalogue): the Fit Consultation price from the catalogue API once it exists.
export const FIT_CONSULTATION_PRICE_CENTS = 14_900;

export const COACHING_HERO = {
  eyebrow: 'Coaching program',
  title: 'The 12-Week Metabolic Reset',
  intro:
    'Weekly live group coaching with Dr. Dieter, a cohort capped at 12, and a 13-module curriculum built to help you understand and reset your metabolism.',
  tags: ['12 weeks', 'Weekly live coaching', '12 per cohort', 'Course included'],
  consultationCta: 'Book a Fit Consultation',
  imageAlt:
    'A smiling man in a sleeveless top with his arms around two women, outdoors among trees',
  cardEyebrow: 'Next cohort',
  reserveCta: 'Reserve my place',
  creditNote: 'Fit Consultation fee credited within 7 days',
} as const;

export const COACHING_FIT = {
  eyebrow: 'Is it for you?',
  title: 'Built for people who are tired of starting over.',
  forYouTitle: 'This is built for you if',
  forYou: [
    '35 to 65, and stuck for years rather than months',
    'Carrying it around the middle, with blood-sugar warning signs',
    'You already tried the obvious things and they stopped working',
    'You want the mechanism, not another meal plan',
    'You can give it two or three hours a week',
  ],
  elsewhereTitle: 'Look elsewhere if',
  elsewhere: [
    'You need fifteen pounds gone before an event in six weeks',
    'You want a plan you can follow without thinking',
    'You want a prescription and nothing else',
    'You want a promised number on the scale',
    'You are in eating-disorder recovery, where your treating team should guide you instead',
  ],
} as const;

export const COACHING_PLACES = {
  title: '12 places. 12 weeks. One physician.',
  intro:
    'A physician-guided coaching for adults who are tired of fighting stubborn weight without understanding what may be keeping it stuck.',
  steps: [
    {
      title: 'Understand',
      description: 'Learn what may be contributing to your stubborn weight and metabolic patterns.',
    },
    {
      title: 'Reset',
      description:
        'Build healthier rhythms around food, meal timing, movement, muscle, sleep and stress.',
    },
    {
      title: 'Support',
      description: 'Practical tools, tracking and weekly coaching to support the process.',
    },
    {
      title: 'Sustain',
      description: 'Leave with a personal blueprint, a return plan and a 90-day Reclaim Roadmap.',
    },
  ],
  cardTitle: 'Weekly live group coaching',
  cardCaption: 'with Dr. Dieter and a cohort of 12',
  programCta: 'See the 12-week program',
  imageAlt: 'A smiling man with his arms around two friends, outdoors among trees',
} as const;

/** The modules section (built next), which "See the 12-week program" jumps to. */
export const MODULES_SECTION_ID = 'modules';
