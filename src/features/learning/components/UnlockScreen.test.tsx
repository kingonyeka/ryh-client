import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  cancelOrder,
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
  pendingPayment: { id: 'pay-1', provider: 'stripe', mode: 'embedded' },
});
/** BC·06: $449 in 3 monthly payments. */
const MONTHLY_PRODUCTS = [
  {
    ...COURSE_PRODUCTS[0]!,
    prices: [
      {
        currency: 'USD',
        unitAmount: 44_900,
        plans: [
          { installments: 1, amount: 44_900, total: 44_900 },
          { installments: 3, amount: 14_967, total: 44_900 },
        ],
      },
    ],
  },
];
const MONTHLY_QUOTE = {
  ...COURSE_QUOTE,
  installments: 3,
  subtotal: 44_900,
  total: 44_900,
  dueToday: 14_967,
  schedule: [
    { number: 1, amount: 14_967 },
    { number: 2, amount: 14_967 },
    { number: 3, amount: 14_966 },
  ],
};
const checkoutAnswer = (order = COURSE_ORDER, payment = EMBEDDED_PAYMENT) =>
  ({ order, payment, credit: null, guestToken: null }) as Awaited<
    ReturnType<typeof createCheckout>
  >;

function answerCourse(course = makeCourseDetail()) {
  jest.mocked(api).mockImplementation(async (path) => {
    if (path === `/courses/${SLUG}`) return course;
    throw new ApiError(404, { status: 404 });
  });
}

async function renderUnlock() {
  renderWithClient(<UnlockScreen slug={SLUG} />);
  return screen.findByRole('region', { name: 'Order summary' });
}

const stripeForm = () => screen.findByText('Stripe card form');

describe('UnlockScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: new Date('2026-12-21T12:00:00Z'), advanceTimers: true });
    mockSearch = '';
    window.history.replaceState(null, '', `/learn/${SLUG}/unlock`);
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getProducts).mockResolvedValue(COURSE_PRODUCTS);
    jest.mocked(getQuote).mockResolvedValue(COURSE_QUOTE);
    jest.mocked(createCheckout).mockResolvedValue(checkoutAnswer());
    answerCourse();
  });

  afterEach(() => jest.useRealTimers());

  it("opens Stripe's form beside the order summary, and makes one order (BC·05)", async () => {
    const summary = await renderUnlock();

    expect(screen.getByRole('heading', { level: 1, name: 'Unlock your course' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to course' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}`,
    );
    expect(screen.getByRole('heading', { name: 'Payment method' })).toBeVisible();
    expect(screen.getByText('Card form by Stripe · stays on this page')).toBeVisible();
    expect(summary).toHaveTextContent('Complete Metabolic Reset Course');
    expect(summary).toHaveTextContent('Lifetime access · 48 lessons');
    expect(await within(summary).findByText('Total today (USD)')).toBeVisible();
    expect(summary).toHaveTextContent('PlanPay in full');
    expect(summary).toHaveTextContent('Subtotal$297.00');
    expect(summary).toHaveTextContent('$297.00');
    expect(summary).not.toHaveTextContent('Then');
    expect(summary).toHaveTextContent(
      'Prices on our pages are in USD. The card form shows the amount in your local currency where available.',
    );
    expect(summary).toHaveTextContent('Secure payment by Stripe');
    expect(getQuote).toHaveBeenCalledWith({ productId: `id-${SLUG}`, country: 'US' });

    expect(await stripeForm()).toBeInTheDocument();
    expect(createCheckout).toHaveBeenCalledTimes(1);
    const [request, key] = jest.mocked(createCheckout).mock.calls[0] ?? [];
    expect(request).toEqual({ country: 'US', items: [{ productId: `id-${SLUG}` }] });
    expect(key).toEqual(expect.any(String));
    // The order goes in the address bar, so coming back carries on with it.
    expect(window.location.search).toBe('?order=order-1');
  });

  it('pays in 3 monthly payments when they were picked on the course page (BC·06)', async () => {
    mockSearch = 'plan=3';
    jest.mocked(getProducts).mockResolvedValue(MONTHLY_PRODUCTS);
    jest.mocked(getQuote).mockResolvedValue(MONTHLY_QUOTE);
    const summary = await renderUnlock();

    expect(await within(summary).findByText('$149.67')).toBeVisible();
    expect(summary).toHaveTextContent('Plan3 monthly payments');
    expect(summary).toHaveTextContent('Subtotal$449.00');
    expect(summary).toHaveTextContent('Then 21 Jan and 21 Feb$149.67 + $149.66');
    expect(getQuote).toHaveBeenCalledWith({
      productId: `id-${SLUG}`,
      country: 'US',
      installments: 3,
    });
    await stripeForm();
    expect(jest.mocked(createCheckout).mock.calls[0]?.[0]).toEqual({
      country: 'US',
      installments: 3,
      items: [{ productId: `id-${SLUG}` }],
    });
  });

  it('ignores a plan the course does not offer', async () => {
    mockSearch = 'plan=6';
    jest.mocked(getProducts).mockResolvedValue(MONTHLY_PRODUCTS);
    const summary = await renderUnlock();

    expect(await within(summary).findByText('Total today (USD)')).toBeVisible();
    expect(summary).toHaveTextContent('PlanPay in full');
  });

  it('applies a promo code, giving up the open order for one at the new price', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    mockSearch = 'order=order-1';
    jest.mocked(getOrder).mockResolvedValue(COURSE_ORDER);
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    jest.mocked(cancelOrder).mockResolvedValue({ ...COURSE_ORDER, status: 'cancelled' });
    const discounted = {
      ...COURSE_QUOTE,
      discount: { code: 'NEWSTART20', label: '20% off', amount: 5_940 },
      total: 23_760,
      dueToday: 23_760,
    };
    jest.mocked(getQuote).mockImplementation(async ({ discountCode }) => {
      if (discountCode === 'OLDCODE') {
        throw new ApiError(400, { code: 'discount_expired', status: 400 });
      }
      return discountCode ? discounted : COURSE_QUOTE;
    });
    jest
      .mocked(createCheckout)
      .mockResolvedValue(
        checkoutAnswer(
          { ...COURSE_ORDER, id: 'order-2' },
          { ...EMBEDDED_PAYMENT, clientSecret: 'cs_new' },
        ),
      );
    const summary = await renderUnlock();
    await stripeForm();
    expect(payInstallment).toHaveBeenCalledWith('order-1', 1, expect.any(String));

    const apply = within(summary).getByRole('button', { name: 'Apply' });
    await user.click(apply);
    expect(within(summary).getByText('Enter a promo code.')).toBeVisible();
    expect(getQuote).not.toHaveBeenCalledWith(expect.objectContaining({ discountCode: '' }));
    await user.type(within(summary).getByLabelText('Promo code'), 'OLDCODE');
    await user.click(apply);
    expect(await within(summary).findByText('That code has expired.')).toBeVisible();
    expect(cancelOrder).not.toHaveBeenCalled();

    await user.clear(within(summary).getByLabelText('Promo code'));
    await user.type(within(summary).getByLabelText('Promo code'), ' NEWSTART20 ');
    await user.click(apply);

    expect(await within(summary).findByText('Code NEWSTART20')).toBeVisible();
    expect(summary).toHaveTextContent('−$59.40');
    expect(summary).toHaveTextContent('$237.60');
    expect(cancelOrder).toHaveBeenCalledWith('order-1');
    await waitFor(() =>
      expect(createCheckout).toHaveBeenCalledWith(
        { country: 'US', discountCode: 'NEWSTART20', items: [{ productId: `id-${SLUG}` }] },
        expect.any(String),
      ),
    );
    expect(await stripeForm()).toBeInTheDocument();
  });

  it('goes straight to the course when a code leaves nothing to pay', async () => {
    jest
      .mocked(createCheckout)
      .mockResolvedValue(
        checkoutAnswer(
          { ...COURSE_ORDER, status: 'paid', pendingPayment: null },
          { ...EMBEDDED_PAYMENT, mode: 'none', clientSecret: null, publishableKey: null },
        ),
      );
    await renderUnlock();

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(`/learn/${SLUG}/unlocked?order=order-1`),
    );
  });

  it('notes the previews they already watched', async () => {
    const watched = makeCourseDetail();
    answerCourse({ ...watched, progress: { ...watched.progress!, completedLessons: 2 } });
    await renderUnlock();

    expect(screen.getByText('Your 2 preview lessons are already marked as watched.')).toBeVisible();
  });

  it('tries the same order again after a declined card', async () => {
    mockSearch = 'order=order-1&declined=1';
    jest.mocked(getOrder).mockResolvedValue({ ...COURSE_ORDER, pendingPayment: null });
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    await renderUnlock();

    expect(screen.getByRole('alert')).toHaveTextContent('Your bank declined this payment');
    expect(await stripeForm()).toBeInTheDocument();
    expect(payInstallment).toHaveBeenCalledWith('order-1', 1, expect.any(String));
    expect(createCheckout).not.toHaveBeenCalled();
  });

  it('goes to the course when it is theirs already', async () => {
    answerCourse(makeCourseDetail({ access: { hasAccess: true, source: 'purchase' } }));
    renderWithClient(<UnlockScreen slug={SLUG} />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith(`/learn/${SLUG}`));
    expect(screen.getByRole('status', { name: 'Loading your payment' })).toBeInTheDocument();
  });

  it("says when the course can't be bought yet, or its price fails", async () => {
    jest.mocked(getProducts).mockResolvedValue([]);
    const { unmount } = renderWithClient(<UnlockScreen slug={SLUG} />);
    expect(await screen.findByText("This can't be paid for online right now")).toBeVisible();
    expect(screen.getByText('The card form opens once the price is ready.')).toBeVisible();
    unmount();

    jest.mocked(getProducts).mockResolvedValue(COURSE_PRODUCTS);
    jest.mocked(getQuote).mockRejectedValue(new ApiError(503, { status: 503 }));
    renderWithClient(<UnlockScreen slug={SLUG} />);
    expect(await screen.findByText("We couldn't load the price")).toBeVisible();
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
