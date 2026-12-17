import { loadStripe } from '@stripe/stripe-js/pure';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { StripeCheckout } from './StripeCheckout';

jest.mock('@stripe/stripe-js/pure', () => ({ loadStripe: jest.fn() }));
jest.mock('@stripe/react-stripe-js', () => ({
  EmbeddedCheckoutProvider: ({
    children,
    options,
  }: {
    children: React.ReactNode;
    options: { clientSecret: string };
  }) => <div data-testid={options.clientSecret}>{children}</div>,
  EmbeddedCheckout: () => <p>Stripe card form</p>,
}));

const PAYMENT = { clientSecret: 'cs_test_1_secret_2', publishableKey: 'pk_test_1' };

describe('StripeCheckout', () => {
  it("shows a skeleton, then Stripe's form for this payment", async () => {
    jest.mocked(loadStripe).mockResolvedValue(null);
    renderWithClient(<StripeCheckout {...PAYMENT} />);

    expect(screen.getByRole('status', { name: 'Loading the card form' })).toBeInTheDocument();
    expect(await screen.findByText('Stripe card form')).toBeInTheDocument();
    expect(screen.getByTestId(PAYMENT.clientSecret)).toBeInTheDocument();
    expect(loadStripe).toHaveBeenCalledWith(PAYMENT.publishableKey);
  });

  it('says so when Stripe is blocked, and can try again', async () => {
    const user = userEvent.setup();
    jest
      .mocked(loadStripe)
      .mockRejectedValueOnce(new Error('Failed to load Stripe.js'))
      .mockResolvedValue(null);
    renderWithClient(<StripeCheckout {...PAYMENT} />);

    expect(await screen.findByRole('alert')).toHaveTextContent("You weren't charged");
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Stripe card form')).toBeInTheDocument();
  });
});
