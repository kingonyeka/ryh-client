import type { FaqEntry } from '../types';

/** The FAQ block's heading, shared by the landing and coaching pages. */
export const FAQ_SECTION = {
  title: "Questions? We've got answers.",
  intro:
    'Still unsure? Book a 30-minute Fit Consultation. The {fit} is credited if you enroll within 90 days.',
} as const;

// TODO(copy): answers 2–4 are drafts for the client to approve. The supplied answers belonged to
// other questions (consultation length, AI notes, rescheduling).
export const LANDING_FAQ: readonly FaqEntry[] = [
  {
    id: 'diagnosis',
    question: 'Is this a diagnosis?',
    answer:
      'No. The assessment is an educational metabolic-weight profile, not a medical evaluation. Any diagnosis comes from a clinician who has examined you and reviewed your labs.',
  },
  {
    id: 'medication',
    question: 'Will this replace my medication?',
    answer:
      'No. Reclaim works alongside the care you already have. Never stop or change a medication without talking to the doctor who prescribed it.',
  },
  {
    id: 'nutraceuticals',
    question: 'Do I have to buy nutraceuticals?',
    answer:
      'No. Supplements are always optional. Dr. Dieter may suggest some, and you decide whether they are right for you.',
  },
  {
    id: 'insurance',
    question: 'Does insurance cover this?',
    answer:
      'It depends on your plan, so please check with your insurer. Your receipts are always available in your portal.',
  },
];

// TODO(copy): answers 2–5 are drafts for the client to approve, written only from what the site
// already says (the course is included; the fee is credited within 90 days).
export const COACHING_FAQ: readonly FaqEntry[] = [
  {
    id: 'results',
    question: 'What results should I expect?',
    answer:
      'Results vary with your starting point, your consistency and your biology. The goal is meaningful progress, a clearer understanding of your body, and tools you keep using after the 12 weeks.',
  },
  {
    id: 'medication',
    question: 'Will this replace my medication?',
    answer:
      'No. The coaching works alongside the care you already have. Never stop or change a medication without talking to the doctor who prescribed it.',
  },
  {
    id: 'course-included',
    question: 'Is the Complete Course really included?',
    answer:
      'Yes. Joining the coaching gives you The Complete Metabolic Course, all 55 lessons, at no extra cost.',
  },
  {
    id: 'fit-consultation-credit',
    question: 'Is the Fit Consultation fee credited?',
    answer:
      'Yes. If you join the coaching within 90 days of your Fit Consultation, the {fit} comes off the price.',
  },
  {
    id: 'insurance',
    question: 'Does insurance cover this?',
    answer:
      'It depends on your plan, so please check with your insurer. Your receipts are always available in your portal.',
  },
];
