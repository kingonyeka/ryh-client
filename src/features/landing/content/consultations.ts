import { FIT_CONSULTATION_PRICE_CENTS } from './coaching';

/** A1 "Start with a doctor who listens.": the two one-on-one consultations. */
export const CONSULTATIONS_SECTION = {
  eyebrow: 'One-on-one consultations',
  title: 'Start with a doctor who listens.',
  intro:
    'Two ways to meet Dr. Dieter on video. Both begin with your free 2-minute assessment, so the call is about you, not paperwork.',
  priceNote: '· one video call',
} as const;

/** Anchor for the section, so other pages can point at it. */
export const CONSULTATIONS_SECTION_ID = 'consultations';

// TODO(catalogue): the Strategy Session price from the catalogue API once it exists.
export const STRATEGY_SESSION_PRICE_CENTS = 39_700;

export type Consultation = {
  id: 'fit' | 'strategy';
  badge: string;
  title: string;
  priceCents: number;
  description: string;
  includes: readonly string[];
  /** Booking isn't built yet, so the button is "coming soon". */
  action: string;
  note: string;
};

export const CONSULTATIONS: readonly Consultation[] = [
  {
    id: 'fit',
    badge: 'Start here',
    title: '30-min Metabolic Fit Consultation',
    priceCents: FIT_CONSULTATION_PRICE_CENTS,
    description:
      'A focused first call. Dr. Dieter goes through your assessment, names the two or three drivers holding your weight in place, and tells you which path fits you best.',
    includes: [
      'Review of your assessment answers',
      'Your top drivers, explained in plain language',
      'A written next-step plan within 24 hours',
      '$149 credited if you join the 12-week program within 7 days',
    ],
    action: 'Book 30-min call',
    note: 'Most people start here',
  },
  {
    id: 'strategy',
    badge: 'In depth',
    title: '75-min Metabolic Strategy Session',
    priceCents: STRATEGY_SESSION_PRICE_CENTS,
    description:
      'A full review for complex cases: labs, medications, history and everything you have tried. You leave with a 12-week plan built around your life.',
    includes: [
      'Lab and medication review',
      'A personal 12-week plan',
      'A written summary within 48 hours',
      'One follow-up message with Dr. Dieter',
    ],
    action: 'Book 75-min session',
    note: 'Best if you have labs or take medication',
  },
];
