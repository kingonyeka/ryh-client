import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getOrder } from '@/features/checkout/api';
import { makeOrder } from '@/features/checkout/test-data';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getCalendarLinks, getCohorts } from '../api';
import { TEST_COHORTS } from '../test-data';
import { EnrolledScreen } from './EnrolledScreen';

let mockSearch = 'order=order-1';

jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getOrder: jest.fn() }));
jest.mock('../api', () => ({ getCohorts: jest.fn(), getCalendarLinks: jest.fn() }));

const PROGRAM_LINE = {
  name: '12-Week Metabolic Reset',
  kind: 'program',
  metadata: { coachingHoldId: 'hold-1', cohortId: 'co1' },
};

describe('EnrolledScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = 'order=order-1';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getCohorts).mockResolvedValue(TEST_COHORTS);
    jest
      .mocked(getOrder)
      .mockResolvedValue(
        makeOrder({ status: 'paid', total: 149_700, amountPaid: 149_700, lines: [PROGRAM_LINE] }),
      );
  });

  it('confirms the place, what was paid and what happens next', async () => {
    renderWithClient(<EnrolledScreen />);

    expect(await screen.findByRole('heading', { name: "You're in, Jane!" })).toBeInTheDocument();
    expect(
      await screen.findByText(/Your place in the January cohort is confirmed\./),
    ).toHaveTextContent("We've emailed your receipt to test@example.com.");
    expect(screen.getByText('Mon, Jan 11, 2027')).toBeInTheDocument();
    expect(screen.getByText('$1,497 paid in full')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start the Complete Course' })).toHaveAttribute(
      'href',
      '/courses',
    );
    expect(screen.getByText('Join the welcome call')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to my dashboard' })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );
  });

  it('shows the first of three payments', async () => {
    jest.mocked(getOrder).mockResolvedValue(
      makeOrder({
        status: 'active',
        total: 164_700,
        amountPaid: 54_900,
        installmentCount: 3,
        lines: [PROGRAM_LINE],
      }),
    );
    renderWithClient(<EnrolledScreen />);

    expect(await screen.findByText('$549 · payment 1 of 3')).toBeInTheDocument();
  });

  it('adds every session to their calendar', async () => {
    const user = userEvent.setup();
    jest.mocked(getCalendarLinks).mockResolvedValue({
      webcalUrl: 'webcal://calendar.example/x',
      googleUrl: 'https://calendar.google.com/x',
      outlookUrl: 'https://outlook.live.com/x',
    });
    renderWithClient(<EnrolledScreen />);

    await user.click(await screen.findByRole('button', { name: 'Add to calendar' }));

    expect(await screen.findByRole('link', { name: /Google Calendar/ })).toHaveAttribute(
      'href',
      'https://calendar.google.com/x',
    );
    expect(screen.getByRole('link', { name: /Apple Calendar/ })).toHaveAttribute(
      'href',
      'webcal://calendar.example/x',
    );
  });

  it('says the calendar link failed', async () => {
    const user = userEvent.setup();
    jest.mocked(getCalendarLinks).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<EnrolledScreen />);

    await user.click(await screen.findByRole('button', { name: 'Add to calendar' }));

    expect(await screen.findByText("We couldn't make your calendar link")).toBeInTheDocument();
  });

  it('shows a skeleton, then points to the email when the order is unknown', async () => {
    jest.mocked(getOrder).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<EnrolledScreen />);

    expect(screen.getByRole('status', { name: 'Loading your place' })).toBeInTheDocument();
    expect(await screen.findByText('Your confirmation is on its way')).toBeInTheDocument();
  });
});
