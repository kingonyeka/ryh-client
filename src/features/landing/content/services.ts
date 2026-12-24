import { withFrom } from '@/lib/next-path';

import { formatCohortMonth } from '../cohort-format';
import { bookConsultationHref, CTA_ROUTES, MARKETING_ROUTES } from '../constants';
import type { Cohort } from '../types';

/** WEB·S1: the header's Services menu. */
export const SERVICES_MENU = {
  eyebrow: 'Our services',
  intro: 'Three ways to work with Dr. Dieter, from a first call to full coaching.',
  help: {
    title: 'Not sure which one fits?',
    body: 'Answer 6 quick questions. We’ll recommend the right starting point for you, free.',
    cta: 'Take the free assessment',
    ledBy: 'Every service is led by Dr. Dieter Wefuan, MD',
  },
  facts: {
    video: 'All consultations are online, by secure video',
    time: 'Pick a time that suits you',
  },
  contact: 'Questions? Contact the care team',
} as const;

export type Service = {
  id: 'fit' | 'strategy' | 'program';
  title: string;
  meta: string;
  description: string;
  badge?: string;
  /** With price names to fill in, e.g. "{fit}" (PriceText), as in `priceNote`. */
  price: string;
  priceNote: string;
  /** The link under the price: straight to booking or checkout. */
  action: string;
  href: string;
  /** A link above the price to read more first ("See the program"). */
  more?: { label: string; href: string };
};

/**
 * The three services, with the prices used everywhere else and the next cohort's month. `from`
 * is the page the menu is open on, so the program's Back returns there.
 */
export function getServices(cohort: Cohort, from?: string): readonly Service[] {
  return [
    {
      id: 'fit',
      title: '30-min Fit Consultation',
      meta: '30 minutes · Video call',
      description:
        'A focused first call. Find out why your weight is stuck and whether Reclaim is right for you.',
      price: '{fit}',
      priceNote: 'one call',
      action: 'Book a 30-min call',
      href: bookConsultationHref('fit'),
    },
    {
      id: 'strategy',
      title: '75-min Strategy Session',
      meta: '75 minutes · Video call + written plan',
      description:
        'A deep review of your history, labs and habits. You leave with a written plan to follow.',
      badge: 'Most booked',
      price: '{strategy}',
      priceNote: 'one session',
      action: 'Book a 75-min session',
      href: bookConsultationHref('strategy'),
    },
    {
      id: 'program',
      title: '12-Week Metabolic Reset',
      meta: '12 weeks · Live group coaching',
      description:
        'Live group coaching with Dr. Dieter, weekly check-ins and the full course library included.',
      badge: `${formatCohortMonth(cohort)} cohort`,
      price: '{program}',
      priceNote: `or ${cohort.instalments} × {programInstalment}`,
      // Like the consultations, the link under the price starts checkout (newest fixes).
      more: { label: 'See the program', href: MARKETING_ROUTES.coaching },
      action: 'Join the program',
      href: withFrom(CTA_ROUTES.program, from),
    },
  ];
}
