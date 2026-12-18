import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { ProgramWeek } from '@/features/enrollment';
import { makeEnrolment, makeSession } from '@/features/enrollment/test-data';

import { OverviewTab } from './OverviewTab';
import { ThisWeekClass } from './ThisWeekClass';
import { WeekByWeek } from './WeekByWeek';

jest.mock('@/features/consultations', () => ({ AddToCalendarButton: () => null }));

const NOW = new Date('2026-11-24T12:00:00.000Z');

function week(number: number, overrides: Partial<ProgramWeek>): ProgramWeek {
  return {
    week: number,
    title: `Week ${number} title`,
    classAt: '2026-11-25T00:00:00.000Z',
    sessionId: `ses-${number}`,
    live: 'upcoming',
    assignment: null,
    quiz: null,
    lessons: [],
    contentOpen: true,
    ...overrides,
  };
}

const WEEKS: ProgramWeek[] = [
  week(1, {
    live: 'attended',
    assignment: { title: 'Log', dueAt: null, status: 'reviewed' },
    quiz: { title: 'Q1', closesAt: null, status: 'passed', scorePercent: 90 },
  }),
  week(2, {
    live: 'watched_replay',
    assignment: { title: 'Log', dueAt: null, status: 'submitted' },
    quiz: { title: 'Q2', closesAt: null, status: 'not_passed', scorePercent: 60 },
  }),
  week(3, {
    live: 'missed',
    assignment: { title: 'Log', dueAt: '2026-11-30T04:59:00.000Z', status: 'due' },
    quiz: { title: 'Q3', closesAt: null, status: 'open', scorePercent: null },
  }),
  week(4, { live: 'cancelled', assignment: { title: 'Log', dueAt: null, status: 'due' } }),
  week(5, { live: 'live' }),
  week(6, { live: 'tonight' }),
  week(7, {
    classAt: null,
    assignment: { title: 'Log', dueAt: null, status: 'opens_with_week' },
    quiz: { title: 'Q7', closesAt: null, status: 'opens_with_week', scorePercent: null },
  }),
];

describe('the Overview', () => {
  beforeEach(() => jest.useFakeTimers({ now: NOW, advanceTimers: true }));
  afterEach(() => jest.useRealTimers());

  it("marks each week's class, assignment and quiz", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <WeekByWeek
        enrolment={makeEnrolment({
          weeks: WEEKS,
          progress: { week: 3, of: 12, percent: 21, started: true, startsInDays: null },
        })}
      />,
    );

    const rows = () => screen.getAllByRole('listitem').filter((item) => item.querySelector('h3'));
    expect(rows()).toHaveLength(6);
    const [first, second, third, fourth, fifth, sixth] = rows();
    expect(first).toHaveTextContent('Live · AttendedAssignment · ReviewedQuiz 90%');
    expect(second).toHaveTextContent(
      'Live · Watched replayAssignment · SubmittedQuiz 60% · retake',
    );
    expect(third).toHaveTextContent('Live · MissedAssignment · Due Mon 30 NovQuiz open');
    expect(third).toHaveAttribute('aria-current', 'step');
    expect(fourth).toHaveTextContent('Live · CancelledAssignment · Due');
    expect(fifth).toHaveTextContent('Live · Now');
    expect(sixth).toHaveTextContent('Live · Tonight');

    await user.click(screen.getByRole('button', { name: 'Show all 7 weeks' }));
    const seventh = rows()[6];
    expect(seventh).toHaveTextContent('Assignment · Opens with week');
    expect(seventh).not.toHaveTextContent('Quiz');
    await user.click(screen.getByRole('button', { name: 'Show fewer weeks' }));
    expect(rows()).toHaveLength(6);
  });

  it.each([
    ['today', 'Live tonight · 10:00 AM GMT+0', true],
    ['live', 'Live now', true],
    ['ended', 'Ended', false],
    ['cancelled', 'Cancelled', false],
  ])('labels a class that is %s', (state, label, canJoin) => {
    render(
      <ThisWeekClass session={makeSession({ state, startsAt: '2026-11-24T10:00:00.000Z' })} />,
    );

    expect(screen.getByText(label)).toBeVisible();
    expect(screen.getByText('60 min · group video call')).toBeVisible();
    expect(screen.queryByRole('button', { name: /Join live class/ }) !== null).toBe(canJoin);
  });

  it('shows the welcome call before the start, and any file type', () => {
    const enrolment = makeEnrolment();
    render(
      <OverviewTab
        enrolment={makeEnrolment({
          progress: { week: 0, of: 12, percent: 0, started: false, startsInDays: 5 },
          thisWeek: enrolment.thisWeek && {
            ...enrolment.thisWeek,
            session: null,
            resources: [
              {
                id: 'file-log',
                name: 'Meal log.docx',
                bytes: 84_000,
                contentType: 'application/msword',
                url: 'https://files.example.com/log.docx',
              },
            ],
          },
          welcomeCall: makeSession({ id: 'ses-0', week: 0, title: 'Welcome call' }),
        })}
      />,
    );

    expect(screen.getByRole('region', { name: 'Week 0 · Welcome call' })).toBeVisible();
    expect(
      within(screen.getByRole('region', { name: 'Week 6 resources' })).getByRole('link', {
        name: /Meal log · DOCX · 0.1 MB/,
      }),
    ).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Replays' })).not.toBeInTheDocument();
  });
});
