import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  getNotificationPreferences,
  resetNotificationPreferences,
  updateNotificationPreferences,
} from '../api';
import { NOTIFICATION_PREFERENCES_QUERY_KEY } from '../hooks/useNotificationPreferences';
import type { NotificationPreferences } from '../schemas';
import { TEST_PREFERENCES } from '../test-preferences';
import { NotificationSettings } from './NotificationSettings';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(() => new Promise(() => {})),
}));
jest.mock('../api', () => ({
  getNotificationPreferences: jest.fn(),
  updateNotificationPreferences: jest.fn(),
  resetNotificationPreferences: jest.fn(),
}));

const mockGet = jest.mocked(getNotificationPreferences);
const mockUpdate = jest.mocked(updateNotificationPreferences);
const mockReset = jest.mocked(resetNotificationPreferences);

const NEWS_EMAIL_ON: NotificationPreferences = {
  ...TEST_PREFERENCES,
  channels: {
    ...TEST_PREFERENCES.channels,
    newsAndOffers: { email: true, sms: false, inApp: false },
  },
  isDefault: false,
};

function renderSettings() {
  const view = renderWithClient(<NotificationSettings />);
  view.queryClient.setQueryData(ACCOUNT_QUERY_KEY, TEST_ACCOUNT);
  return view;
}

async function topicSwitch(topic: string, channel: string) {
  const row = await screen.findByRole('group', { name: topic });
  return within(row).getByRole('switch', { name: channel });
}

const saveButton = () => screen.getByRole('button', { name: 'Save preferences' });

describe('NotificationSettings', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockGet.mockResolvedValue(TEST_PREFERENCES);
  });

  it('shows a placeholder, then every topic with its switches and quiet hours', async () => {
    renderSettings();

    expect(
      screen.getByRole('status', { name: 'Loading your notification settings' }),
    ).toBeVisible();
    expect(await topicSwitch('Reports and test results', 'SMS')).not.toBeChecked();
    expect(await topicSwitch('Reports and test results', 'In-app')).toBeChecked();
    expect(screen.getAllByRole('group')).toHaveLength(7);
    expect(screen.getAllByText('Required')).toHaveLength(2);
    expect(screen.getByRole('switch', { name: 'Quiet hours' })).toBeChecked();
    expect(
      screen.getByText(
        'No SMS or app alerts from 9:00 PM to 7:00 AM ET. Visit reminders still come through.',
      ),
    ).toBeVisible();
    expect(saveButton()).toBeDisabled();
  });

  it('keeps email on for required topics', async () => {
    const user = userEvent.setup();
    renderSettings();
    const email = await topicSwitch('Visit reminders', 'Email');

    await user.click(email);

    expect(email).toBeChecked();
    expect(email).toHaveAttribute('aria-disabled', 'true');
    expect(email).toHaveAccessibleDescription('Required: email stays on for this topic.');
    expect(saveButton()).toBeDisabled();
  });

  it('skips a topic the API does not send', async () => {
    const { newsAndOffers: _skipped, ...channels } = TEST_PREFERENCES.channels;
    mockGet.mockResolvedValue({ ...TEST_PREFERENCES, channels });
    renderSettings();

    await screen.findByRole('group', { name: 'Visit reminders' });
    expect(screen.queryByRole('group', { name: 'News and offers' })).not.toBeInTheDocument();
  });

  it('saves only what changed, then offers Undo', async () => {
    const user = userEvent.setup();
    mockUpdate.mockResolvedValueOnce(NEWS_EMAIL_ON).mockResolvedValueOnce(TEST_PREFERENCES);
    const { queryClient } = renderSettings();

    const newsEmail = await topicSwitch('News and offers', 'Email');
    await user.click(newsEmail);
    expect(newsEmail).toBeChecked();
    await user.click(saveButton());

    expect(mockUpdate.mock.calls[0]?.[0]).toEqual({
      channels: { newsAndOffers: { email: true, sms: false, inApp: false } },
    });
    expect(await screen.findByText('Notification preferences saved')).toBeVisible();
    expect(screen.getByText('Changes apply to your next reminder.')).toBeVisible();
    expect(saveButton()).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(mockUpdate.mock.calls[1]?.[0]).toEqual({
      channels: { newsAndOffers: { email: false, sms: false, inApp: false } },
    });
    await waitFor(() =>
      expect(queryClient.getQueryData(NOTIFICATION_PREFERENCES_QUERY_KEY)).toEqual(
        TEST_PREFERENCES,
      ),
    );
    expect(await topicSwitch('News and offers', 'Email')).not.toBeChecked();
  });

  it('turns quiet hours off', async () => {
    const user = userEvent.setup();
    mockUpdate.mockResolvedValue({
      ...TEST_PREFERENCES,
      quietHours: { ...TEST_PREFERENCES.quietHours, enabled: false },
    });
    renderSettings();

    await user.click(await screen.findByRole('switch', { name: 'Quiet hours' }));
    expect(
      screen.getByText('Turn on to pause SMS and app alerts from 9:00 PM to 7:00 AM ET.'),
    ).toBeVisible();
    await user.click(saveButton());

    expect(mockUpdate.mock.calls[0]?.[0]).toEqual({ quietHours: { enabled: false } });
    expect(await screen.findByText('Notification preferences saved')).toBeVisible();
  });

  it('has nothing to save once a switch is turned back', async () => {
    const user = userEvent.setup();
    renderSettings();
    const sms = await topicSwitch('Course updates', 'SMS');

    await user.click(sms);
    expect(saveButton()).toBeEnabled();
    await user.click(sms);

    expect(saveButton()).toBeDisabled();
  });

  it('resets to the defaults, dropping unsaved changes, and Undo puts everything back', async () => {
    const user = userEvent.setup();
    mockGet.mockResolvedValue(NEWS_EMAIL_ON);
    mockReset.mockResolvedValue(TEST_PREFERENCES);
    mockUpdate.mockResolvedValue(NEWS_EMAIL_ON);
    renderSettings();
    await user.click(await topicSwitch('Plan reminders', 'SMS'));

    await user.click(screen.getByRole('button', { name: 'Reset to default' }));

    expect(mockReset).toHaveBeenCalled();
    expect(await screen.findByText('Notification preferences reset')).toBeVisible();
    expect(await topicSwitch('News and offers', 'Email')).not.toBeChecked();
    expect(await topicSwitch('Plan reminders', 'SMS')).not.toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(mockUpdate.mock.calls[0]?.[0]).toEqual({
      channels: NEWS_EMAIL_ON.channels,
      quietHours: NEWS_EMAIL_ON.quietHours,
    });
    await waitFor(async () => expect(await topicSwitch('News and offers', 'Email')).toBeChecked());
  });

  it('reloads the preferences when Undo fails', async () => {
    const user = userEvent.setup();
    mockReset.mockResolvedValue(TEST_PREFERENCES);
    mockUpdate.mockRejectedValue(new TypeError('Failed to fetch'));
    const { queryClient } = renderSettings();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    await screen.findByRole('group', { name: 'Visit reminders' });

    await user.click(screen.getByRole('button', { name: 'Reset to default' }));
    await user.click(await screen.findByRole('button', { name: 'Undo' }));

    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({ queryKey: NOTIFICATION_PREFERENCES_QUERY_KEY }),
    );
  });

  it.each([
    [
      new ApiError(429, { code: 'rate_limited', retryAfterSeconds: 10 }),
      'Too many attemptsPlease wait 10 seconds and try again.',
    ],
    [new TypeError('Failed to fetch'), "We couldn't save your preferences"],
  ])('explains a failed save (%p), until the next change', async (error, message) => {
    const user = userEvent.setup();
    mockUpdate.mockRejectedValue(error);
    renderSettings();
    const sms = await topicSwitch('Course updates', 'SMS');

    await user.click(sms);
    await user.click(saveButton());
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(sms).toBeChecked();

    await user.click(await topicSwitch('Course updates', 'In-app'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('explains a failed reset', async () => {
    const user = userEvent.setup();
    mockReset.mockRejectedValue(new TypeError('Failed to fetch'));
    renderSettings();
    await screen.findByRole('group', { name: 'Visit reminders' });

    await user.click(screen.getByRole('button', { name: 'Reset to default' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't reset your preferences",
    );
  });

  it('offers to try again when the preferences fail to load', async () => {
    const user = userEvent.setup();
    mockGet.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderSettings();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't load your notification settings",
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('group', { name: 'Visit reminders' })).toBeVisible();
  });
});
