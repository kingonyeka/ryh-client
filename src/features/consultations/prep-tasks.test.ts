import { doneLabel, intakeTask, isWeighInOpen, taskAction, taskDetail } from './prep-tasks';
import { makeIntake, makePrepTask } from './test-data';

const STARTS = '2027-02-11T19:00:00.000Z';
const HOUR_MS = 60 * 60 * 1000;
const at = (hoursBefore: number) => new Date(Date.parse(STARTS) - hoursBefore * HOUR_MS);

describe('prep tasks', () => {
  it('says how far each task has got', () => {
    expect(taskDetail(makePrepTask({ progress: { done: 3, of: 7 } }), STARTS)).toBe(
      '3 of 7 readings logged',
    );
    expect(taskDetail(makePrepTask({ kind: 'upload', dueOn: '2027-02-08' }), STARTS)).toBe(
      'By Mon 8 Feb',
    );
    expect(taskDetail(makePrepTask({ kind: 'upload', dueOn: null }), STARTS)).toBe(
      'For Dr. Dieter to review',
    );
    expect(taskDetail(makePrepTask({ kind: 'weigh_in' }), STARTS)).toMatch(
      /^Thu 11 Feb · on the morning of your visit$/,
    );
    expect(
      taskDetail(makePrepTask({ kind: 'checkin', doneAt: '2027-02-01T12:00:00.000Z' }), STARTS),
    ).toBe('Done Mon 1 Feb');
    expect(taskDetail(makePrepTask({ kind: 'custom' }), STARTS)).toBeUndefined();
  });

  it('offers what each task needs, and nothing once it is done', () => {
    const now = at(200);
    expect(taskAction(makePrepTask({ done: false }), STARTS, now)).toEqual({
      kind: 'reading',
      healthKind: 'blood_pressure',
    });
    expect(taskAction(makePrepTask(), STARTS, now)).toEqual({ kind: 'none' });
    expect(taskAction(makePrepTask({ done: false, healthKind: 'mood' }), STARTS, now)).toEqual({
      kind: 'none',
    });
    expect(taskAction(makePrepTask({ kind: 'upload', done: false }), STARTS, now)).toEqual({
      kind: 'upload',
    });
    expect(taskAction(makePrepTask({ kind: 'checkin', done: true }), STARTS, now)).toEqual({
      kind: 'tick',
    });
  });

  it('offers the weigh-in only in the 12 hours before the visit', () => {
    const weighIn = makePrepTask({ kind: 'weigh_in', done: false });
    expect(taskAction(weighIn, STARTS, at(13))).toEqual({ kind: 'none' });
    expect(taskAction(weighIn, STARTS, at(2))).toEqual({ kind: 'weigh-in' });
    expect(isWeighInOpen(STARTS, at(12))).toBe(true);
    expect(isWeighInOpen(STARTS, at(-1))).toBe(false);
  });

  it('labels done tasks, and turns the intake into one task', () => {
    expect(doneLabel(makePrepTask({ kind: 'upload' }))).toBe('Uploaded');
    expect(doneLabel(makePrepTask())).toBe('Done');
    expect(intakeTask(makeIntake())).toEqual({
      label: 'Answer the 4-question check-in',
      done: false,
      detail: '1 of 4 answered',
    });
    const [first] = makeIntake().questions;
    const one = makeIntake({
      questions: first ? [first] : [],
      submittedAt: '2026-11-20T12:00:00.000Z',
    });
    expect(intakeTask(one)).toMatchObject({
      label: 'Answer the 1-question check-in',
      detail: 'Done Fri 20 Nov',
    });
  });
});
