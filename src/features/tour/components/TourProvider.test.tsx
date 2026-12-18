import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY, getCurrentAccount, type Account } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { tourTarget } from '../targets';
import { useAutoStartTour, useTour } from '../tour-context';
import { TourProvider } from './TourProvider';

let mockPathname = '/home';
const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname,
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const NEW_ACCOUNT: Account = { ...TEST_ACCOUNT, tour: { completedAt: null } };
const DONE_ACCOUNT: Account = {
  ...TEST_ACCOUNT,
  tour: { completedAt: '2026-12-01T10:00:00.000Z' },
};

function Page({ isReady }: { isReady: boolean }) {
  useAutoStartTour(isReady);
  const { start } = useTour();
  return (
    <>
      <button onClick={() => start({ isReplay: true })}>Help & tour</button>
      <div {...tourTarget('consultations-card')}>Consultations card</div>
    </>
  );
}

function renderTour(account: Account, { isReady = true, isLearnLive = false } = {}) {
  jest.mocked(getCurrentAccount).mockResolvedValue(account);
  return renderWithClient(
    <TourProvider isLearnLive={isLearnLive}>
      <Page isReady={isReady} />
    </TourProvider>,
  );
}

const button = (name: string) => screen.getByRole('button', { name });
const welcome = () => screen.findByRole('dialog', { name: 'Welcome to Reclaim, Jane' });
const step = (name: string) => screen.findByRole('dialog', { name });

beforeEach(() => {
  jest.resetAllMocks();
  mockPathname = '/home';
  mockApi.mockResolvedValue({ tour: { completedAt: '2026-12-17T10:00:00.000Z' } });
  window.scrollBy = jest.fn() as typeof window.scrollBy;
  // jsdom has no layout: everything marked for the tour is visible, somewhere down the page.
  jest
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue({ top: 300, left: 80, width: 400, height: 300 } as DOMRect);
});

describe('TourProvider', () => {
  it('walks a new member through the five steps and saves it once', async () => {
    const user = userEvent.setup();
    const { queryClient } = renderTour(NEW_ACCOUNT);

    expect(await welcome()).toHaveTextContent('Short video lessons, opening here soon');
    await user.click(button('Start the tour'));

    expect(await step('Your consultations')).toHaveTextContent('Step 1 of 5');
    expect(screen.getByTestId('tour-highlight')).toBeInTheDocument();
    expect(window.scrollBy).toHaveBeenCalledWith(expect.objectContaining({ top: 300 - 96 }));
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();

    await user.click(button('Next'));
    expect(await step('Learn at your own pace')).toHaveTextContent('They open here soon.');
    // Nothing marked for it on this page: the card still shows.
    expect(screen.queryByTestId('tour-highlight')).not.toBeInTheDocument();
    await user.click(button('Back'));
    await step('Your consultations');
    for (const title of [
      'Learn at your own pace',
      '12-week coaching with Dr. Dieter',
      'Everything on one calendar',
      'Your health records',
    ]) {
      await user.click(button('Next'));
      await step(title);
    }
    expect(mockApi).not.toHaveBeenCalled();
    await user.click(button('Finish'));

    expect(await step("You're all set!")).toHaveTextContent('Reports');
    await user.click(button('Start exploring'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockApi.mock.calls).toEqual([['/account/tour', { method: 'POST' }]]);
    expect(queryClient.getQueryData<Account>(ACCOUNT_QUERY_KEY)?.tour?.completedAt).toBeTruthy();
  });

  it('can be skipped from the welcome, with a word on finding it again', async () => {
    const user = userEvent.setup();
    renderTour(NEW_ACCOUNT);
    await welcome();

    await user.click(button('Skip for now'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/You can replay it anytime/)).toBeInTheDocument();
    await waitFor(() => expect(mockApi).toHaveBeenCalledTimes(1));
  });

  it('asks before leaving part-way, and goes back to the same step', async () => {
    const user = userEvent.setup();
    renderTour(NEW_ACCOUNT);
    await welcome();
    await user.click(button('Start the tour'));
    await user.click(button('Next'));

    // Esc on a step.
    fireEvent(await step('Learn at your own pace'), new Event('cancel', { cancelable: true }));
    await step('Skip the tour?');
    await user.click(button('Continue tour'));
    await step('Learn at your own pace');

    await user.click(button('Skip tour'));
    await step('Skip the tour?');
    await user.click(button('Skip tour'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(mockApi).toHaveBeenCalledTimes(1));
  });

  it('closes even when saving fails, and stays closed', async () => {
    const user = userEvent.setup();
    mockApi.mockRejectedValue(new Error('offline'));
    renderTour(NEW_ACCOUNT);
    await welcome();

    await user.click(button('Skip for now'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    // Tries twice more, here rather than in the middle of the next test.
    await waitFor(() => expect(mockApi).toHaveBeenCalledTimes(3));
  });

  it.each([
    ['finished it', DONE_ACCOUNT, true],
    ['has an account from before it', TEST_ACCOUNT, true],
    ['has a call about to start', NEW_ACCOUNT, false],
    [
      'is deleting their account',
      { ...NEW_ACCOUNT, deletionScheduledFor: '2027-01-13T15:00:00.000Z' },
      true,
    ],
  ])("doesn't open for someone who %s", async (_who, account, isReady) => {
    const { queryClient } = renderTour(account, { isReady });

    await waitFor(() => expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toBeTruthy());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('replays from another page on Home, and saves nothing', async () => {
    const user = userEvent.setup();
    mockPathname = '/reports';
    renderTour(DONE_ACCOUNT, { isLearnLive: true });
    await waitFor(() => expect(getCurrentAccount).toHaveBeenCalled());

    await user.click(button('Help & tour'));
    expect(mockPush).toHaveBeenCalledWith('/home');
    expect(await welcome()).toHaveTextContent('with notes and a certificate');
    await user.click(button('Start the tour'));
    await user.click(button('Next'));
    expect(await step('Learn at your own pace')).toHaveTextContent('earn a certificate');
    await user.click(button('Skip tour'));
    await user.click(button('Skip tour'));
    expect(mockApi).not.toHaveBeenCalled();
  });
});
