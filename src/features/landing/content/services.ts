import { formatMoney } from '@/lib/format-money';

import { formatCohortFullPrice, formatCohortMonth } from '../cohort-format';
import { bookConsultationHref, MARKETING_ROUTES } from '../constants';
import type { Cohort } from '../types';

import { CONSULTATIONS } from './consultations';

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
  price: string;
  priceNote: string;
  action: string;
  href: string;
};

const usd = (cents: number) => formatMoney(cents, 'USD', { isTrimmingWholeAmounts: true });

function consultationPrice(id: 'fit' | 'strategy') {
  const consultation = CONSULTATIONS.find((item) => item.id === id);
  return consultation ? usd(consultation.priceCents) : '';
}

/** The three services, with the prices used everywhere else and the next cohort's month. */
export function getServices(cohort: Cohort): readonly Service[] {
  const instalment = formatMoney(cohort.instalmentCents, cohort.currency, {
    isTrimmingWholeAmounts: true,
  });

  return [
    {
      id: 'fit',
      title: '30-min Fit Consultation',
      meta: '30 minutes · Video call',
      description:
        'A focused first call. Find out why your weight is stuck and whether Reclaim is right for you.',
      price: consultationPrice('fit'),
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
      price: consultationPrice('strategy'),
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
      price: formatCohortFullPrice(cohort),
      priceNote: `or ${cohort.instalments} × ${instalment}`,
      action: 'See the program',
      href: MARKETING_ROUTES.coaching,
    },
  ];
}
