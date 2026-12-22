import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getCalendarLinks, getCoachingMe } from '@/features/enrollment/api';
import { makeMe } from '@/features/enrollment/test-data';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { createVisitsFeed } from '../api';
import { AddToCalendarButton } from './CalendarSyncDialog';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  createVisitsFeed: jest.fn(),
}));
jest.mock('@/features/enrollment/api', () => ({
  ...jest.requireActual('@/features/enrollment/api'),
  getCalendarLinks: jest.fn(),
  getCoachingMe: jest.fn(),
}));

const VISITS = {
  webcalUrl: 'webcal://api.example.com/v1/calendar/abc.ics',
  googleUrl: 'https://calendar.google.com/calendar/r?cid=abc',
  outlookUrl: 'https://outlook.live.com/calendar/addcalendar?url=abc',
};
const PROGRAM = { ...VISITS, googleUrl: 'https://calendar.google.com/calendar/r?cid=program' };

async function openDialog(first?: 'program') {
  const user = userEvent.setup();
  renderWithClient(<AddToCalendarButton first={first} />);
  await user.click(await screen.findByRole('button', { name: 'Sync calendar' }));
  return { user, dialog: screen.getByRole('dialog', { name: 'Sync your calendar' }) };
}

describe('AddToCalendarButton', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(createVisitsFeed).mockResolvedValue(VISITS);
    jest.mocked(getCalendarLinks).mockResolvedValue(PROGRAM);
    jest.mocked(getCoachingMe).mockResolvedValue(makeMe({ hold: null, currentEnrolmentId: null }));
  });

  it('offers Google Calendar for the consultations, and never claims it was added', async () => {
    const { user, dialog } = await openDialog();

    const google = await within(dialog).findByRole('link', { name: /Add to Google Calendar/ });
    expect(google).toHaveAttribute('href', VISITS.googleUrl);
    expect(google).toHaveAttribute('target', '_blank');
    expect(within(dialog).queryByRole('link', { name: /Apple|Outlook/ })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('region', { name: 'Your program' })).not.toBeInTheDocument();

    await user.click(google);
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.getByRole('button', { name: 'Sync calendar' })).toBeVisible();
    expect(screen.queryByText(/Added to calendar/)).not.toBeInTheDocument();
  });

  it('adds the program too, in one place, once they are in it', async () => {
    jest
      .mocked(getCoachingMe)
      .mockResolvedValue(makeMe({ hold: null, currentEnrolmentId: 'enr-1' }));
    const { dialog } = await openDialog('program');

    const [program, visits] = await within(dialog).findAllByRole('region');
    expect(program).toHaveAccessibleName('Your program');
    expect(visits).toHaveAccessibleName('Your consultations');
    expect(
      await within(program as HTMLElement).findByRole('link', { name: /Add to Google Calendar/ }),
    ).toHaveAttribute('href', PROGRAM.googleUrl);
  });

  it('lets them try again when the link cannot be made', async () => {
    jest.mocked(createVisitsFeed).mockRejectedValueOnce(new ApiError(503, { status: 503 }));
    const { user, dialog } = await openDialog();

    expect(await within(dialog).findByText("We couldn't make your calendar link")).toBeVisible();
    await user.click(within(dialog).getByRole('button', { name: 'Try again' }));
    expect(
      await within(dialog).findByRole('link', { name: /Add to Google Calendar/ }),
    ).toBeVisible();
  });
});
