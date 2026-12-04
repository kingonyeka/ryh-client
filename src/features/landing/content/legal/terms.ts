import { MARKETING_ROUTES } from '../../constants';
import type { LegalDoc } from '../../types';

import { callout, link, list, p } from './helpers';

// TODO(content): real address. legal@reclaim.example is the frames' placeholder.
const LEGAL_EMAIL = 'legal@reclaim.example';

/** Frame 08. */
export const TERMS_OF_USE: LegalDoc = {
  title: 'Terms of use',
  intro:
    'The agreement between you and Reclaim Your Health when you use our website, portal, consultations, courses and coaching.',
  updated: '2026-12-03',
  sections: [
    {
      id: 'agreeing-to-these-terms',
      title: 'Agreeing to these terms',
      blocks: [
        p(
          'By creating an account or using Reclaim, you agree to these terms, our ',
          link('privacy policy', MARKETING_ROUTES.privacy),
          ' and our ',
          link('medical disclaimer', MARKETING_ROUTES.medicalDisclaimer),
          '. If you do not agree, please do not use the service.',
        ),
      ],
    },
    {
      id: 'who-can-use-reclaim',
      title: 'Who can use Reclaim',
      blocks: [
        p(
          'You must be 18 or older. Consultations are available in the US states where our clinicians are licensed; we confirm this before you book.',
        ),
      ],
    },
    {
      id: 'not-for-emergencies',
      title: 'Not for emergencies',
      blocks: [
        callout(
          'Reclaim is not an emergency service. If you think you are having a medical emergency, call 911 straight away.',
        ),
      ],
    },
    {
      id: 'your-account',
      title: 'Your account',
      blocks: [
        list(
          'Keep your sign-in details private and tell us if you think someone else has used your account.',
          'Give us accurate health information so we can care for you safely.',
          'You are responsible for activity on your account.',
        ),
      ],
    },
    {
      id: 'consultations',
      title: 'Consultations',
      blocks: [
        p(
          'Consultations take place by secure video. You can reschedule or cancel free of charge up to 24 hours before your appointment. Later changes or missed appointments may not be refunded.',
        ),
      ],
    },
    {
      id: 'courses-and-coaching',
      title: 'Courses and coaching',
      blocks: [
        list(
          'Course access lasts as long as your account is active.',
          // TODO(copy): "up to 15" here; every other page says cohorts are capped at 12.
          'Coaching runs in cohorts of up to 15 people over 12 weeks; class times are set when you join.',
          'Be respectful in live classes and cohort chat. Don’t share other members’ details or recordings.',
          'Coaching is group education, not one-to-one medical care.',
        ),
      ],
    },
    {
      id: 'payments-and-refunds',
      title: 'Payments and refunds',
      blocks: [
        list(
          'Prices are shown before you pay and include any taxes due.',
          'Coaching: full refund up to 7 days before your cohort starts.',
          'Courses: refund within 14 days if you have watched fewer than 3 lessons.',
          'Instalment plans continue as agreed if you stop coaching early.',
        ),
      ],
    },
    {
      id: 'third-party-products',
      title: 'Third-party products',
      blocks: [
        p(
          'Our website links to Unicity products. Purchases are made with Unicity under its own terms. Dr. Dieter is an independent Unicity distributor and may earn a commission on these orders.',
        ),
      ],
    },
    {
      id: 'our-content',
      title: 'Our content',
      blocks: [
        p(
          'Lessons, workbooks, videos and tools belong to Reclaim. You may use them for your own health, but not copy, share or sell them.',
        ),
      ],
    },
    {
      id: 'limits-on-our-liability',
      title: 'Limits on our liability',
      blocks: [
        p(
          'We work hard to keep Reclaim accurate and available, but we cannot promise it will always be error-free or uninterrupted. To the extent the law allows, our liability is limited to the amount you paid us in the 12 months before a claim.',
        ),
      ],
    },
    {
      id: 'governing-law-and-changes',
      title: 'Governing law and changes',
      blocks: [
        p(
          'These terms are governed by the laws of Texas. We may update them and will tell you about important changes in advance. Questions? Email ',
          link(LEGAL_EMAIL, `mailto:${LEGAL_EMAIL}`),
          '.',
        ),
      ],
    },
  ],
};
