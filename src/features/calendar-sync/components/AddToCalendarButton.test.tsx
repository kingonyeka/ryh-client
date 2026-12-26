import { focusManager } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { createFeed, getFeedStatus, getProgramFeedStatus } from '../api';
import { FEED_GOOGLE, FEED_LINK, NO_FEED, syncedFeed } from '../test-data';
import { AddToCalendarButton } from './AddToCalendarButton';

jest.mock('../api', () => ({
  createFeed: jest.fn(),
  getFeedStatus: jest.fn(),
  getProgramFeedStatus: jest.fn(),
}));

const LINK = { ...FEED_LINK, outlookUrl: 'https://outlook.live.com/x' };

/** They come back to the tab (after adding it in Google, in another one). */
function refocus() {
  act(() => {
    focusManager.setFocused(false);
    focusManager.setFocused(true);
  });
}

async function openDialog(user: ReturnType<typeof userEvent.setup>, name = 'Sync calendar') {
  await user.click(await screen.findByRole('button', { name }));
  return screen.getByRole('dialog', { name: 'Sync your calendar' });
}

describe('AddToCalendarButton', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getFeedStatus).mockResolvedValue(NO_FEED);
    jest.mocked(getProgramFeedStatus).mockResolvedValue(NO_FEED);
    jest.mocked(createFeed).mockResolvedValue(LINK);
  });
  afterEach(() => {
    focusManager.setFocused(undefined);
    jest.useRealTimers();
  });

  it('checks first, then offers the one link for Google Calendar', async () => {
    const user = userEvent.setup();
    renderWithClient(<AddToCalendarButton />);

    expect(screen.getByRole('status', { name: 'Checking your calendar' })).toBeInTheDocument();
    const dialog = await openDialog(user);

    const google = await within(dialog).findByRole('link', { name: /Add to Google Calendar/ });
    expect(google).toHaveAttribute('href', FEED_GOOGLE);
    expect(google).toHaveAttribute('target', '_blank');
    expect(dialog).toHaveTextContent(
      'Added it? This says so once Google first reads your calendar',
    );
    expect(within(dialog).queryByText('Your calendar is synced')).not.toBeInTheDocument();
  });

  it('says when Google has synced it, and only then hides the button', async () => {
    const user = userEvent.setup();
    renderWithClient(<AddToCalendarButton />);
    const dialog = await openDialog(user);
    await within(dialog).findByRole('link', { name: /Add to Google Calendar/ });

    jest.mocked(getFeedStatus).mockResolvedValue(syncedFeed());
    refocus();

    expect(await within(dialog).findByText('Your calendar is synced')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('link', { name: /Add to another Google Calendar/ }),
    ).toBeVisible();
    // Still there under the dialog, so nothing jumps while they read it.
    expect(screen.getByRole('button', { name: 'Sync calendar', hidden: true })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('button', { name: 'Sync calendar' })).not.toBeInTheDocument();
  });

  it('is gone wherever it appears once their calendar has it', async () => {
    jest.mocked(getFeedStatus).mockResolvedValue(syncedFeed());
    renderWithClient(
      <>
        <AddToCalendarButton />
        <AddToCalendarButton calendar="program" />
      </>,
    );

    expect(screen.getAllByRole('status', { name: 'Checking your calendar' })).toHaveLength(2);
    await waitFor(() =>
      expect(
        screen.queryByRole('status', { name: 'Checking your calendar' }),
      ).not.toBeInTheDocument(),
    );
    expect(screen.queryByRole('button', { name: /calendar/i })).not.toBeInTheDocument();
    // One check, shared by every button.
    expect(getFeedStatus).toHaveBeenCalledTimes(1);
  });

  it('shows "Calendar synced" in page headers, which opens the dialog', async () => {
    const user = userEvent.setup();
    jest.mocked(getFeedStatus).mockResolvedValue(syncedFeed());
    renderWithClient(<AddToCalendarButton whenSynced="show" />);

    const dialog = await openDialog(user, 'Calendar synced');

    expect(within(dialog).getByText('Your calendar is synced')).toBeInTheDocument();
  });

  it('counts a calendar nothing has read for days as removed', async () => {
    jest.mocked(getFeedStatus).mockResolvedValue(syncedFeed(4 * 24));
    renderWithClient(<AddToCalendarButton />);

    expect(await screen.findByRole('button', { name: 'Sync calendar' })).toBeVisible();
  });

  it('lets the older program link count for the program, and warns about doubles', async () => {
    const user = userEvent.setup();
    jest.mocked(getProgramFeedStatus).mockResolvedValue(syncedFeed());
    renderWithClient(
      <>
        <AddToCalendarButton calendar="program">Program</AddToCalendarButton>
        <AddToCalendarButton>Consultations</AddToCalendarButton>
      </>,
    );

    const dialog = await openDialog(user, 'Consultations');
    expect(screen.queryByRole('button', { name: 'Program', hidden: true })).not.toBeInTheDocument();
    expect(within(dialog).getByText('You added the program calendar before')).toBeInTheDocument();
    expect(dialog).toHaveTextContent('remove “Reclaim coaching” from Google Calendar');
  });

  it('shows the button when the status check fails, and lets them retry the link', async () => {
    const user = userEvent.setup();
    jest.mocked(getFeedStatus).mockRejectedValue(new ApiError(503, { status: 503 }));
    jest.mocked(getProgramFeedStatus).mockRejectedValue(new ApiError(503, { status: 503 }));
    jest.mocked(createFeed).mockRejectedValueOnce(new ApiError(503, { status: 503 }));
    renderWithClient(<AddToCalendarButton />);

    const dialog = await openDialog(user);
    expect(await within(dialog).findByText("We couldn't make your calendar link")).toBeVisible();

    await user.click(within(dialog).getByRole('button', { name: 'Try again' }));
    expect(
      await within(dialog).findByRole('link', { name: /Add to Google Calendar/ }),
    ).toBeVisible();
  });

  it('checks every few seconds while the dialog is open', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderWithClient(<AddToCalendarButton />);
    await openDialog(user);
    const calls = jest.mocked(getFeedStatus).mock.calls.length;

    jest.mocked(getFeedStatus).mockResolvedValue(syncedFeed());
    await act(() => jest.advanceTimersByTimeAsync(5_000));

    expect(getFeedStatus).toHaveBeenCalledTimes(calls + 1);
    expect(await screen.findByText('Your calendar is synced')).toBeInTheDocument();
    await act(() => jest.advanceTimersByTimeAsync(15_000));
    expect(getFeedStatus).toHaveBeenCalledTimes(calls + 1);
  });
});
