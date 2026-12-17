import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useAccount } from '@/hooks/useAccount';
import { api, ApiError } from '@/lib/api-client';
import {
  ACCOUNT_QUERY_KEY,
  getAccessToken,
  getCurrentAccount,
  setAccessToken,
  type Account,
} from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { readClosingNotice } from '../closing-notice';
import { DeleteAccountCard } from './DeleteAccountCard';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

// references/api-reference.md → "Delete my account".
const CODE_PATH = '/account/deletion/code';
const SCHEDULED_FOR = '2027-01-13T15:00:00.000Z';
const CLOSING_ACCOUNT: Account = { ...TEST_ACCOUNT, deletionScheduledFor: SCHEDULED_FOR };
const NOW = new Date('2026-12-14T15:00:00.000Z');

const mockApi = jest.mocked(api);
type Answer = () => unknown;

function sentCode() {
  return {
    sentTo: 't•••@example.com',
    expiresAt: new Date(Date.now() + 600_000).toISOString(),
    resendAvailableAt: new Date(Date.now() + 30_000).toISOString(),
  };
}

const refuse =
  (status: number, code: string, extra = {}) =>
  () => {
    throw new ApiError(status, { status, code, ...extra });
  };

/** Each path's answers in turn; the last one repeats. */
function answerWith(answers: Record<string, Answer[]>) {
  mockApi.mockImplementation(async (path) => {
    const queue = answers[path];
    const next = queue && queue.length > 1 ? queue.shift() : queue?.[0];
    if (!next) throw new Error(`Unexpected call: ${path}`);
    return next();
  });
}

function Security() {
  const { data } = useAccount();
  return data ? <DeleteAccountCard account={data} /> : null;
}

let user: ReturnType<typeof userEvent.setup>;

async function renderCard(account: Account = TEST_ACCOUNT) {
  jest.mocked(getCurrentAccount).mockResolvedValue(account);
  const view = renderWithClient(<Security />);
  await screen.findByRole('region');
  return view;
}

const button = (name: string) => screen.getByRole('button', { name });
const deletes = () => mockApi.mock.calls.filter(([path]) => path === '/account');

async function openCodeStep() {
  const view = await renderCard();
  await user.click(button('Delete account'));
  await user.click(button('Delete my account'));
  await screen.findByRole('heading', { name: 'Confirm it’s you' });
  return view;
}

async function confirmWith(code = '274136') {
  await user.click(screen.getByRole('textbox', { name: 'Digit 1 of 6' }));
  await user.keyboard(code);
  const tick = screen.getByRole<HTMLInputElement>('checkbox');
  if (!tick.checked) await user.click(tick);
  await user.click(button('Delete my account'));
}

describe('DeleteAccountCard', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    setAccessToken('token-1');
    answerWith({
      [CODE_PATH]: [sentCode],
      '/account': [() => ({ scheduled: true, scheduledFor: SCHEDULED_FOR })],
    });
  });

  afterEach(() => jest.useRealTimers());

  it('asks why, emails a code, and opens the closing page signed out (DA·01–03)', async () => {
    const { queryClient } = await renderCard();
    expect(screen.getByText(/You have 30 days to change your mind/)).toBeVisible();

    await user.click(button('Delete account'));
    expect(
      screen.getByText('consultations, reports, messages, courses and receipts'),
    ).toBeVisible();
    await user.selectOptions(
      screen.getByLabelText('Why are you leaving? (optional)'),
      "I'm not using it",
    );
    await user.click(button('Delete my account'));

    expect(await screen.findByRole('heading', { name: 'Confirm it’s you' })).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith(CODE_PATH, { method: 'POST' });
    expect(deletes()).toHaveLength(0);
    expect(screen.getByRole('textbox', { name: 'Digit 1 of 6' })).toHaveFocus();
    expect(screen.getByRole('checkbox')).toHaveAccessibleName(
      'I understand my account and data will be deleted on 13 Jan 2027, and I can’t get them back after that.',
    );

    await confirmWith();

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/account-closing'));
    expect(deletes()).toEqual([
      ['/account', { method: 'DELETE', body: { code: '274136', reason: 'not_using' } }],
    ]);
    expect(getAccessToken()).toBeNull();
    expect(readClosingNotice(queryClient)).toEqual({
      scheduledFor: SCHEDULED_FOR,
      sentTo: 't•••@example.com',
      timeZone: 'America/New_York',
    });
    // Busy until the next page opens: it can't be pressed twice.
    expect(button('Delete my account')).toBeDisabled();
  });

  it('needs the whole code and the tick, but not a reason', async () => {
    await openCodeStep();
    const confirm = button('Delete my account');

    await user.keyboard('27413');
    await user.click(screen.getByRole('checkbox'));
    expect(confirm).toBeDisabled();
    await user.keyboard('{Tab}');
    await user.click(screen.getByRole('textbox', { name: 'Digit 6 of 6' }));
    await user.keyboard('6');
    expect(confirm).toBeEnabled();

    await user.click(confirm);
    await waitFor(() =>
      expect(deletes()[0]?.[1]?.body).toEqual({ code: '274136', reason: undefined }),
    );
  });

  it.each([
    ['Cancel', () => user.click(button('Cancel'))],
    ['the X', () => user.click(button('Close'))],
  ])('changes nothing when they leave with %s', async (_how, leave) => {
    await openCodeStep();
    await leave();

    expect(screen.queryByRole('heading', { name: 'Confirm it’s you' })).not.toBeInTheDocument();
    expect(deletes()).toHaveLength(0);
    expect(getAccessToken()).toBe('token-1');
  });

  it('carries on with the same code when opened again straight away', async () => {
    answerWith({ [CODE_PATH]: [refuse(429, 'resend_too_soon', { retryAfterSeconds: 12 })] });
    await openCodeStep();

    expect(screen.getByText(/We sent a 6-digit code to t•••@example\.com/)).toBeVisible();
    expect(screen.getByText('You can send a new code in 0:12')).toBeVisible();
  });

  it.each([
    [
      refuse(400, 'code_invalid', { attemptsRemaining: 4 }),
      'That code is wrong or has expired. 4 tries left.',
    ],
    [
      refuse(400, 'code_invalid', { attemptsRemaining: 1 }),
      'That code is wrong or has expired. 1 try left.',
    ],
    [refuse(400, 'code_invalid'), 'That code is wrong or has expired.'],
    [
      refuse(400, 'code_invalid', { attemptsRemaining: 0 }),
      'That code is wrong or has expired. Send a new code and try again.',
    ],
    [refuse(429, 'too_many_attempts'), 'Too many wrong codes. Send a new code and try again.'],
    [
      refuse(404, 'no_pending_deletion'),
      'That code no longer works. Send a new code and try again.',
    ],
  ])('explains a code that fails under the boxes (%#)', async (answer, message) => {
    answerWith({ [CODE_PATH]: [sentCode], '/account': [answer] });
    await openCodeStep();
    await confirmWith();

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByRole('group', { name: 'Code' })).toHaveAccessibleDescription(message);
    expect(mockPush).not.toHaveBeenCalled();

    // Typing again clears it.
    await user.click(screen.getByRole('textbox', { name: 'Digit 1 of 6' }));
    await user.keyboard('9');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('sends a new code after the wait, and empties the boxes', async () => {
    await openCodeStep();
    await user.keyboard('111');
    expect(screen.queryByRole('button', { name: 'Send a new code' })).not.toBeInTheDocument();
    for (let second = 0; second < 30; second += 1) act(() => jest.advanceTimersByTime(1000));

    await user.click(button('Send a new code'));

    expect(await screen.findByText('We sent a new code. Only the newest one works.')).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Digit 1 of 6' })).toHaveValue('');
    expect(screen.getByText(/You can send a new code in 0:\d\d/)).toBeVisible();
  });

  it.each([
    ['too soon', refuse(429, 'resend_too_soon', { retryAfterSeconds: 9 }), /new code in 0:09/],
    ['offline', refuse(503, 'down'), /We couldn't send a new code/],
  ])('says when a new code is refused (%s)', async (_why, answer, message) => {
    answerWith({ [CODE_PATH]: [sentCode, answer] });
    await openCodeStep();
    for (let second = 0; second < 30; second += 1) act(() => jest.advanceTimersByTime(1000));

    await user.click(button('Send a new code'));

    expect(await screen.findByText(message)).toBeVisible();
  });

  describe('when the answer to the last step is lost', () => {
    beforeEach(() => {
      answerWith({ [CODE_PATH]: [sentCode], '/account': [refuse(504, 'timeout')] });
    });

    it('checks the account, and goes on if it worked', async () => {
      await openCodeStep();
      jest.mocked(getCurrentAccount).mockResolvedValue(CLOSING_ACCOUNT);
      await confirmWith();

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/account-closing'));
      expect(getAccessToken()).toBeNull();
    });

    it.each([
      ["it didn't work", () => Promise.resolve(TEST_ACCOUNT)],
      ["the account can't be checked either", () => Promise.reject(new TypeError('offline'))],
    ])('says so when %s', async (_what, check) => {
      await openCodeStep();
      jest.mocked(getCurrentAccount).mockImplementation(check);
      await confirmWith();

      expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't delete your account");
      expect(mockPush).not.toHaveBeenCalled();
      expect(getAccessToken()).toBe('token-1');
    });
  });

  it("says when the code can't be sent", async () => {
    answerWith({
      [CODE_PATH]: [refuse(429, 'rate_limited', { retryAfterSeconds: 20 })],
    });
    await renderCard();
    await user.click(button('Delete account'));
    await user.click(button('Delete my account'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many attemptsPlease wait 20 seconds and try again.',
    );
  });

  it('shows the date instead when another tab already asked for it', async () => {
    answerWith({ [CODE_PATH]: [refuse(409, 'deletion_already_scheduled')] });
    await renderCard();
    jest.mocked(getCurrentAccount).mockResolvedValue(CLOSING_ACCOUNT);
    await user.click(button('Delete account'));
    await user.click(button('Delete my account'));

    expect(
      await screen.findByRole('region', { name: 'Your account will be deleted on 13 Jan 2027' }),
    ).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('ignores Enter until everything is filled in', async () => {
    await openCodeStep();
    await user.keyboard('27{Enter}');
    expect(deletes()).toHaveLength(0);
  });

  describe('once it is scheduled', () => {
    const banner = () => screen.getByRole('region', { name: /^Your account will be deleted on/ });

    it('shows when, and keeps the account (DA·05–06)', async () => {
      answerWith({ '/account/deletion/cancel': [() => ({ kept: true })] });
      const { queryClient } = await renderCard(CLOSING_ACCOUNT);
      expect(banner()).toHaveTextContent('You asked to delete it on 14 Dec.');
      expect(screen.queryByRole('button', { name: 'Delete account' })).not.toBeInTheDocument();

      await user.click(within(banner()).getByRole('button', { name: 'Keep my account' }));

      expect(await screen.findByText('Your account is staying')).toBeVisible();
      expect(button('Delete account')).toBeVisible();
      expect(queryClient.getQueryData<Account>(ACCOUNT_QUERY_KEY)?.deletionScheduledFor).toBeNull();
    });

    it("stays, and says so, when the deletion can't be cancelled", async () => {
      answerWith({ '/account/deletion/cancel': [refuse(504, 'timeout')] });
      await renderCard(CLOSING_ACCOUNT);

      fireEvent.click(button('Keep my account'));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        "We couldn't cancel the deletion. Please check your connection and try again.",
      );
      expect(banner()).toBeVisible();
    });

    it('works when they signed out elsewhere meanwhile', async () => {
      answerWith({ '/account/deletion/cancel': [() => ({ kept: true })] });
      const { queryClient } = await renderCard(CLOSING_ACCOUNT);
      fireEvent.click(button('Keep my account'));
      act(() => void queryClient.setQueryData(ACCOUNT_QUERY_KEY, null));

      await screen.findByText('Your account is staying');
      expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toBeNull();
    });
  });
});
