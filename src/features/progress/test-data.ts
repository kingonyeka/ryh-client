import type { WeightEntry, WeightSummary } from './schemas';

// Shapes from ryh-api apps/consultation/src/modules/tracking/weight.service.ts (2026-12-22):
// GET /v1/weight, GET /v1/weight/entries (newest first), POST → { entry, lostKg, toGoalKg,
// streakWeeks }. Dates are relative to `now`, so e2e runs any day.

const START_KG = 105;
const GOAL_KG = 85;
const ENTRY_HOUR = 7;
const ENTRY_MINUTE = 35;
const START_DAYS_BACK = 40;

/** Weigh-ins, oldest first: days before now and kg (the frames' numbers). */
const WEIGH_INS: readonly [number, number][] = [
  [35, 104.2],
  [28, 103.4],
  [21, 102.5],
  [17, 102.2],
  [14, 101.4],
  [10, 100.6],
  [7, 99.6],
  [1, 98.6],
];

const round1 = (value: number) => Math.round(value * 10) / 10;

function dayBefore(now: Date, days: number, hour = ENTRY_HOUR, minute = ENTRY_MINUTE) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour, minute);
}

/** Change against the one before and "new lowest", as the API works them out (oldest first). */
export function withChanges(
  rows: readonly Omit<WeightEntry, 'changeKg' | 'isNewLow'>[],
): WeightEntry[] {
  let lowest: number | null = null;
  return rows.map((row, index) => {
    const previous = rows[index - 1];
    const entry = {
      ...row,
      changeKg: previous ? round1(row.weightKg - previous.weightKg) : null,
      isNewLow: lowest !== null && row.weightKg < lowest,
    };
    lowest = lowest === null ? row.weightKg : Math.min(lowest, row.weightKg);
    return entry;
  });
}

/** Newest first, as GET /v1/weight/entries answers. */
export function weightEntries(now: Date): WeightEntry[] {
  return withChanges(
    WEIGH_INS.map(([days, weightKg], index) => ({
      id: `entry-${index + 1}`,
      weightKg,
      takenAt: dayBefore(now, days).toISOString(),
      waistCm: index === 2 ? 108 : null,
      feeling: index % 3 === 0 ? 'good' : null,
      note: index === WEIGH_INS.length - 1 ? 'Back to my usual routine.' : null,
      editedAt: null,
    })),
  ).reverse();
}

/** GET /v1/weight for those entries: started from the assessment, with a goal. */
export function weightSummary(now: Date, entries = weightEntries(now)): WeightSummary {
  const latest = entries[0] ?? null;
  const oldestFirst = [...entries].reverse();
  const lostKg = latest ? round1(START_KG - latest.weightKg) : null;
  const reachedAt = (loss: number) =>
    oldestFirst.find((entry) => START_KG - entry.weightKg >= loss)?.takenAt ?? null;
  const tenPercent = START_KG * 0.1;

  return {
    start: {
      weightKg: START_KG,
      at: dayBefore(now, START_DAYS_BACK, 10, 30).toISOString(),
      source: 'assessment',
    },
    goal: { weightKg: GOAL_KG },
    latest,
    lostKg,
    lostPercent: lostKg === null ? null : round1((lostKg / START_KG) * 100),
    toGoalKg: latest ? round1(latest.weightKg - GOAL_KG) : null,
    goalPercent: lostKg === null ? null : Math.round((lostKg / (START_KG - GOAL_KG)) * 100),
    weeks: 5,
    streakWeeks: 6,
    milestones: [
      { key: 'first_kg', title: 'First kg', achievedAt: reachedAt(1), remainingKg: 0 },
      {
        key: 'five_percent',
        title: '5% down',
        achievedAt: reachedAt(START_KG * 0.05),
        remainingKg: 0,
      },
      {
        key: 'six_week_streak',
        title: '6-week streak',
        achievedAt: latest?.takenAt ?? null,
        remainingKg: null,
        remainingWeeks: 0,
      },
      {
        key: 'ten_percent',
        title: '10% down',
        achievedAt: null,
        remainingKg: lostKg === null ? null : round1(tenPercent - lostKg),
      },
    ],
    recent: entries.slice(0, 4),
  };
}

/** A member with no assessment weight and no entries yet. */
export const NO_WEIGHT: WeightSummary = {
  start: null,
  goal: null,
  latest: null,
  lostKg: null,
  lostPercent: null,
  toGoalKg: null,
  goalPercent: null,
  weeks: 0,
  streakWeeks: 0,
  milestones: [
    { key: 'first_kg', title: 'First kg', achievedAt: null, remainingKg: null },
    { key: 'five_percent', title: '5% down', achievedAt: null, remainingKg: null },
    {
      key: 'six_week_streak',
      title: '6-week streak',
      achievedAt: null,
      remainingKg: null,
      remainingWeeks: 6,
    },
    { key: 'ten_percent', title: '10% down', achievedAt: null, remainingKg: null },
  ],
  recent: [],
};
