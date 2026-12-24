import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getProducts, getQuote } from '@/features/checkout/api';
import { TEST_PRODUCTS, TEST_QUOTE } from '@/features/checkout/test-data';
import { getPlatformStatus } from '@/features/platform/api';
import { makeStatus } from '@/features/platform/test-data';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  getCoachingMe,
  getCohorts,
  getProgram,
  getScreening,
  holdPlace,
  joinWaitlist,
} from '../api';
import {
  makeCohort,
  makeMe,
  makeProgram,
  makeScreening,
  TEST_COHORTS,
  TEST_HOLD,
} from '../test-data';
import { CohortScreen } from './CohortScreen';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getProducts: jest.fn(), getQuote: jest.fn() }));
jest.mock('@/features/platform/api', () => ({ getPlatformStatus: jest.fn() }));
jest.mock('../api', () => ({
  getProgram: jest.fn(),
  getCohorts: jest.fn(),
  getCoachingMe: jest.fn(),
  getScreening: jest.fn(),
  holdPlace: jest.fn(),
  joinWaitlist: jest.fn(),
}));

/** The program's quote for a plan: 1 × $1,497, or 3 × $549 ($1,647). */
function quoteFor({ installments }: { installments?: number }) {
  const isMonthly = installments === 3;
  const subtotal = isMonthly ? 164_700 : 149_700;
  return Promise.resolve({
    ...TEST_QUOTE,
    items: [
      {
        productId: 'id-12-week-reset',
        slug: '12-week-reset',
        name: '12-Week Metabolic Reset',
        unitAmount: 149_700,
      },
    ],
    subtotal,
    total: subtotal,
    dueToday: isMonthly ? 54_900 : 149_700,
    schedule: isMonthly
      ? [
          { number: 1, amount: 54_900 },
          { number: 2, amount: 54_900 },
          { number: 3, amount: 54_900 },
        ]
      : null,
  });
}

const sidebar = () => screen.getByRole('complementary', { name: 'Your selection' });

async function renderCohorts() {
  renderWithClient(<CohortScreen />);
  await screen.findByText('Mon, Jan 11, 2027');
  await within(sidebar()).findByText('$1,497');
}

describe('CohortScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getProgram).mockResolvedValue(
      makeProgram({
        nextCohort: null,
        otherCohorts: [],
        nextSignupsOpenAt: '2027-03-01T14:00:00.000Z',
      }),
    );
    jest.mocked(getCohorts).mockResolvedValue(TEST_COHORTS);
    jest.mocked(getCoachingMe).mockResolvedValue(makeMe({ hold: null }));
    jest.mocked(getProducts).mockResolvedValue(TEST_PRODUCTS);
    jest.mocked(getQuote).mockImplementation(quoteFor);
    jest.mocked(holdPlace).mockResolvedValue(TEST_HOLD);
    jest.mocked(getScreening).mockResolvedValue(makeScreening());
    jest.mocked(getPlatformStatus).mockResolvedValue(makeStatus());
  });

  it('shows the next cohort with its places, the plans and the total', async () => {
    await renderCohorts();

    expect(screen.getByRole('heading', { name: 'Join the 12-Week Metabolic Reset' })).toBeVisible();
    // The date is set, not a choice (user, 2026-12-24): only the next open cohort shows.
    const date = screen.getByRole('region', { name: 'Your start date' });
    expect(date).toHaveTextContent('Mon, Jan 11, 2027Tuesdays · 7:00 PM ET · 12 live sessions');
    expect(date).toHaveTextContent('4 of 15 places left');
    expect(within(date).queryByRole('radio')).not.toBeInTheDocument();
    expect(screen.queryByText(/Feb 8|Mar 8/)).not.toBeInTheDocument();
    expect(screen.getByText('Save $150')).toBeInTheDocument();
    expect(screen.getByText('$549 / month')).toBeInTheDocument();
    expect(sidebar()).toHaveTextContent('CohortStarts Mon, Jan 11');
    expect(sidebar()).toHaveTextContent('Saving-$150');
    expect(screen.getByRole('link', { name: /Back to options/ })).toHaveAttribute(
      'href',
      '/book?option=reset',
    );
    expect(getQuote).toHaveBeenCalledWith({
      productId: 'id-12-week-reset',
      country: 'US',
      installments: 3,
    });
  });

  it('holds a place in the next cohort with the chosen plan, then goes to payment', async () => {
    const user = userEvent.setup();
    // In any order from the API, the earliest that can be joined is the one (a full one isn't).
    jest
      .mocked(getCohorts)
      .mockResolvedValue([
        makeCohort({ id: 'co3', startsOn: '2027-03-08' }),
        makeCohort({ id: 'co1', placesLeft: 0 }),
        makeCohort({ id: 'co2', startsOn: '2027-02-08' }),
      ]);
    renderWithClient(<CohortScreen />);
    await screen.findByText('Mon, Feb 8, 2027');
    await within(sidebar()).findByText('$1,497');

    await user.click(screen.getByRole('radio', { name: /3 monthly payments/ }));
    expect(within(sidebar()).getByText('$549')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(holdPlace).toHaveBeenCalledWith('co2', expect.anything());
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith('/enroll/payment?hold=hold-1&plan=3'),
    );
  });

  it('says why a place could not be held', async () => {
    const user = userEvent.setup();
    jest.mocked(holdPlace).mockRejectedValue(new ApiError(409, { code: 'cohort_full' }));
    await renderCohorts();

    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'That cohort just filled up. The next start date is shown now: continue to hold a place in it.',
    );
  });

  it('sends people without a passed safety check to it first', async () => {
    jest.mocked(getScreening).mockResolvedValue(makeScreening(null));
    renderWithClient(<CohortScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/check'));
    expect(screen.queryByText('Mon, Jan 11, 2027')).not.toBeInTheDocument();
  });

  it('offers the waitlist when no start date is open', async () => {
    const user = userEvent.setup();
    jest.mocked(getCohorts).mockResolvedValue([makeCohort({ signupsOpen: false })]);
    jest.mocked(joinWaitlist).mockResolvedValue({ onWaitlist: true, position: 3 });
    renderWithClient(<CohortScreen />);

    expect(await screen.findByText('No start dates are open right now')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Join the waitlist' }));

    expect(await screen.findByText("You're on the waitlist")).toBeInTheDocument();
    expect(screen.getByText(/You're number 3/)).toBeInTheDocument();
  });

  it('leaves the waitlist out when the admin app switches it off', async () => {
    jest.mocked(getCohorts).mockResolvedValue([makeCohort({ signupsOpen: false })]);
    jest
      .mocked(getPlatformStatus)
      .mockResolvedValue(makeStatus({ flags: { 'coaching.waitlist': false } }));
    renderWithClient(<CohortScreen />);

    expect(await screen.findByText('No start dates are open right now')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Join the waitlist' })).not.toBeInTheDocument(),
    );
    expect(screen.getByText(/^Sign-ups open|^New start dates open soon\.$/)).toBeInTheDocument();
  });

  it('says so when they are already on the waitlist', async () => {
    jest.mocked(getCohorts).mockResolvedValue([]);
    jest.mocked(getCoachingMe).mockResolvedValue(makeMe({ hold: null, onWaitlist: true }));
    renderWithClient(<CohortScreen />);

    expect(await screen.findByText("You're on the waitlist")).toBeInTheDocument();
  });

  it('lets people try again when the start date fails to load', async () => {
    const user = userEvent.setup();
    jest.mocked(getCohorts).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<CohortScreen />);

    expect(await screen.findByText("We couldn't load the start date")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Mon, Jan 11, 2027')).toBeInTheDocument();
  });

  it('sends signed-out people to the safety check first', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<CohortScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/check'));
    expect(getCohorts).not.toHaveBeenCalled();
  });

  it('keeps the page that opened the flow, for Back and for the safety check', async () => {
    mockSearch = 'from=%2Fcoaching';
    const { unmount } = renderWithClient(<CohortScreen />);

    expect(await screen.findByRole('link', { name: 'Back' })).toHaveAttribute('href', '/coaching');
    expect(screen.queryByRole('link', { name: /Back to options/ })).not.toBeInTheDocument();
    unmount();

    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<CohortScreen />);
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/check?from=%2Fcoaching'));
  });

  it('ignores a "from" that leaves the site or points back into enrollment', async () => {
    mockSearch = 'from=https%3A%2F%2Fevil.example';
    const { unmount } = renderWithClient(<CohortScreen />);
    expect(await screen.findByRole('link', { name: /Back to options/ })).toHaveAttribute(
      'href',
      '/book?option=reset',
    );
    unmount();

    mockSearch = 'from=%2Fenroll%2Fcheck';
    renderWithClient(<CohortScreen />);
    expect(await screen.findByRole('link', { name: /Back to options/ })).toBeInTheDocument();
  });
});
