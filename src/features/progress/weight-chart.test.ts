import { chartScale, weeklyBars, weekTicks } from './weight-chart';

const day = (d: number, hour = 7) => new Date(2026, 10, d, hour).getTime();

describe('trend chart scale', () => {
  it('snaps the y range to whole gridlines around the points, goal and next milestone', () => {
    const scale = chartScale({
      points: [
        { at: day(26), kg: 105 },
        { at: day(30), kg: 98.6 },
      ],
      linesKg: [85, 94.5],
      unit: 'kg',
    });

    expect(scale.ticks).toEqual([105, 100, 95, 90, 85]);
    expect(scale.y(105)).toBe(0);
    expect(scale.y(85)).toBe(1);
    expect(scale.yOfTick(95)).toBe(0.5);
    expect(scale.x(day(26))).toBe(0);
    expect(scale.x(day(30))).toBe(1);
  });

  it('uses 10 lb gridlines in pounds, and widens a flat line', () => {
    // 100 kg is 220.5 lb: between two gridlines.
    const scale = chartScale({ points: [{ at: day(26), kg: 100 }], linesKg: [], unit: 'lb' });
    expect(scale.ticks).toEqual([230, 220]);
    // 90.7 kg is 200 lb, right on one: a gridline either side.
    const flat = chartScale({ points: [{ at: day(26), kg: 90.7185 }], linesKg: [], unit: 'lb' });
    expect(flat.ticks).toEqual([210, 200, 190]);
    expect(scale.x(day(26))).toBe(0);
  });

  it('labels the start and each Monday after it', () => {
    // Thursday 26 Nov, then Mondays 30 Nov, 7 Dec, 14 Dec.
    const ticks = weekTicks(day(26, 10), new Date(2026, 11, 14, 8).getTime());
    expect(ticks.map((tick) => tick.label)).toEqual(['Start', 'W1', 'W2', 'W3']);
    expect(new Date(ticks[1]?.at ?? 0).getDate()).toBe(30);
  });

  it('thins the week labels on a long journey, keeping the last', () => {
    const ticks = weekTicks(day(26), new Date(2027, 5, 1).getTime());
    expect(ticks.length).toBeLessThanOrEqual(9);
    expect(ticks[0]?.label).toBe('Start');
    // 1 June 2027 is a Tuesday: the last Monday before it is W27.
    expect(ticks.at(-1)?.label).toBe('W27');
  });
});

describe("Home's weekly bars", () => {
  it('gives each week its last weigh-in, lights this week and adds two to come', () => {
    const bars = weeklyBars(
      { weightKg: 105, at: day(26, 10) },
      [
        { at: new Date(2026, 11, 1).getTime(), kg: 104.4 },
        { at: new Date(2026, 11, 3).getTime(), kg: 104.2 },
        { at: new Date(2026, 11, 15).getTime(), kg: 102.5 },
      ],
      new Date(2026, 11, 16).getTime(),
    );

    expect(bars.map((bar) => [bar.label, bar.kg])).toEqual([
      ['Start', 105],
      ['W1', 104.2],
      ['W2', null],
      ['W3', 102.5],
      ['W4', null],
      ['W5', null],
    ]);
    expect(bars.find((bar) => bar.isCurrent)?.label).toBe('W3');
    expect(bars.filter((bar) => bar.isFuture)).toHaveLength(2);
  });

  it('counts the weeks from the first weigh-in when the assessment came after it', () => {
    // Weighed in Thursdays from 5 Nov; the assessment (the start) was taken on Thu 10 Dec.
    const bars = weeklyBars(
      { weightKg: 98, at: new Date(2026, 11, 10, 21).getTime() },
      [
        { at: day(5, 8), kg: 97.3 },
        { at: day(12, 8), kg: 96.6 },
        { at: day(19, 8), kg: 95.9 },
        { at: day(26, 8), kg: 95.2 },
        { at: new Date(2026, 11, 3, 8).getTime(), kg: 94.5 },
      ],
      new Date(2026, 11, 4).getTime(),
    );

    expect(bars.map((bar) => [bar.label, bar.kg])).toEqual([
      ['Start', 97.3],
      ['W1', 96.6],
      ['W2', 95.9],
      ['W3', 95.2],
      ['W4', 94.5],
      ['W5', null],
      ['W6', null],
    ]);
    expect(bars.find((bar) => bar.isCurrent)?.label).toBe('W4');
  });

  it('keeps the latest weeks when the journey is long', () => {
    const bars = weeklyBars({ weightKg: 105, at: day(1) }, [], new Date(2027, 2, 1).getTime());
    expect(bars).toHaveLength(11);
    expect(bars[0]?.label).not.toBe('Start');
  });
});
