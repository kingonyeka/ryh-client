import type { LegalDoc } from '../../types';

import { callout, list, p } from './helpers';

/** Frame 09. */
export const MEDICAL_DISCLAIMER: LegalDoc = {
  title: 'Medical disclaimer',
  intro:
    'What our assessment, lessons and coaching can and can’t do, and when to speak to a doctor in person.',
  updated: '2026-12-03',
  sections: [
    {
      id: 'education-not-a-diagnosis',
      title: 'Education, not a diagnosis',
      blocks: [
        p(
          'The free assessment, articles, courses and group coaching are for education. They help you understand what may be affecting your weight and metabolism, but they are not a diagnosis.',
        ),
      ],
    },
    {
      id: 'when-we-become-your-doctor',
      title: 'When we become your doctor',
      blocks: [
        p(
          'A doctor-patient relationship starts only when you book and attend a consultation with one of our clinicians. Advice given in a consultation is based on the information you share, so please keep it complete and up to date.',
        ),
      ],
    },
    {
      id: 'emergencies',
      title: 'Emergencies',
      blocks: [
        callout(
          'If you have chest pain, trouble breathing, signs of a stroke or very high or low blood sugar, call 911. If you are struggling with your mental health, call or text 988.',
        ),
      ],
    },
    {
      id: 'check-before-you-change-anything',
      title: 'Check before you change anything',
      blocks: [
        p(
          'Talk to your own doctor before changing your diet, exercise or medication, especially if you:',
        ),
        list(
          'take medicine for diabetes or blood pressure, as eating changes can cause low blood sugar or dizziness;',
          'are pregnant, breastfeeding or planning a pregnancy;',
          'have kidney, liver or heart disease;',
          'have, or have had, an eating disorder.',
        ),
      ],
    },
    {
      id: 'results-vary',
      title: 'Results vary',
      blocks: [
        p(
          'Member stories and numbers on this website are real experiences, but they are not typical or guaranteed. Your results depend on your health, history and circumstances.',
        ),
      ],
    },
    {
      id: 'supplements-and-products',
      title: 'Supplements and products',
      blocks: [
        p(
          'Supplements, including Unicity products, have not been evaluated by the FDA and are not intended to diagnose, treat, cure or prevent any disease. Check with a clinician before starting them, especially if you take other medicines.',
        ),
      ],
    },
    {
      id: 'group-coaching',
      title: 'Group coaching',
      blocks: [
        p(
          'Live classes and cohort chat are shared spaces. Answers given there are general and may not fit your situation; book a consultation for advice about your own health.',
        ),
      ],
    },
    {
      id: 'questions',
      title: 'Questions',
      blocks: [
        p(
          'If you are unsure whether something on Reclaim is right for you, contact our care team before acting on it.',
        ),
      ],
    },
  ],
};
