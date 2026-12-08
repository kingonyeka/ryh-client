import driversBellyFatImage from '@/assets/marketing/drivers/belly-fat.jpg';
import driversBloodSugarImage from '@/assets/marketing/drivers/blood-sugar.jpg';
import driversHungerImage from '@/assets/marketing/drivers/hunger.jpg';
import driversLifeStageImage from '@/assets/marketing/drivers/life-stage.jpg';
import driversMuscleImage from '@/assets/marketing/drivers/muscle.jpg';
import driversSleepImage from '@/assets/marketing/drivers/sleep.jpg';

import type { Driver } from '../types';

/** How long each driver shows before the explorer moves on by itself (user). */
export const DRIVER_INTERVAL_MS = 6000;

/** A1 "Why weight gets stuck" header. */
export const DRIVERS_SECTION = {
  eyebrow: 'Why weight gets stuck',
  title: 'Six things that decide your weight.',
  intro:
    'Calories matter, but they are not the whole story. These six drivers decide how your body uses what you eat, and most people have two or three working together.',
  assessmentCta: 'Check if this is you',
  assessmentNote: '2-minute free assessment',
} as const;

// TODO(content): 2× photos. The supplied files are 400×500, the size they show at on desktop.
export const DRIVERS: readonly Driver[] = [
  {
    id: 'blood-sugar',
    title: 'Blood sugar & insulin',
    shortName: 'Blood sugar',
    description:
      'Insulin moves sugar from your blood into your cells. When it stays high for hours after meals, your body switches into storage mode and holds on to fat, even when you eat less.',
    signs: [
      'Tired or foggy after lunch',
      'Cravings for sweet things',
      'Weight settling at the waist',
    ],
    helps: [
      'Protein first at each meal',
      'A 10-minute walk after eating',
      'Earlier, lighter dinners',
    ],
    relatedIds: ['belly-fat', 'hunger'],
    image: {
      src: driversBloodSugarImage,
      alt: 'A woman sitting on her bed checking her blood sugar with a finger-prick test',
    },
  },
  {
    id: 'belly-fat',
    title: 'Belly & visceral fat',
    shortName: 'Belly fat',
    description:
      'Fat stored around your organs is more active than fat elsewhere. It sends out signals that raise blood sugar and inflammation, so once it builds up it tends to grow on itself.',
    signs: [
      'Waist growing faster than weight',
      'Clothes tighter at the middle',
      'Blood pressure creeping up',
    ],
    helps: [
      'Strength work twice a week',
      'Fewer refined carbs in the evening',
      'Seven or more hours of sleep',
    ],
    relatedIds: ['blood-sugar', 'life-stage'],
    image: {
      src: driversBellyFatImage,
      alt: 'Someone measuring their waist with a tape measure',
    },
  },
  {
    id: 'hunger',
    title: 'Hunger & cravings',
    shortName: 'Hunger & cravings',
    description:
      'Hormones like leptin and ghrelin tell you when you have had enough. When they are out of balance, you are not short on willpower; your biology is pushing back.',
    signs: ['Hungry soon after eating', 'Snacking in the evening', 'A strong pull to sweets'],
    helps: ['Protein and fibre at breakfast', 'Regular meal times', 'Fewer ultra-processed snacks'],
    relatedIds: ['blood-sugar', 'belly-fat'],
    image: {
      src: driversHungerImage,
      alt: 'A woman eating a snack in front of the open fridge at night',
    },
  },
  {
    id: 'sleep',
    title: 'Sleep & stress',
    shortName: 'Sleep & stress',
    description:
      'Short sleep and constant stress raise cortisol. That pushes blood sugar and appetite up the next day, which is why a bad night often ends in a bad food day.',
    signs: ['Waking up tired', 'Craving sugar and caffeine', 'Wired at night, flat by day'],
    helps: [
      'The same bedtime most nights',
      'Screens off 30 minutes before bed',
      'A short daily wind-down',
    ],
    relatedIds: ['hunger', 'blood-sugar'],
    image: {
      src: driversSleepImage,
      alt: 'A woman asleep next to a glowing sunrise alarm clock',
    },
  },
  {
    id: 'muscle',
    title: 'Muscle & movement',
    shortName: 'Muscle & movement',
    description:
      'Muscle is where most of the sugar from a meal goes. With less muscle, more sugar stays in your blood and your body burns less energy at rest.',
    signs: [
      'Feeling weaker than before',
      'Stairs feeling harder',
      'Weight up while strength goes down',
    ],
    helps: [
      'Two short strength sessions a week',
      'A walk after your biggest meal',
      'Enough protein to rebuild',
    ],
    relatedIds: ['blood-sugar', 'belly-fat'],
    image: {
      src: driversMuscleImage,
      alt: 'An older woman sitting on a yoga mat at home, lifting light dumbbells',
    },
  },
  {
    id: 'life-stage',
    title: 'Life stage & hormones',
    shortName: 'Life stage',
    description:
      'Perimenopause, menopause, lower testosterone and thyroid changes shift where you store fat and how you use energy, often with no change in what you eat.',
    signs: [
      'Weight changing with no new habits',
      'Hot flushes or broken sleep',
      'Fat moving to the middle',
    ],
    helps: [
      'Checking hormones and thyroid',
      'Strength and protein to protect muscle',
      'A plan that fits your life stage',
    ],
    relatedIds: ['sleep', 'belly-fat'],
    image: {
      src: driversLifeStageImage,
      alt: 'A smiling woman with short grey hair outdoors',
    },
  },
];
