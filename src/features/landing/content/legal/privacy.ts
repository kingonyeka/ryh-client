import { MARKETING_ROUTES } from '../../constants';
import type { LegalDoc } from '../../types';

import { callout, link, list, p } from './helpers';

// TODO(content): real addresses. privacy@reclaim.example is the frames' placeholder.
const PRIVACY_EMAIL = 'privacy@reclaim.example';

/** Frame 07. */
export const PRIVACY_POLICY: LegalDoc = {
  title: 'Privacy policy',
  intro:
    'How Reclaim Your Health collects, uses and protects your information, including the health details you share with us.',
  updated: '2026-12-03',
  sections: [
    {
      id: 'who-we-are',
      title: 'Who we are',
      blocks: [
        p(
          'Reclaim Your Health (“Reclaim”, “we”) is a physician-led metabolic health service led by Dr. Dieter Wefuan, MD, based in Fort Worth, Texas. This policy covers our website, patient portal, consultations, courses and coaching.',
        ),
      ],
    },
    {
      id: 'what-we-collect',
      title: 'What we collect',
      blocks: [
        p('We only collect what we need to care for you and run the service:'),
        list(
          'Account details: your name, email, phone number and password.',
          'Health information you share: assessment answers, weight, blood pressure, lab results, uploads, and notes from your consultations and coaching.',
          'Payment details, which are handled by our payment processor. We never see or store your full card number.',
          'How you use the service: pages visited, lessons watched and device type, so we can keep things working.',
        ),
      ],
    },
    {
      id: 'how-we-use-it',
      title: 'How we use it',
      blocks: [
        list(
          'To provide consultations, courses and coaching, and to build your plan.',
          'To send reminders, receipts and messages from your care team.',
          'To bill you and prevent fraud.',
          'To improve our lessons and tools, using information that no longer identifies you.',
          'To meet our legal and professional duties as healthcare providers.',
        ),
      ],
    },
    {
      id: 'your-health-information',
      title: 'Your health information',
      blocks: [
        p(
          'When we act as your healthcare provider, your health information is protected health information under HIPAA. Our Notice of Privacy Practices explains your rights in detail and is available in your portal.',
        ),
        callout(
          'We never sell your information, and we never use your health information for advertising.',
        ),
      ],
    },
    {
      id: 'who-we-share-it-with',
      title: 'Who we share it with',
      blocks: [
        list(
          'Your care team at Reclaim, only as needed for your care.',
          'Service providers who help us run Reclaim (video calls, secure hosting, email and payments), under written agreements that protect your data.',
          'Other providers or labs, only when you ask us to.',
          'Authorities, only when the law requires it.',
        ),
        p(
          'Product links to Unicity carry our referral code only. We do not share your health information with Unicity.',
        ),
      ],
    },
    {
      id: 'recordings-and-ai-tools',
      title: 'Recordings and AI tools',
      blocks: [
        p(
          'Consultations and live classes may be recorded with your consent so you can watch them again. We may use AI tools to draft transcripts and summaries; a clinician reviews anything clinical before you see it.',
        ),
      ],
    },
    {
      id: 'your-choices-and-rights',
      title: 'Your choices and rights',
      blocks: [
        list(
          'See and download a copy of your information.',
          'Ask us to correct anything that is wrong.',
          'Ask us to delete your account, subject to medical record laws.',
          'Turn off marketing emails at any time.',
        ),
        p(
          'To make a request, email ',
          link(PRIVACY_EMAIL, `mailto:${PRIVACY_EMAIL}`),
          '. We reply within 30 days.',
        ),
      ],
    },
    {
      id: 'security-and-retention',
      title: 'Security and how long we keep data',
      blocks: [
        p(
          'We encrypt data in transit and at rest, limit staff access, and log who views health records. We keep medical records for as long as Texas law requires, and delete other data when it is no longer needed.',
        ),
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies',
      blocks: [
        // TODO(content): there are no cookie settings yet; the client to confirm this wording.
        p(
          'We use essential cookies to keep you signed in, and optional analytics cookies only if you agree. You can change this in the cookie settings at the bottom of any page.',
        ),
      ],
    },
    {
      id: 'changes-and-contact',
      title: 'Changes and contact',
      blocks: [
        p(
          'If we make important changes we will tell you by email or in the portal before they apply. Questions? Email ',
          link(PRIVACY_EMAIL, `mailto:${PRIVACY_EMAIL}`),
          ' or use our ',
          link('contact page', MARKETING_ROUTES.contact),
          '.',
        ),
      ],
    },
  ],
};
