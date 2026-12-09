import { api } from '@/lib/api-client';

import { getProgram } from './api';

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
    });
    expect(api).toHaveBeenCalledWith('/coaching/program');
  });
});
