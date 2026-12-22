import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  createCheckout,
  getOrder,
  getProducts,
  getQuote,
  payInstallment,
} from '@/features/checkout/api';
import { makeOrder, EMBEDDED_PAYMENT, TEST_QUOTE } from '@/features/checkout/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { COURSE_PRODUCTS, makeCourseDetail } from '../test-data';
import { UnlockScreen } from './UnlockScreen';

let mockSearch = '';
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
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
jest.mock('@stripe/stripe-js/pure', () => ({ loadStripe: () => Promise.resolve(null) }));
jest.mock('@stripe/react-stripe-js', () => ({
  EmbeddedCheckoutProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="stripe">{children}</div>
  ),
  EmbeddedCheckout: () => <p>Stripe card form</p>,
}));
jest.mock('@/features/checkout/api', () => ({
  getProducts: jest.fn(),
  getQuote: jest.fn(),
  createCheckout: jest.fn(),
  getOrder: jest.fn(),
  payInstallment: jest.fn(),
  cancelOrder: jest.fn(),
}));

const SLUG = 'complete-metabolic-reset-course';
const COURSE_QUOTE = {
  ...TEST_QUOTE,
  provider: 'fake',
  checkoutMode: 'redirect',
  items: [
    {
      productId: `id-${SLUG}`,
      slug: SLUG,
      name: 'Complete Metabolic Reset Course',
      unitAmount: 29_700,
    },
  ],
  subtotal: 29_700,
  total: 29_700,
  dueToday: 29_700,
};
const COURSE_ORDER = makeOrder({
  total: 29_700,
  lines: [{ name: 'Complete Metabolic Reset Course', kind: 'course', refId: SLUG }],
  pendingPayment: { id: 'pay-1', provider: 'fake', mode: 'redirect' },
});

function answerCourse(course = makeCourseDetail()) {
  jest.mocked(api).mockImplementation(async (path) => {
    if (path === `/courses/${SLUG}`) return course;
    throw new ApiError(404, { status: 404 });
  });
}

async function renderUnlock() {
  renderWithClient(<UnlockScreen slug={SLUG} />);
  return screen.findByRole('region', { name: 'Your order' });
}

const payButton = () => screen.getByRole('button', { name: /^Pay \$297/ });

describe('UnlockScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getProducts).mockResolvedValue(COURSE_PRODUCTS);
    jest.mocked(getQuote).mockResolvedValue(COURSE_QUOTE);
    jest.mocked(createCheckout).mockResolvedValue({
      order: COURSE_ORDER,
      payment: EMBEDDED_PAYMENT,
      credit: null,
      guestToken: null,
    } as Awaited<ReturnType<typeof createCheckout>>);
    answerCourse();
  });

  it('pays for the course once, on our payment card (L·A3)', async () => {
    const user = userEvent.setup();
    const summary = await renderUnlock();

    expect(screen.getByRole('heading', { level: 1, name: 'Unlock your course' })).toBeVisible();
    expect(summary).toHaveTextContent('Complete Metabolic Reset Course · $297');
    expect(summary).toHaveTextContent('Lifetime access · 48 lessons');
    expect(getQuote).toHaveBeenCalledWith({ productId: `id-${SLUG}`, country: 'US' });
    expect(screen.queryByText(/held/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', `/learn/${SLUG}`);

    await user.click(payButton());

    expect(await screen.findByText('Stripe card form')).toBeInTheDocument();
    const [request, key] = jest.mocked(createCheckout).mock.calls[0] ?? [];
    expect(request).toEqual({ country: 'US', items: [{ productId: `id-${SLUG}` }] });
    expect(key).toEqual(expect.any(String));
    // The order goes in the address bar, so coming back carries on with it.
    expect(window.location.search).toBe('?order=order-1');
  });

  it('notes the previews they already watched', async () => {
    const watched = makeCourseDetail();
    answerCourse({ ...watched, progress: { ...watched.progress!, completedLessons: 2 } });
    await renderUnlock();

    expect(screen.getByText('Your 2 preview lessons are already marked as watched.')).toBeVisible();
  });

  it('tries the same order again after a declined card', async () => {
    const user = userEvent.setup();
    mockSearch = 'order=order-1&declined=1';
    jest.mocked(getOrder).mockResolvedValue({ ...COURSE_ORDER, pendingPayment: null });
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    await renderUnlock();

    expect(screen.getByRole('heading', { level: 1, name: 'Payment declined' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: /^Retry \$297/ }));

    await waitFor(() =>
      expect(payInstallment).toHaveBeenCalledWith('order-1', 1, expect.any(String)),
    );
    expect(createCheckout).not.toHaveBeenCalled();
  });

  it('goes to the course when it is theirs already', async () => {
    answerCourse(makeCourseDetail({ access: { hasAccess: true, source: 'purchase' } }));
    renderWithClient(<UnlockScreen slug={SLUG} />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith(`/learn/${SLUG}`));
    expect(screen.getByRole('status', { name: 'Loading your payment' })).toBeInTheDocument();
  });

  it("says when the course can't be bought yet", async () => {
    jest.mocked(getProducts).mockResolvedValue([]);
    renderWithClient(<UnlockScreen slug={SLUG} />);

    expect(await screen.findByText("This can't be paid for online right now")).toBeVisible();
  });

  it('says when the course is gone, or failed to load', async () => {
    jest
      .mocked(api)
      .mockRejectedValue(new ApiError(404, { code: 'course_not_found', status: 404 }));
    const { unmount } = renderWithClient(<UnlockScreen slug={SLUG} />);
    expect(await screen.findByText("We couldn't find this course")).toBeVisible();
    unmount();

    jest.mocked(api).mockRejectedValue(new ApiError(500, { status: 500 }));
    renderWithClient(<UnlockScreen slug={SLUG} />);
    expect(
      await screen.findByRole('button', { name: 'Try again' }, { timeout: 5000 }),
    ).toBeVisible();
  });
});
