/** Frame 03: the 12-Week Metabolic Reset page. */

export const COACHING_HERO = {
  eyebrow: 'Coaching program',
  title: 'The 12-Week Metabolic Reset',
  intro:
    'Weekly live group coaching with Dr. Dieter, a cohort capped at 12, and a 13-module curriculum built to help you understand and reset your metabolism.',
  tags: ['12 weeks', 'Weekly live coaching', '12 per cohort', 'Course included'],
  /** Under the tags, where the two buttons were (newest fixes: the cohort card has the CTA). */
  coach: {
    name: 'Led by Dr. Dieter Wefuan, MD',
    credentials: 'Dual board-certified · 16+ years in medicine',
    imageAlt: 'Dr. Dieter Wefuan',
  },
  imageAlt:
    'A smiling man in a sleeveless top with his arms around two women, outdoors among trees',
  cardEyebrow: 'Next cohort',
  creditNote: 'Fit Consultation fee credited within 90 days',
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
  programCta: 'View the 12-week program',
  imageAlt: 'A smiling man with his arms around two friends, outdoors among trees',
} as const;

/** The modules section, which "View the 12-week program" jumps to. */
export const MODULES_SECTION_ID = 'modules';

/**
 * Each week opens to its subtitle, core question and central message, word for word from the
 * curriculum sheets (references/week points, 2026-12-22); the frameworks are left out.
 */
export const COACHING_MODULES = {
  eyebrow: "What you'll learn",
  title: 'Twelve modules. Twelve questions.',
  phases: [
    {
      weeks: 'Week 0 onboarding, then 1–4',
      title: 'Understand',
      modules: [
        {
          week: 'W1',
          title: 'The Metabolic Wheel',
          subtitle: 'Understanding the Bigger Picture Behind Stubborn Weight',
          question: 'What could be influencing why my weight and metabolic health feel stuck?',
          message: 'My body is a system – not a single switch.',
        },
        {
          week: 'W2',
          title: 'The Metabolic Bank',
          subtitle: 'How Your Body Stores – and Accesses – Energy',
          question:
            'If I already have energy stored as body fat, why does my body not simply use it?',
          message:
            'The goal is not to force one fuel state. The goal is to support flexible use of incoming and stored energy.',
        },
        {
          week: 'W3',
          title: 'The Metabolic Engine',
          subtitle: 'Muscle, Movement & Metabolic Health',
          question:
            'What if improving metabolism is not only about putting less energy in – but also about building and using the machinery that puts energy to work?',
          message:
            'Movement is not punishment for eating. Do not just lose weight – protect the engine.',
        },
        {
          week: 'W4',
          title: 'Feed the Garden',
          subtitle: 'Your Gut, Your Microbiome & Your Metabolic Health',
          question: 'What kind of environment am I creating inside my gut?',
          message: 'You do not need to memorize bacteria. Learn how to feed the garden.',
        },
      ],
    },
    {
      weeks: 'Weeks 5–8',
      title: 'Reset',
      modules: [
        {
          week: 'W5',
          title: 'The Metabolic Clock',
          subtitle: 'Meal Timing, Eating Rhythm & Intermittent Fasting',
          question:
            'How can the timing of my eating help me work with my body instead of against it?',
          message:
            'The principle matters more than the clock. Longer fasting is not automatically better.',
        },
        {
          week: 'W6',
          title: 'Metabolic Roadblocks',
          subtitle: 'Find the Friction. Remove What You Can.',
          question:
            'What could be quietly working against the progress I am trying so hard to make?',
          message:
            'You are not the roadblock. We are looking for the pattern. The next choice counts.',
        },
        {
          week: 'W7',
          title: 'Build Before You Subtract',
          subtitle: 'Food Quality Without the Diet Mentality',
          question:
            'Instead of constantly asking what I need to stop eating, what if I first learned how to build better food?',
          message:
            'Make your food better before you make your diet smaller. Quality matters; quantity still matters.',
        },
        {
          week: 'W8',
          title: 'Sleep & Stress Reset',
          subtitle: 'Recover Better. Function Better.',
          question:
            'What if one of the things holding back progress is not what I am doing during the day – but how well I am recovering?',
          message: 'Recovery is not wasted time. It is part of the metabolic work.',
        },
      ],
    },
    {
      weeks: 'Weeks 9–12',
      title: 'Sustain',
      modules: [
        {
          week: 'W9',
          title: 'Putting EASING Together',
          subtitle: 'Build Your Personal EASING Blueprint',
          question:
            'Out of everything I have learned, what actually works for me – and how do I put it together?',
          message:
            'You do not need to do everything. You need to consistently do the things that matter.',
        },
        {
          week: 'W10',
          title: 'Breaking Through Stalls',
          subtitle: 'Do Not Panic. Investigate. Adjust.',
          question: 'When progress slows, how do I know what actually needs to change?',
          message: 'A stall is a signal to investigate – not a command to punish yourself.',
        },
        {
          week: 'W11',
          title: 'Life After Reset',
          subtitle: 'Real Life Without Starting Over',
          question: 'How do I live this way when real life does not cooperate?',
          message: 'Protect the foundation – not perfection. I do not start over. I return.',
        },
        {
          week: 'W12',
          title: 'Your Reclaim Roadmap',
          subtitle: 'From Following a Program to Owning Your Plan',
          question:
            'What have I learned about myself – and how will I use it after this program ends?',
          message: 'I do not need to start another reset. I know how to reclaim my health.',
        },
      ],
    },
  ],
} as const;

export const COACHING_WEEK = {
  eyebrow: 'How a week works',
  title: 'Weekly meetings.',
  cards: [
    {
      id: 'live',
      when: 'Live',
      title: 'Group coaching',
      description: 'Live with Dr. Dieter and your cohort: education, questions, accountability.',
    },
    {
      id: 'lesson',
      when: 'Any day',
      title: 'Lesson & visual',
      description: "The week's module, its teaching visual and workbook pages.",
    },
    {
      id: 'experiment',
      when: 'Through the week',
      title: 'Experiment',
      description: 'One small weekly experiment to try in real life.',
    },
    {
      id: 'check-in',
      when: 'End of week',
      title: 'Check-in',
      description: 'Reflection prompts and a progress check-in.',
    },
  ],
} as const;

export const COACHING_COACH = {
  eyebrow: 'Your coach',
  name: 'Dr. Dieter',
  description:
    'Dual board-certified physician, 16+ years in medicine. Leads every live group coaching session.',
  imageAlt: 'Dr. Dieter Wefuan in navy Reclaim scrubs, arms folded, smiling',
} as const;

export const COACHING_QUOTE = {
  rating: 5,
  quote: 'Lost 35lbs, belly fat gone, reversed prediabetes and PCOS.',
  attribution: 'Monica · Program participant',
  disclaimer: 'Individual experiences vary. No specific result is promised.',
} as const;
