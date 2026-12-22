import {
  makeAssignmentDetail,
  makeAssignments,
  makeClassLobby,
  makeQuizAttempt,
  makeQuizResult,
  makeQuizzes,
  makeReplayPlay,
  makeReplays,
  makeSchedule,
} from '@/features/coaching/test-data';
import { api } from '@/lib/api-client';

import {
  getClass,
  getClassTranscript,
  joinClass,
  playReplay,
  rateClass,
  saveReplayProgress,
  answerQuiz,
  getAssignment,
  getQuizAttempt,
  removeAssignmentFile,
  saveAssignment,
  startQuiz,
  submitAssignment,
  submitQuiz,
  uploadAssignmentFile,
  getCalendarLinks,
  getAssignments,
  getCoachingMe,
  getCohorts,
  getProgram,
  getQuizzes,
  getReplays,
  getSchedule,
  getWaitlist,
  leaveWaitlist,
  getScreening,
  holdPlace,
  joinWaitlist,
  releasePlace,
  submitScreening,
} from './api';
import {
  makeMe,
  makeProgram,
  makeProgramAnswer,
  makeScreening,
  TEST_COHORTS,
  TEST_HOLD,
} from './test-data';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

describe('getProgram', () => {
  it('reads the program from GET /coaching/program', async () => {
    jest.mocked(api).mockResolvedValue(makeProgramAnswer());

    await expect(getProgram()).resolves.toEqual(makeProgram());
    expect(api).toHaveBeenCalledWith('/coaching/program', { auth: false });
  });
});

describe('signing up for the program', () => {
  beforeEach(() => jest.mocked(api).mockReset());

  it('lists the start dates, holds a place and lets it go', async () => {
    jest
      .mocked(api)
      .mockResolvedValueOnce({ cohorts: TEST_COHORTS })
      .mockResolvedValueOnce(TEST_HOLD);

    await expect(getCohorts()).resolves.toEqual(TEST_COHORTS);
    expect(api).toHaveBeenLastCalledWith('/coaching/cohorts');
    await expect(holdPlace('co1')).resolves.toEqual(TEST_HOLD);
    expect(api).toHaveBeenLastCalledWith('/coaching/cohorts/co1/holds', {
      method: 'POST',
      body: {},
    });
    await releasePlace('hold-1');
    expect(api).toHaveBeenLastCalledWith('/coaching/holds/hold-1', { method: 'DELETE' });
  });

  it('reads their places, joins the waitlist and makes calendar links', async () => {
    const me = makeMe();
    const links = { webcalUrl: 'webcal://x', googleUrl: 'https://g', outlookUrl: 'https://o' };
    jest
      .mocked(api)
      .mockResolvedValueOnce(me)
      .mockResolvedValueOnce({ onWaitlist: true, position: 3 })
      .mockResolvedValueOnce(links);

    await expect(getCoachingMe()).resolves.toEqual(me);
    await expect(joinWaitlist()).resolves.toEqual({ onWaitlist: true, position: 3 });
    expect(api).toHaveBeenLastCalledWith('/coaching/waitlist', { method: 'POST' });
    await expect(getCalendarLinks()).resolves.toEqual(links);
    expect(api).toHaveBeenLastCalledWith('/coaching/calendar', { method: 'POST' });
  });
});

describe('the safety check', () => {
  beforeEach(() => jest.mocked(api).mockReset());

  it('reads the questions and the latest answer from GET /coaching/screening', async () => {
    const screening = makeScreening(null);
    jest.mocked(api).mockResolvedValue(screening);

    await expect(getScreening()).resolves.toEqual(screening);
    expect(api).toHaveBeenCalledWith('/coaching/screening');
  });

  it('sends every answer and reads what comes next', async () => {
    // POST /coaching/screening → 201, as the API reference shows it (a "yes" to surgery is
    // flagged, and still goes on to choose a cohort).
    const answers = { under18: false, eatingDisorder: false, recentSurgery: true };
    const result = {
      id: 'scr-2',
      answers,
      flags: ['recentSurgery'],
      answeredAt: '2026-12-14T12:00:00.000Z',
      next: 'choose_cohort',
    };
    jest.mocked(api).mockResolvedValue(result);

    await expect(submitScreening(answers)).resolves.toEqual(result);
    expect(api).toHaveBeenCalledWith('/coaching/screening', {
      method: 'POST',
      body: { answers },
    });
  });
});

describe('the coaching tabs', () => {
  beforeEach(() => jest.mocked(api).mockReset());

  it('reads each tab from its enrolment', async () => {
    const schedule = makeSchedule();
    jest.mocked(api).mockResolvedValueOnce(schedule);
    await expect(getSchedule('enr 1')).resolves.toEqual(schedule);
    expect(api).toHaveBeenLastCalledWith('/coaching/enrolments/enr%201/schedule');

    const assignments = makeAssignments();
    jest.mocked(api).mockResolvedValueOnce(assignments);
    await expect(getAssignments('enr-1')).resolves.toEqual(assignments);

    const quizzes = makeQuizzes();
    jest.mocked(api).mockResolvedValueOnce(quizzes);
    await expect(getQuizzes('enr-1')).resolves.toEqual(quizzes);

    const replays = makeReplays();
    jest.mocked(api).mockResolvedValueOnce(replays);
    await expect(getReplays('enr-1')).resolves.toEqual(replays);
    expect(api).toHaveBeenLastCalledWith('/coaching/enrolments/enr-1/replays');
  });

  it('reads their place on the waitlist and takes them off it', async () => {
    jest.mocked(api).mockResolvedValueOnce({ onWaitlist: false });
    await expect(getWaitlist()).resolves.toEqual({ onWaitlist: false });
    expect(api).toHaveBeenLastCalledWith('/coaching/waitlist');

    jest.mocked(api).mockResolvedValueOnce(undefined);
    await leaveWaitlist();
    expect(api).toHaveBeenLastCalledWith('/coaching/waitlist', { method: 'DELETE' });
  });
});

describe('assignments and quizzes', () => {
  beforeEach(() => jest.mocked(api).mockReset());

  it('reads, saves, attaches to and submits an assignment', async () => {
    const path = '/coaching/enrolments/enr-1/assignments/3';
    const detail = makeAssignmentDetail();
    jest.mocked(api).mockResolvedValue(detail);

    await expect(getAssignment('enr-1', 3)).resolves.toEqual(detail);
    expect(api).toHaveBeenLastCalledWith(path);
    await saveAssignment('enr-1', 3, { q1: 'Around 9 pm' });
    expect(api).toHaveBeenLastCalledWith(path, {
      method: 'PUT',
      body: { answers: { q1: 'Around 9 pm' } },
    });
    await submitAssignment('enr-1', 3);
    expect(api).toHaveBeenLastCalledWith(`${path}/submit`, { method: 'POST' });

    const file = detail.template;
    jest.mocked(api).mockResolvedValueOnce(file);
    await expect(
      uploadAssignmentFile('enr-1', 3, new File(['x'], 'log.pdf'), 'key-1'),
    ).resolves.toEqual(file);
    expect(api).toHaveBeenLastCalledWith(`${path}/files`, {
      method: 'POST',
      body: expect.any(FormData),
      idempotencyKey: 'key-1',
    });
    jest.mocked(api).mockResolvedValueOnce(undefined);
    await removeAssignmentFile('enr-1', 3, 'file 1');
    expect(api).toHaveBeenLastCalledWith(`${path}/files/file%201`, { method: 'DELETE' });
  });

  it('starts a quiz, saves answers, finishes and reads an attempt', async () => {
    const attempt = makeQuizAttempt();
    jest.mocked(api).mockResolvedValueOnce(attempt);
    await expect(startQuiz('enr-1', 3, 'key-2')).resolves.toEqual(attempt);
    expect(api).toHaveBeenLastCalledWith('/coaching/enrolments/enr-1/quizzes/3/attempts', {
      method: 'POST',
      idempotencyKey: 'key-2',
    });

    jest.mocked(api).mockResolvedValueOnce({ answers: { q3: 'b' }, answered: 1, total: 5 });
    await answerQuiz('att-3', 'q3', { option: 'b' });
    expect(api).toHaveBeenLastCalledWith('/coaching/quiz-attempts/att-3/answers', {
      method: 'PUT',
      body: { questionKey: 'q3', option: 'b' },
    });

    jest.mocked(api).mockResolvedValueOnce({ answers: { q4: 'Walk' }, answered: 2, total: 5 });
    await answerQuiz('att-3', 'q4', { text: 'Walk' });
    expect(api).toHaveBeenLastCalledWith('/coaching/quiz-attempts/att-3/answers', {
      method: 'PUT',
      body: { questionKey: 'q4', text: 'Walk' },
    });

    const done = makeQuizAttempt({ submitted: true, result: makeQuizResult() });
    jest.mocked(api).mockResolvedValue(done);
    await expect(submitQuiz('att-3')).resolves.toEqual(done);
    expect(api).toHaveBeenLastCalledWith('/coaching/quiz-attempts/att-3/submit', {
      method: 'POST',
    });
    await expect(getQuizAttempt('att-3')).resolves.toEqual(done);
    expect(api).toHaveBeenLastCalledWith('/coaching/quiz-attempts/att-3');
  });
});

describe('live classes and replays', () => {
  beforeEach(() => jest.mocked(api).mockReset());

  it('reads the lobby, joins, rates and plays the replay', async () => {
    const lobby = makeClassLobby('2027-01-27T00:00:00.000Z');
    jest.mocked(api).mockResolvedValueOnce(lobby);
    await expect(getClass('ses 3')).resolves.toEqual(lobby);
    expect(api).toHaveBeenLastCalledWith('/coaching/sessions/ses%203');

    const room = {
      roomUrl: 'https://ryh.daily.co/x',
      token: 't',
      expiresAt: '2027-01-27T02:30:00.000Z',
    };
    jest.mocked(api).mockResolvedValueOnce(room);
    await expect(joinClass('ses-3', 'Jane T.')).resolves.toEqual(room);
    expect(api).toHaveBeenLastCalledWith('/coaching/sessions/ses-3/join', {
      method: 'POST',
      body: { name: 'Jane T.' },
    });

    jest.mocked(api).mockResolvedValueOnce({ rating: 5 });
    await rateClass('ses-3', 5);
    expect(api).toHaveBeenLastCalledWith('/coaching/sessions/ses-3/rating', {
      method: 'PUT',
      body: { rating: 5 },
    });

    const replay = makeReplayPlay();
    jest.mocked(api).mockResolvedValueOnce(replay);
    await expect(playReplay('ses-2')).resolves.toEqual(replay);
    expect(api).toHaveBeenLastCalledWith('/coaching/sessions/ses-2/replay', { method: 'POST' });

    jest.mocked(api).mockResolvedValueOnce({ positionSeconds: 30, watched: false });
    await saveReplayProgress('ses-2', 30);
    expect(api).toHaveBeenLastCalledWith('/coaching/sessions/ses-2/replay/progress', {
      method: 'PUT',
      body: { positionSeconds: 30 },
    });

    const transcript = {
      sessionId: 'ses-2',
      title: 'Blood sugar basics',
      text: 'Dr. Dieter: Hello.',
    };
    jest.mocked(api).mockResolvedValueOnce(transcript);
    await expect(getClassTranscript('ses-2')).resolves.toEqual(transcript);
    expect(api).toHaveBeenLastCalledWith('/coaching/sessions/ses-2/transcript');
  });
});
