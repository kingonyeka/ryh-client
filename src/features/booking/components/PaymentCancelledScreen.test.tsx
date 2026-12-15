import { screen, waitFor } from '@testing-library/react';

import { getOrder } from '@/features/checkout/api';
import { makeOrder } from '@/features/checkout/test-data';
import { renderWithClient } from '@/test/render';

import { TEST_BOOKING_ID } from '../test-data';

import { PaymentCancelledScreen } from './PaymentCancelledScreen';

const mockReplace = jest.fn();
let mockSearch = 'order=order-1';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/features/checkout/api', () => ({ getOrder: jest.fn() }));

describe('PaymentCancelledScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = 'order=order-1';
  });

  it('takes a declined card to the payment page with Retry (50)', async () => {
    jest.mocked(getOrder).mockResolvedValue(makeOrder({ pendingPayment: null }));
    renderWithClient(<PaymentCancelledScreen />);

    expect(screen.getByText('Taking you back to your payment…')).toBeInTheDocument();
    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(
        `/book/payment?booking=${TEST_BOOKING_ID}&order=order-1&declined=1`,
      ),
    );
  });

  it('takes someone who backed out to the payment page, on the same order', async () => {
    jest.mocked(getOrder).mockResolvedValue(makeOrder());
    renderWithClient(<PaymentCancelledScreen />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(
        `/book/payment?booking=${TEST_BOOKING_ID}&order=order-1`,
      ),
    );
  });

  it('offers to pick a time when the order is unknown', async () => {
    jest.mocked(getOrder).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<PaymentCancelledScreen />);

    expect(await screen.findByText('Your payment was cancelled')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pick a time' })).toHaveAttribute('href', '/book/time');
  });

  it('says so without an order in the link', () => {
    mockSearch = '';
    renderWithClient(<PaymentCancelledScreen />);

    expect(screen.getByText('Your payment was cancelled')).toBeInTheDocument();
    expect(getOrder).not.toHaveBeenCalled();
  });
});
