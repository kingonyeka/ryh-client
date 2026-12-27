import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getOrder, syncOrder } from '@/features/checkout/api';
import { makeOrder } from '@/features/checkout/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { makeCourseDetail } from '../test-data';
import { SLOW_AFTER_MS, UnlockedScreen } from './UnlockedScreen';

let mockSearch = 'order=order-1';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getOrder: jest.fn(), syncOrder: jest.fn() }));

const SLUG = 'complete-metabolic-reset-course';
const LOCKED = makeCourseDetail();
const UNLOCKED = makeCourseDetail({
  access: { hasAccess: true, source: 'purchase' },
  progress: { ...LOCKED.progress!, completedLessons: 2, percent: 4, nextLessonId: 'lesson-13' },
});
const COURSE_LINE = { name: 'Complete Metabolic Reset Course', kind: 'course', refId: SLUG };
const WAITING = makeOrder({ total: 29_700, lines: [COURSE_LINE] });
const PAID = makeOrder({
  status: 'paid',
  total: 29_700,
  lines: [COURSE_LINE],
  pendingPayment: null,
  payments: [{ id: 'pay-1', amount: 29_700 }],
});

describe('UnlockedScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ advanceTimers: true });
    mockSearch = 'order=order-1';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(syncOrder).mockResolvedValue(PAID);
    jest.mocked(getOrder).mockResolvedValue(PAID);
    jest.mocked(api).mockResolvedValue(UNLOCKED);
  });

  afterEach(() => jest.useRealTimers());

  it('confirms the payment, then says the course is unlocked (BC·07, BC·08)', async () => {
    jest.mocked(syncOrder).mockResolvedValue(WAITING);
    jest.mocked(api).mockResolvedValueOnce(LOCKED).mockResolvedValue(UNLOCKED);
    renderWithClient(<UnlockedScreen slug={SLUG} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Confirming your payment…' }),
    ).toBeVisible();
    expect(screen.getByText('This takes a few seconds. Please keep this page open.')).toBeVisible();
    expect(
      screen.getByText(
        "Don't refresh or go back. We'll take you to your course as soon as it's confirmed.",
      ),
    ).toBeVisible();
    expect(await screen.findByText('$297.00 USD')).toBeVisible();
    expect(screen.getByText('Pay in full')).toBeVisible();

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Your course is unlocked' },
        { timeout: 6000 },
      ),
    ).toBeVisible();
    expect(
      screen.getByText(
        'Complete Metabolic Reset Course is now in Learn, ready when you are. All 48 lessons are open.',
      ),
    ).toBeVisible();
    expect(screen.getByText('Complete Metabolic Reset Course')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Start learning' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/lessons/lesson-13`,
    );
    expect(screen.getByRole('link', { name: 'Back to Learn' })).toHaveAttribute('href', '/learn');
    expect(screen.getByText('Receipt sent to t•••@example.com')).toBeVisible();
  });

  it("says when the payment didn't go through, and offers to try again (BC·09)", async () => {
    jest.mocked(syncOrder).mockResolvedValue({ ...WAITING, pendingPayment: null });
    renderWithClient(<UnlockedScreen slug={SLUG} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: "Your payment didn't go through" }),
    ).toBeVisible();
    expect(screen.getByText('$297.00 USD · not charged')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/unlock?order=order-1&declined=1`,
    );
    expect(screen.getByRole('link', { name: 'Back to course' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}`,
    );
    // The decline is counted once, for the unlock page's advice.
    expect(sessionStorage.length).toBeGreaterThan(0);
    sessionStorage.clear();
  });

  it('starts again on the same plan when the payment page closed unpaid', async () => {
    jest.mocked(syncOrder).mockResolvedValue({
      ...WAITING,
      status: 'cancelled',
      pendingPayment: null,
      installmentCount: 3,
    });
    renderWithClient(<UnlockedScreen slug={SLUG} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: "Your payment wasn't finished" }),
    ).toBeVisible();
    expect(screen.getByText('3 monthly payments')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/unlock?plan=3`,
    );
  });

  it('says when the payment cannot be found, and checks again', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    jest.mocked(syncOrder).mockRejectedValue(new ApiError(404, { code: 'order_not_found' }));
    jest.mocked(getOrder).mockRejectedValue(new ApiError(404, { code: 'order_not_found' }));
    renderWithClient(<UnlockedScreen slug={SLUG} />);

    expect(await screen.findByText("We couldn't find your payment")).toBeVisible();
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact');
    jest.mocked(syncOrder).mockResolvedValue(PAID);
    await user.click(screen.getByRole('button', { name: 'Check again' }));
    expect(await screen.findByRole('heading', { name: 'Your course is unlocked' })).toBeVisible();
  });

  it('says when it takes longer than a minute, and keeps checking', async () => {
    jest.mocked(api).mockResolvedValue(LOCKED);
    renderWithClient(<UnlockedScreen slug={SLUG} />);
    await screen.findByText('$297.00 USD');

    act(() => jest.advanceTimersByTime(SLOW_AFTER_MS));
    expect(await screen.findByText('This is taking longer than usual')).toBeVisible();
    expect(screen.getByText(/Your payment went through/)).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Confirming your payment…' })).toBeVisible();
  });

  it('opens the course itself without an order, at its first lesson', async () => {
    mockSearch = '';
    jest
      .mocked(api)
      .mockResolvedValue(
        makeCourseDetail({ access: { hasAccess: true, source: 'purchase' }, progress: null }),
      );
    renderWithClient(<UnlockedScreen slug={SLUG} />);

    expect(await screen.findByRole('link', { name: 'Start learning' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/lessons/lesson-11`,
    );
    expect(screen.queryByText(/Receipt sent/)).not.toBeInTheDocument();
    expect(syncOrder).not.toHaveBeenCalled();
  });
});
