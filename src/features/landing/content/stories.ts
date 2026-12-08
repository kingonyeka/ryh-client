import storiesKimImage from '@/assets/marketing/stories/kim.jpg';
import storiesMarkusImage from '@/assets/marketing/stories/markus.jpg';
import storiesMonicaImage from '@/assets/marketing/stories/monica.jpg';

import type { MemberStory } from '../types';

/** A1 "Member stories" section. */
export const STORIES_SECTION = {
  eyebrow: 'Member stories',
  title: 'Real people. Real lives.',
} as const;

/** How long each story leads the row before the next one, where they don't all fit. */
export const STORY_INTERVAL_MS = 6000;

// Real members' stories and photos, cleared by the client for the site.
export const MEMBER_STORIES: readonly MemberStory[] = [
  {
    quote: 'My blood pressure was normal and my A1c went from 7.4 to 5.9.',
    name: 'Kim · Nashville, Michigan',
    role: 'Program participant',
    image: {
      src: storiesKimImage,
      alt: 'Kim before and after the program, smiling in two selfies side by side',
    },
  },
  {
    quote: 'Lost 35lbs, belly fat gone, reversed prediabetes and PCOS.',
    name: 'Monica',
    role: 'Program participant',
    image: {
      src: storiesMonicaImage,
      alt: 'Monica before and after the program, in a red dress and then a cream dress',
    },
  },
  {
    quote:
      'Diagnosed with diabetes at 18. Now down over 100 pounds and off both insulin and metformin.',
    name: 'Markus',
    role: 'Program participant',
    image: {
      src: storiesMarkusImage,
      alt: 'Markus before and after the program: outdoors in a checked shirt, then speaking at a lectern',
    },
  },
];
