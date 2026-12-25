import { fromKg, type WeightUnit } from './units';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const DAYS_PER_WEEK = 7;
const MONDAY = 1;
/** Gridlines every 5 kg, or every 10 lb. */
const TICK_STEP: Record<WeightUnit, number> = { kg: 5, lb: 10 };
/** More week labels than this and only every other one (or every third…) is shown. */
const MAX_WEEK_LABELS = 8;

export type ChartPoint = { at: number; kg: number };

export type WeekTick = { at: number; label: string; isStart: boolean };

/** The Monday on or after a moment (weeks start on Monday, as the API's streak does). */
function mondayOnOrAfter(at: number) {
  const date = new Date(at);
  const shift = (MONDAY - date.getDay() + DAYS_PER_WEEK) % DAYS_PER_WEEK;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + shift).getTime();
}

/**
 * "Start", then W1 (the first Monday after it), W2…, up to the last point; thinned to
 * `maxLabels` (fewer on a narrow chart), always keeping the last.
 */
export function weekTicks(startAt: number, endAt: number, maxLabels = MAX_WEEK_LABELS): WeekTick[] {
  const ticks: WeekTick[] = [{ at: startAt, label: 'Start', isStart: true }];
  for (let at = mondayOnOrAfter(startAt + 1), week = 1; at <= endAt; at += WEEK_MS, week += 1) {
    ticks.push({ at, label: `W${week}`, isStart: false });
  }
  const every = Math.ceil(ticks.length / Math.max(2, maxLabels));
  const last = ticks.length - 1;
  return ticks.filter((_, index) => index % every === 0 || index === last);
}

export type ChartScale = {
  /** Gridline values, in the member's unit, top first. */
  ticks: number[];
  /** 0 (top) to 1 (bottom) for a kg value. */
  y: (kg: number) => number;
  /** The same for a value already in the member's unit (a gridline). */
  yOfTick: (value: number) => number;
  /** 0 (left) to 1 (right) for a moment. */
  x: (at: number) => number;
};

type ScaleInput = {
  points: readonly ChartPoint[];
  /** Lines that must fit too: the goal, the next milestone. */
  linesKg: readonly number[];
  unit: WeightUnit;
};

/** The y range snaps to whole gridlines around every point and line; x runs first to last point. */
export function chartScale({ points, linesKg, unit }: ScaleInput): ChartScale {
  const step = TICK_STEP[unit];
  const values = [...points.map((point) => point.kg), ...linesKg].map((kg) => fromKg(kg, unit));
  let low = Math.floor(Math.min(...values) / step) * step;
  let high = Math.ceil(Math.max(...values) / step) * step;
  if (high === low) {
    low -= step;
    high += step;
  }
  const ticks: number[] = [];
  for (let value = high; value >= low; value -= step) ticks.push(value);

  const times = points.map((point) => point.at);
  const first = Math.min(...times);
  const span = Math.max(...times) - first;

  return {
    ticks,
    y: (kg) => (high - fromKg(kg, unit)) / (high - low),
    yOfTick: (value) => (high - value) / (high - low),
    x: (at) => (span === 0 ? 0 : (at - first) / span),
  };
}

/** Home's card shows this many weeks, the latest last; the rest of the program follows, empty. */
const HOME_WEEKS = 9;
const HOME_FUTURE_WEEKS = 2;

export type WeekBar = {
  label: string;
  /** The week's last weigh-in; null for a week with none, or one still to come. */
  kg: number | null;
  isCurrent: boolean;
  isFuture: boolean;
};

/**
 * D·01 / D·02 "Current weight": a bar per week since the start (the start weight first), the
 * current week lit, and a couple of empty weeks still to come.
 *
 * Weeks count from the start or the first weigh-in, whichever came first, as on the journey's
 * trend chart: an assessment taken after logging weights makes the start later than the entries.
 */
export function weeklyBars(
  start: { weightKg: number; at: number },
  entries: readonly ChartPoint[],
  now: number,
): WeekBar[] {
  const startAt = Math.min(start.at, ...entries.map((entry) => entry.at));
  const firstMonday = mondayOnOrAfter(startAt + 1);
  const weekOf = (at: number) =>
    at < firstMonday ? 0 : Math.floor((at - firstMonday) / WEEK_MS) + 1;
  const current = weekOf(now);
  const last = new Map<number, ChartPoint>();
  for (const entry of entries) {
    const week = weekOf(entry.at);
    const kept = last.get(week);
    if (!kept || entry.at >= kept.at) last.set(week, entry);
  }
  const bars: WeekBar[] = [];
  for (let week = 0; week <= current + HOME_FUTURE_WEEKS; week += 1) {
    const isFuture = week > current;
    bars.push({
      label: week === 0 ? 'Start' : `W${week}`,
      kg: isFuture
        ? null
        : week === 0
          ? (last.get(0)?.kg ?? start.weightKg)
          : (last.get(week)?.kg ?? null),
      isCurrent: week === current,
      isFuture,
    });
  }
  return bars.slice(-(HOME_WEEKS + HOME_FUTURE_WEEKS));
}
