import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { downloadReceiptPdf, emailReceipt, getOrders, getReceipt } from '../api';
import { TEST_ORDERS, TEST_RECEIPT } from '../test-orders';
import { BillingHistory } from './BillingHistory';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(() => new Promise(() => {})),
}));
jest.mock('../api', () => ({
  getOrders: jest.fn(),
  getReceipt: jest.fn(),
  downloadReceiptPdf: jest.fn(),
  emailReceipt: jest.fn(),
}));

const mockGetOrders = jest.mocked(getOrders);
const mockGetReceipt = jest.mocked(getReceipt);
const RESET_RECEIPT = 'Receipt for 12-Week Metabolic Reset, 1 Dec 2026';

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

async function openResetReceipt(user: ReturnType<typeof userEvent.setup>) {
  renderHistory();
  await rows();
  await user.click(screen.getByRole('button', { name: RESET_RECEIPT }));
  return screen.findByRole('dialog', { name: 'Receipt · RYH-2026-000042' });
}

describe('BillingHistory', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockGetOrders.mockResolvedValue({ orders: TEST_ORDERS, total: TEST_ORDERS.length });
    mockGetReceipt.mockResolvedValue(TEST_RECEIPT);
  });

  it('lists every payment, newest first, with its status and receipt', async () => {
    renderHistory();

    expect(screen.getByRole('status', { name: 'Loading your billing history' })).toBeVisible();
    const [masterclass, reset, consultation, ...rest] = await rows();

    expect(rest).toHaveLength(0);
    expect(masterclass).toHaveTextContent(
      '14 Dec 2026Metabolism MasterclassOrder ORD-M4STERCL—Not shown$97.00Refunded',
    );
    expect(reset).toHaveTextContent('12-Week Metabolic ResetPayment 1 of 3');
    expect(reset).toHaveTextContent('$549.00Paid');
    expect(consultation).toHaveTextContent('Order ORD-F1TC0NSU');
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

  it('opens a receipt with who paid, how, and what for, and closes it', async () => {
    const user = userEvent.setup();
    const receipt = await openResetReceipt(user);

    expect(mockGetReceipt).toHaveBeenCalledWith('order-reset', 'pay-reset-1');
    expect(receipt).toHaveTextContent('$549.00');
    expect(receipt).toHaveTextContent('Paid Tue 1 Dec 2026, 9:41 AM ET');
    expect(receipt).toHaveTextContent('Billed toJane Testtest@example.com');
    expect(receipt).toHaveTextContent('Paid withStripe');
    expect(receipt).toHaveTextContent('OrderORD-C7SC8NAZPayment 1 of 3');
    expect(receipt).toHaveTextContent('12-Week Metabolic Reset$1,647.00');
    expect(receipt).toHaveTextContent('Total paidPayment 1 of 3$549.00');
    expect(receipt).not.toHaveTextContent('Refunded');
    expect(
      within(receipt).getByRole('button', { name: 'Request superbill (coming soon)' }),
    ).toBeVisible();

    await user.click(within(receipt).getByRole('button', { name: 'Close' }));
    expect(receipt).not.toHaveAttribute('open');
  });

  it('shows a refund on the receipt', async () => {
    const user = userEvent.setup();
    mockGetReceipt.mockResolvedValue({
      ...TEST_RECEIPT,
      receiptNumber: 'RYH-2026-000051',
      amount: 9_700,
      refunded: 9_700,
      installment: null,
      lines: [{ name: 'Metabolism Masterclass', amount: 9_700 }],
    });
    renderHistory();
    await rows();

    await user.click(
      screen.getByRole('button', { name: 'Receipt for Metabolism Masterclass, 14 Dec 2026' }),
    );

    const receipt = await screen.findByRole('dialog', { name: 'Receipt · RYH-2026-000051' });
    expect(receipt).toHaveTextContent('Refunded-$97.00');
    expect(receipt).toHaveTextContent('Total paid$97.00');
  });

  it('emails the receipt and says where it went', async () => {
    const user = userEvent.setup();
    jest.mocked(emailReceipt).mockResolvedValue({ sentTo: 'test@example.com' });
    const receipt = await openResetReceipt(user);

    await user.click(within(receipt).getByRole('button', { name: 'Email receipt' }));

    expect(emailReceipt).toHaveBeenCalledWith('order-reset', 'pay-reset-1');
    expect(await screen.findByText("We've sent it to test@example.com")).toBeInTheDocument();
  });

  it('explains the hourly email limit', async () => {
    const user = userEvent.setup();
    jest
      .mocked(emailReceipt)
      .mockRejectedValue(new ApiError(429, { code: 'too_many_emails', retryAfterSeconds: 1_500 }));
    const receipt = await openResetReceipt(user);

    await user.click(within(receipt).getByRole('button', { name: 'Email receipt' }));

    expect(await screen.findByText("Your receipt wasn't sent")).toBeInTheDocument();
    expect(
      screen.getByText("You've emailed this receipt 3 times this hour. Try again in 25 minutes."),
    ).toBeInTheDocument();
  });

  it('downloads the PDF under the name the API gave it, or says when it failed', async () => {
    const user = userEvent.setup();
    Object.assign(URL, {
      createObjectURL: jest.fn(() => 'blob:receipt'),
      revokeObjectURL: jest.fn(),
    });
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    jest
      .mocked(downloadReceiptPdf)
      .mockResolvedValueOnce({ blob: new Blob(['%PDF']), filename: 'receipt-RYH-2026-000042.pdf' })
      .mockResolvedValueOnce({ blob: new Blob(['%PDF']) })
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const receipt = await openResetReceipt(user);
    const download = within(receipt).getByRole('button', { name: 'Download PDF' });

    await user.click(download);
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect(downloadReceiptPdf).toHaveBeenCalledWith('order-reset', 'pay-reset-1');
    expect((click.mock.instances[0] as unknown as HTMLAnchorElement).download).toBe(
      'receipt-RYH-2026-000042.pdf',
    );

    await user.click(download);
    await waitFor(() => expect(click).toHaveBeenCalledTimes(2));
    expect((click.mock.instances[1] as unknown as HTMLAnchorElement).download).toBe(
      'receipt-RYH-2026-000042.pdf',
    );

    await user.click(download);
    expect(await screen.findByText("We couldn't download your receipt")).toBeInTheDocument();
    click.mockRestore();
  });

  it('lets people try again when a receipt fails to load', async () => {
    const user = userEvent.setup();
    let failFirst: (error: unknown) => void = () => {};
    mockGetReceipt.mockImplementationOnce(() => new Promise((_, reject) => (failFirst = reject)));
    renderHistory();
    await rows();

    await user.click(screen.getByRole('button', { name: RESET_RECEIPT }));

    expect(await screen.findByRole('status', { name: 'Loading your receipt' })).toBeVisible();
    failFirst(new TypeError('Failed to fetch'));
    const dialog = await screen.findByRole('dialog', { name: 'Receipt' });
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      "We couldn't load this receipt",
    );
    await user.click(within(dialog).getByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('dialog', { name: 'Receipt · RYH-2026-000042' }),
    ).toBeInTheDocument();
  });

  it("says when a receipt isn't available", async () => {
    const user = userEvent.setup();
    mockGetReceipt.mockRejectedValue(new ApiError(409, { code: 'no_receipt' }));
    renderHistory();
    await rows();

    await user.click(screen.getByRole('button', { name: RESET_RECEIPT }));

    expect(await screen.findByRole('alert')).toHaveTextContent("This receipt isn't available");
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('says when there are no payments yet', async () => {
    mockGetOrders.mockResolvedValue({ orders: [], total: 0 });
    renderHistory();

    expect(await screen.findByText('No payments yet')).toBeVisible();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('offers to try again when the history fails to load', async () => {
    const user = userEvent.setup();
    mockGetOrders.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderHistory();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't load your billing history",
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(async () => expect(await rows()).toHaveLength(3));
  });
});
