import { act, screen } from '@testing-library/react';

import { getOrder } from '@/features/checkout/api';
import { makeOrder } from '@/features/checkout/test-data';
import { api } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { makeCourseDetail } from '../test-data';
import { SLOW_AFTER_MS, UnlockedScreen } from './UnlockedScreen';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams('order=order-1'),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getOrder: jest.fn() }));

const SLUG = 'complete-metabolic-reset-course';
const LOCKED = makeCourseDetail();
const UNLOCKED = makeCourseDetail({
  access: { hasAccess: true, source: 'purchase' },
  progress: { ...LOCKED.progress!, completedLessons: 2, percent: 4, nextLessonId: 'lesson-13' },
});

describe('UnlockedScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers({ advanceTimers: true });
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest
      .mocked(getOrder)
      .mockResolvedValue(
        makeOrder({ status: 'paid', total: 29_700, payments: [{ id: 'pay-1', amount: 29_700 }] }),
      );
  });

  afterEach(() => jest.useRealTimers());

  it('waits for the course to open, then says what comes next (L·A4)', async () => {
    jest.mocked(api).mockResolvedValueOnce(LOCKED).mockResolvedValue(UNLOCKED);
    renderWithClient(<UnlockedScreen slug={SLUG} />);

    expect(screen.getByRole('status', { name: 'Unlocking your course' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 1, name: "You're in, Jane!" }, { timeout: 5000 }),
    ).toBeVisible();
    expect(screen.getByText('Payment received · $297')).toBeVisible();
    expect(
      screen.getByText(
        'Complete Metabolic Reset Course is unlocked. Pick up right where your preview ended.',
      ),
    ).toBeVisible();
    expect(screen.getByText('1.3 Lesson 1.3')).toBeVisible();
    expect(screen.getByText('Reading · 6 min')).toBeVisible();
    expect(screen.getByText('2 of 48 · 4%')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Start lesson 1.3' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/lessons/lesson-13`,
    );
    expect(screen.getByRole('link', { name: 'Go to my learning' })).toHaveAttribute(
      'href',
      '/learn',
    );
    expect(screen.getByText('Receipt sent to t•••@example.com')).toBeVisible();
  });

  it('says when it takes longer than a minute, and keeps checking', async () => {
    jest.mocked(api).mockResolvedValue(LOCKED);
    renderWithClient(<UnlockedScreen slug={SLUG} />);

    act(() => jest.advanceTimersByTime(SLOW_AFTER_MS));
    expect(await screen.findByText('This is taking longer than usual')).toBeVisible();
    expect(screen.getByRole('status', { name: 'Unlocking your course' })).toBeInTheDocument();
  });

  it('opens the course itself when there is no lesson left to suggest', async () => {
    jest
      .mocked(api)
      .mockResolvedValue(
        makeCourseDetail({ access: { hasAccess: true, source: 'purchase' }, progress: null }),
      );
    renderWithClient(<UnlockedScreen slug={SLUG} />);

    expect(await screen.findByRole('link', { name: 'Open the course' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}`,
    );
    expect(screen.getByText(/Start whenever you like/)).toBeVisible();
  });
});
