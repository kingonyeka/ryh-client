import type { BillingRecord, PaymentMethod } from '../types';

// PY·01's rows. TODO(commerce): replace with the billing history endpoint when it exists.
const VISA: PaymentMethod = { brand: 'Visa', last4: '4242' };
const HSA: PaymentMethod = { brand: 'HSA', last4: '1881' };
const LOCATION = 'New York, NY 10001';

const RESET_LINES = [
  {
    title: '12-Week Metabolic Reset',
    description: '46 lessons, 12 quizzes, weekly habits and 3 check-ins with Dr. Dieter',
    amountCents: 149_700,
  },
  { title: 'Consultation credit · Fit Consultation, 22 Nov', amountCents: -14_900 },
];

export const BILLING_FIXTURES: BillingRecord[] = [
  {
    id: 'bill-5',
    chargedAt: '2026-12-17T15:00:00.000Z',
    title: 'Week 4 check-in',
    description: 'Included in your program',
    method: null,
    amountCents: 0,
    currency: 'USD',
    status: 'included',
  },
  {
    id: 'bill-4',
    chargedAt: '2026-12-14T16:12:00.000Z',
    title: 'Metabolic Masterclass',
    description: 'Course · on demand',
    method: VISA,
    amountCents: 9_700,
    currency: 'USD',
    status: 'paid',
    receipt: {
      number: 'RYH-R-10511',
      orderNumber: 'ORD-58377',
      billedToLocation: LOCATION,
      lines: [
        {
          title: 'Metabolic Masterclass',
          description: 'On-demand course with lifetime access',
          amountCents: 9_700,
        },
      ],
      subtotalCents: 9_700,
      taxCents: 0,
      totalCents: 9_700,
      isHsaEligible: false,
    },
  },
  {
    id: 'bill-3',
    chargedAt: '2026-12-01T14:41:00.000Z',
    title: '12-Week Metabolic Reset',
    description: '$1,497.00 less $149 consultation credit',
    method: VISA,
    amountCents: 134_800,
    currency: 'USD',
    status: 'paid',
    receipt: {
      number: 'RYH-R-10482',
      orderNumber: 'ORD-58213',
      billedToLocation: LOCATION,
      lines: RESET_LINES,
      subtotalCents: 134_800,
      taxCents: 0,
      totalCents: 134_800,
      isHsaEligible: true,
    },
  },
  {
    id: 'bill-2',
    chargedAt: '2026-12-01T14:38:00.000Z',
    title: '12-Week Metabolic Reset',
    description: 'Card declined by your bank, retried with Visa •4242',
    method: HSA,
    amountCents: 134_800,
    currency: 'USD',
    status: 'failed',
    receipt: {
      number: 'RYH-R-10481',
      orderNumber: 'ORD-58213',
      billedToLocation: LOCATION,
      lines: RESET_LINES,
      subtotalCents: 134_800,
      taxCents: 0,
      totalCents: 134_800,
      isHsaEligible: true,
      declineReason:
        "Your bank declined this card, so you weren't charged. The payment went through on Visa •4242.",
    },
  },
  {
    id: 'bill-1',
    chargedAt: '2026-11-22T17:05:00.000Z',
    title: 'Metabolic Reset Fit Consultation',
    description: '30-min video consultation',
    method: VISA,
    amountCents: 14_900,
    currency: 'USD',
    status: 'paid',
    receipt: {
      number: 'RYH-R-10377',
      orderNumber: 'ORD-57902',
      billedToLocation: LOCATION,
      lines: [
        {
          title: 'Metabolic Reset Fit Consultation',
          description: '30-min video consultation with Dr. Dieter',
          amountCents: 14_900,
        },
      ],
      subtotalCents: 14_900,
      taxCents: 0,
      totalCents: 14_900,
      isHsaEligible: true,
    },
  },
];
