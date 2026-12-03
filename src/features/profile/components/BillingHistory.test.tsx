import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ACCOUNT_QUERY_KEY } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getBillingHistory } from '../api';
import { BILLING_FIXTURES } from '../fixtures/billing';
import { BillingHistory } from './BillingHistory';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(() => new Promise(() => {})),
}));
jest.mock('../api', () => ({ getBillingHistory: jest.fn() }));

const mockGetBillingHistory = jest.mocked(getBillingHistory);

function renderHistory() {
  const view = renderWithClient(<BillingHistory />);
  view.queryClient.setQueryData(ACCOUNT_QUERY_KEY, TEST_ACCOUNT);
  return view;
}

async function rows() {
  const table = await screen.findByRole('table', { name: 'Billing history' });
  // The first row holds the column headings.
  return within(table).getAllByRole('row').slice(1);
}

describe('BillingHistory', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockGetBillingHistory.mockResolvedValue(BILLING_FIXTURES);
  });

  it('lists every charge, newest first, with its status and the right action', async () => {
    renderHistory();

    expect(screen.getByRole('status', { name: 'Loading your billing history' })).toBeVisible();
    const [included, masterclass, reset, failed, consultation] = await rows();

    expect(included).toHaveTextContent(
      '17 Dec 2026Week 4 check-inIncluded in your program—No payment method$0.00Included',
    );
    expect(within(included!).queryByRole('button')).not.toBeInTheDocument();
    expect(masterclass).toHaveTextContent('Visa •4242$97.00Paid');
    expect(reset).toHaveTextContent('$1,497.00 less $149 consultation credit');
    expect(failed).toHaveTextContent('HSA •1881$1,348.00Failed');
    expect(
      within(failed!).getByRole('button', {
        name: 'Details for 12-Week Metabolic Reset, 1 Dec 2026',
      }),
    ).toBeVisible();
    expect(
      within(consultation!).getByRole('button', {
        name: 'Receipt for Metabolic Reset Fit Consultation, 22 Nov 2026',
      }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Download all (coming soon)' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByText(/Questions about a charge\?/)).toBeVisible();
  });

  it('opens a paid receipt with the lines, totals and HSA note, and closes it', async () => {
    const user = userEvent.setup();
    renderHistory();
    await rows();

    await user.click(
      screen.getByRole('button', { name: 'Receipt for 12-Week Metabolic Reset, 1 Dec 2026' }),
    );

    const receipt = screen.getByRole('dialog', { name: 'Receipt · RYH-R-10482' });
    expect(receipt).toHaveTextContent('Paid Tue 1 Dec 2026, 9:41 AM ET');
    expect(receipt).toHaveTextContent('Billed toJane TestNew York, NY 10001');
    expect(receipt).toHaveTextContent('Paid withVisa ending 4242');
    expect(receipt).toHaveTextContent('OrderORD-58213');
    expect(receipt).toHaveTextContent('Consultation credit · Fit Consultation, 22 Nov-$149.00');
    expect(receipt).toHaveTextContent('Total paid$1,348.00');
    expect(receipt).toHaveTextContent('HSA/FSA eligible.');
    for (const action of ['Request superbill', 'Email receipt', 'Download PDF']) {
      expect(
        within(receipt).getByRole('button', { name: `${action} (coming soon)` }),
      ).toBeVisible();
    }

    await user.click(within(receipt).getByRole('button', { name: 'Close' }));
    expect(receipt).not.toHaveAttribute('open');
  });

  it('leaves out the HSA note and superbill when the item is not eligible', async () => {
    const user = userEvent.setup();
    renderHistory();
    await rows();

    await user.click(
      screen.getByRole('button', { name: 'Receipt for Metabolic Masterclass, 14 Dec 2026' }),
    );

    const receipt = screen.getByRole('dialog', { name: 'Receipt · RYH-R-10511' });
    expect(receipt).not.toHaveTextContent('HSA/FSA eligible');
    expect(within(receipt).queryByRole('button', { name: /Request superbill/ })).toBeNull();
    expect(within(receipt).getByRole('button', { name: /Download PDF/ })).toBeVisible();
  });

  it("shows a failed charge's details without receipt actions", async () => {
    const user = userEvent.setup();
    renderHistory();
    await rows();

    await user.click(screen.getByRole('button', { name: /^Details for/ }));

    const details = screen.getByRole('dialog', { name: 'Receipt · RYH-R-10481' });
    expect(details).toHaveTextContent('Failed Tue 1 Dec 2026, 9:38 AM ET');
    expect(within(details).getByRole('alert')).toHaveTextContent(
      "Payment declinedYour bank declined this card, so you weren't charged.",
    );
    expect(details).toHaveTextContent('Payment methodHSA ending 1881');
    expect(details).toHaveTextContent('Total$1,348.00');
    expect(details).not.toHaveTextContent('Total paid');
    expect(details).not.toHaveTextContent('HSA/FSA eligible');
    expect(within(details).queryByRole('button', { name: /coming soon/ })).toBeNull();
  });

  it('says when there are no payments yet', async () => {
    mockGetBillingHistory.mockResolvedValue([]);
    renderHistory();

    expect(await screen.findByText('No payments yet')).toBeVisible();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('offers to try again when the history fails to load', async () => {
    const user = userEvent.setup();
    mockGetBillingHistory.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderHistory();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't load your billing history",
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(async () => expect(await rows()).toHaveLength(BILLING_FIXTURES.length));
  });
});
