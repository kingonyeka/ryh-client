import { formatDay } from '@/lib/dates';

import type { Milestone, WeightEntry, WeightSummary } from './schemas';
import { formatChange, fromKg, type WeightUnit } from './units';

/** A loss this size or less since the last entry reads as steady (WJ·02's "nice and steady"). */
const STEADY_KG = 1.5;
const DAYS_FOR_WEEKDAY_ONLY = 6;
const DAY_MS = 24 * 60 * 60 * 1000;

/** WJ·01's milestone cards: done ones, the next to reach, and the rest. */
export type MilestoneState = 'done' | 'next' | 'later';

export function milestoneStates(milestones: readonly Milestone[]) {
  const next = milestones.find((milestone) => !milestone.achievedAt);
  return milestones.map((milestone) => {
    let state: MilestoneState = 'later';
    if (milestone.achievedAt) state = 'done';
    else if (milestone === next) state = 'next';
    return { milestone, state };
  });
}

/** "Mon 7 Dec", "Logged every week", "4.1 kg to go", "3 weeks to go". */
export function milestoneDetail(milestone: Milestone, unit: WeightUnit) {
  if (milestone.achievedAt) {
    return milestone.key === 'six_week_streak'
      ? 'Logged every week'
      : formatDay(milestone.achievedAt);
  }
  if (milestone.remainingWeeks) {
    return milestone.remainingWeeks === 1
      ? '1 week to go'
      : `${milestone.remainingWeeks} weeks to go`;
  }
  if (milestone.remainingKg !== null) {
    return `${fromKg(milestone.remainingKg, unit).toFixed(1)} ${unit} to go`;
  }
  return 'Coming up';
}

/** The weight the next weight milestone is reached at ("Next: 10% down · 94.5 kg"). */
export function nextMilestoneLine(summary: WeightSummary) {
  const next = summary.milestones.find(
    (milestone) => !milestone.achievedAt && milestone.remainingKg !== null,
  );
  if (!next || next.remainingKg === null || !summary.latest) return undefined;
  return { title: next.title, kg: summary.latest.weightKg - next.remainingKg };
}

/** "Mon" within the last six days, else "Mon 28 Dec". */
export function sinceLabel(previousAt: string, at: string) {
  const days = (Date.parse(at) - Date.parse(previousAt)) / DAY_MS;
  const day = formatDay(previousAt);
  return days <= DAYS_FOR_WEEKDAY_ONLY ? (day.split(' ')[0] ?? day) : day;
}

/**
 * The line under the weight as they type (WJ·02): against their last entry, never alarming.
 * Big jumps are left to the API's quick check.
 */
export function liveHint(kg: number, last: WeightEntry, unit: WeightUnit) {
  const change = kg - last.weightKg;
  const amount = `${fromKg(Math.abs(change), unit).toFixed(1)} ${unit}`;
  const day = formatDay(last.takenAt);
  if (fromKg(change, unit) === 0) return { isDown: false, text: `Same as ${day}` };
  if (change < 0) {
    const tone = -change <= STEADY_KG ? ' · nice and steady' : '';
    return { isDown: true, text: `${amount} less than ${day}${tone}` };
  }
  return {
    isDown: false,
    text: `${amount} more than ${day} · the trend matters more than one day`,
  };
}

/** WJ·04's headline: "Logged — 0.7 kg down since Mon". */
export function loggedHeadline(
  entry: WeightEntry,
  previous: WeightEntry | undefined,
  unit: WeightUnit,
) {
  if (!previous || entry.changeKg === null) return 'Logged — your first weigh-in';
  const since = sinceLabel(previous.takenAt, entry.takenAt);
  const amount = `${fromKg(Math.abs(entry.changeKg), unit).toFixed(1)} ${unit}`;
  if (fromKg(entry.changeKg, unit) === 0) return `Logged — the same as ${since}`;
  return `Logged — ${amount} ${entry.changeKg < 0 ? 'down' : 'up'} since ${since}`;
}

/** The change column and chips: "−0.7 kg", or none for the first entry. */
export function changeText(entry: WeightEntry, unit: WeightUnit) {
  return entry.changeKg === null ? undefined : `${formatChange(entry.changeKg, unit)} ${unit}`;
}
