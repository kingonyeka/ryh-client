import { render, screen, within } from '@testing-library/react';

import { AssessmentHeader } from './AssessmentHeader';
import { CheckoutHeader } from './CheckoutHeader';
import { ConfirmationHeader } from './ConfirmationHeader';
import { SiteFooter } from './SiteFooter';

let mockPathname = '/book/time';
let mockSearch = '';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

function expectLogoAndHelp() {
  expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/contact');
}

describe('AssessmentHeader', () => {
  it('shows the logo, the privacy note, Help and Skip to booking', () => {
    render(<AssessmentHeader />);

    expectLogoAndHelp();
    expect(screen.getByText('Private health assessment')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to booking' })).toHaveAttribute('href', '/book');
  });
});

describe('CheckoutHeader', () => {
  beforeEach(() => {
    mockPathname = '/book/time';
    mockSearch = '';
  });

  it('shows the steps for the current page, Secure checkout and Help', () => {
    render(<CheckoutHeader />);

    expectLogoAndHelp();
    expect(screen.getByText('Secure checkout')).toBeInTheDocument();
    const steps = screen.getByRole('list', { name: 'Checkout steps' });
    expect(within(steps).getByText('Choose')).toBeInTheDocument();
    expect(within(steps).getByRole('listitem', { current: 'step' })).toHaveTextContent('Time');
    expect(screen.getByText(/Step 2 of 4/)).toBeInTheDocument();
  });

  it('names the first step "Consultation" when the booking came from the profile', () => {
    mockSearch = 'type=fit&from=profile';
    render(<CheckoutHeader />);

    const steps = screen.getByRole('list', { name: 'Checkout steps' });
    expect(within(steps).getByText('Consultation')).toBeInTheDocument();
  });

  it('shows no steps on a page outside the checkout steps', () => {
    mockPathname = '/somewhere';
    render(<CheckoutHeader />);

    expect(screen.queryByRole('list', { name: 'Checkout steps' })).not.toBeInTheDocument();
  });
});

describe('ConfirmationHeader', () => {
  it('shows the logo and Help only', () => {
    render(<ConfirmationHeader />);

    expectLogoAndHelp();
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });
});

describe('SiteFooter', () => {
  it('shows the copyright and tagline', () => {
    render(<SiteFooter />);

    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('© Reclaim Your Health');
    expect(footer).toHaveTextContent('Education for your everyday wellbeing');
  });
});
