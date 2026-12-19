import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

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

const LINKS = {
  url: 'https://api.example.com/v1/bookings/calendar/abc.ics',
  webcalUrl: 'webcal://api.example.com/v1/bookings/calendar/abc.ics',
  googleUrl: 'https://calendar.google.com/calendar/r?cid=abc',
  outlookUrl: 'https://outlook.live.com/calendar/addcalendar?url=abc',
};

describe('AddToCalendarButton', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(createVisitsFeed).mockResolvedValue(LINKS);
  });

  it('says once a calendar was added, and offers a new link (feedback round 5)', async () => {
    const user = userEvent.setup();
    renderWithClient(<AddToCalendarButton feeds={['consultations']} />);

    await user.click(await screen.findByRole('button', { name: 'Add to calendar' }));
    const dialog = screen.getByRole('dialog', { name: 'Add to your calendar' });
    await user.click(within(dialog).getByRole('button', { name: /Get the link/ }));
    const google = await within(dialog).findByRole('link', { name: /Google/ });
    expect(google).toHaveAttribute('href', LINKS.googleUrl);
    await user.click(google);
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));

    // Remembered on this browser for this account.
    const button = await screen.findByRole('button', { name: 'Added to calendar' });
    expect(window.localStorage.getItem(`ryh.calendar-added.${TEST_ACCOUNT.id}`)).toContain(
      'consultations',
    );
    await user.click(button);
    const again = screen.getByRole('dialog', { name: 'Add to your calendar' });
    expect(within(again).getByText(/Added to your calendar on/)).toBeVisible();
    expect(within(again).getByRole('button', { name: /Get a new link/ })).toBeVisible();
  });

  it('keeps asking until a calendar is picked', async () => {
    const user = userEvent.setup();
    renderWithClient(<AddToCalendarButton feeds={['consultations']} />);

    await user.click(await screen.findByRole('button', { name: 'Add to calendar' }));
    await user.click(screen.getByRole('button', { name: /Get the link/ }));
    await screen.findByRole('link', { name: /Google/ });
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.getByRole('button', { name: 'Add to calendar' })).toBeVisible();
  });
});
