import type { InfoCard, TimelineStep } from '../types';

/** Frame 02 hero. */
export const ABOUT_HERO = {
  eyebrow: 'About Reclaim',
  title: 'We help people understand their bodies, not fight them.',
  intro:
    'Reclaim started with a simple idea: most people struggling with weight are not lazy or weak. Their metabolism is sending signals no one has explained to them.',
  assessmentCta: 'Take the free assessment',
  physicianCta: 'Meet Dr. Dieter',
  doctorName: 'Dr. Dieter Wefuan, MD',
  doctorRole: 'Founder · Dual board-certified',
  doctorImageAlt: 'Dr. Dieter Wefuan in navy Reclaim scrubs, arms folded, smiling',
  groupImageAlt: 'Three friends laughing together outdoors in the sun',
} as const;

export const ABOUT_VALUES = {
  eyebrow: 'What we believe',
  title: 'Three things guide everything we do.',
  cards: [
    {
      id: 'explain',
      title: 'Explain before we prescribe',
      description:
        'You should understand your body. Every plan starts with why, in plain language.',
    },
    {
      id: 'people',
      title: 'People, not numbers',
      description: 'Your life, family and culture shape what will work. We build around them.',
    },
    {
      id: 'small-steps',
      title: 'Small steps that last',
      description: 'One habit at a time, checked every week, beats a big change that fades.',
    },
  ] as const satisfies readonly InfoCard[],
} as const;

export const ABOUT_STORY = {
  eyebrow: 'My story',
  title: 'I understand because',
  titleAccent: "I've been there.",
  imageAlt:
    'Dr. Dieter in 2019, in April 2025 and in June 2025, getting visibly slimmer in each photo',
  imageCaption: 'Dr. Dieter, 2019 to 2025',
  imageNote: 'Personal photos · individual results vary',
  quote: "The biggest transformation wasn't what happened on the scale. It was what happened in my",
  quoteAccent: 'understanding.',
  quoteBody:
    'I realized that I had spent years fighting my body without fully understanding why it was fighting back. That experience changed the direction of my work as a physician.',
} as const;

export const ABOUT_TIMELINE: readonly TimelineStep[] = [
  {
    id: '2019',
    when: '2019',
    title: 'The heaviest I had ever been.',
    description:
      '220 pounds. Early prediabetes, a protruding belly, and a sweet tooth and cravings almost every day. I knew medicine, but I was still struggling with my own health.',
    tags: ['220 lb', 'Early prediabetes'],
  },
  {
    id: 'extremes',
    when: 'The extreme months',
    title: 'I went to extremes. It looked like success.',
    description:
      "Extreme dieting and intense exercise for about six months. I lost 50 pounds, but I couldn't sustain the way I had gotten there.",
    tags: ['−50 lb', 'Not sustainable'],
  },
  {
    id: 'april-2025',
    when: 'April 2025',
    title: 'I was lighter, but I was still stuck.',
    description:
      'The cravings were still there. Poor sleep, low energy, digestive trouble. I started accepting it as my new normal: maybe this is just where my weight is going to stay.',
    tags: [],
  },
  {
    id: 'june-2025',
    when: 'June 2025',
    title: 'I stopped trying harder, and started understanding.',
    description:
      'In two months, another 14 pounds and, for the first time, my ideal body-weight range. My prediabetes reversed. Cravings improved, sleep and energy came back.',
    tags: ['−14 lb more', 'Prediabetes reversed'],
    isHighlighted: true,
  },
];

export const ABOUT_PHYSICIAN = {
  eyebrow: 'Meet your physician',
  title: 'Dr. Dieter Wefuan, MD',
  description:
    'A dual board-certified physician in internal medicine and pediatrics with 16+ years in medicine, based in Fort Worth, Texas. Known as The Stubborn Weight Doctor, Dr. Dieter leads every live group coaching session.',
  credentials: [
    'Dual board-certified: internal medicine & pediatrics',
    '16+ years in medicine · Fort Worth, Texas',
    'Leads weekly live group coaching',
  ],
  imageAlt: 'Dr. Dieter Wefuan in navy Reclaim scrubs, arms folded, smiling',
} as const;

export const ABOUT_HOW_WE_WORK = {
  eyebrow: 'How we work',
  title: 'Safe, private and led by a doctor.',
  cards: [
    {
      id: 'physician-led',
      title: 'Physician-led',
      description: 'Dr. Dieter leads every group coaching session.',
    },
    {
      id: 'evidence-based',
      title: 'Evidence-based',
      description: 'Evidence graded honestly, including where it does not hold up.',
    },
    {
      id: 'education',
      title: 'Education, not diagnosis',
      description: 'Coaching that works alongside your own doctor, never instead of them.',
    },
    {
      id: 'small-groups',
      title: 'Small groups',
      description: 'Cohorts capped at 15, so coaching stays useful.',
    },
  ] as const satisfies readonly InfoCard[],
} as const;

export const ABOUT_CTA = {
  title: 'Ready to understand your body?',
  assessmentCta: 'Take the free assessment',
  contactCta: 'Contact us',
} as const;

/** The physician section's id: "Meet Dr. Dieter" and the footer's "Our physician" jump to it. */
export const PHYSICIAN_SECTION_ID = 'physician';
