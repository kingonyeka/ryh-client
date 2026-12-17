import type { BadgeTone } from '@/components/ui/Badge';

/** The API's areas of a plan; "other" shows no chip. */
export const PLAN_AREAS: Record<string, { label: string; tone: BadgeTone }> = {
  nutrition: { label: 'Nutrition', tone: 'info' },
  activity: { label: 'Movement', tone: 'info' },
  sleep: { label: 'Sleep', tone: 'info' },
  stress: { label: 'Stress', tone: 'info' },
  medical: { label: 'Medical', tone: 'accent' },
};
