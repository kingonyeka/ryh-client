import { daysUntil, formatClock, formatDate, formatDay } from '@/lib/dates';

const YESTERDAY = -1;

const yearOf = (iso: string) => formatDate(iso).slice(-4);

/** "Today", "Yesterday", "Sun 22 Nov", or "22 Nov 2025" from another year. */
export function dayLabel(iso: string, now: Date) {
  const days = daysUntil(iso, now);
  if (days === 0) return 'Today';
  if (days === YESTERDAY) return 'Yesterday';
  return yearOf(iso) === yearOf(now.toISOString()) ? formatDay(iso) : formatDate(iso);
}

/** In the inbox: the time today, the day before that. */
export function whenLabel(iso: string, now: Date) {
  return daysUntil(iso, now) === 0 ? formatClock(iso) : dayLabel(iso, now);
}
