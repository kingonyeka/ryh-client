import { api } from '@/lib/api-client';

import {
  getCalendarLinks,
  getCoachingMe,
  getCohorts,
  getProgram,
  getScreening,
  holdPlace,
  joinWaitlist,
  releasePlace,
  submitScreening,
} from './api';
import { makeMe, makeScreening, TEST_COHORTS, TEST_HOLD } from './test-data';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

describe('getProgram', () => {
  it('reads the program from GET /coaching/program', async () => {
    jest.mocked(api).mockResolvedValue({
      program: { title: '12-Week Metabolic Reset', maxPeople: 15, weeks: 12 },
      cohorts: [],
      nextCohort: { startsOn: '2027-01-11', capacity: 15, placesLeft: 4, name: 'Winter' },
    });

    await expect(getProgram()).resolves.toEqual({
      title: '12-Week Metabolic Reset',
      maxPeople: 15,
      nextCohort: { startsOn: '2027-01-11', capacity: 15, placesLeft: 4 },
      nextSignupsOpenAt: undefined,
    });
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
    // POST /coaching/screening → 201, as the API reference shows it (a "yes" to surgery).
    const result = {
      id: 'scr-2',
      eligible: false,
      reasons: ['recentSurgery'],
      answeredAt: '2026-12-14T12:00:00.000Z',
      validUntil: null,
      next: 'book_consultation',
    };
    jest.mocked(api).mockResolvedValue(result);
    const answers = {
      pregnantOrBreastfeeding: false,
      under18: false,
      eatingDisorder: false,
      recentSurgery: true,
    };

    await expect(submitScreening(answers)).resolves.toEqual(result);
    expect(api).toHaveBeenCalledWith('/coaching/screening', {
      method: 'POST',
      body: { answers },
    });
  });
});
