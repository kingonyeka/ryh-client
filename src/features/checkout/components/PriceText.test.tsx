import { render, screen } from '@testing-library/react';

import { PriceText } from './PriceText';

describe('PriceText', () => {
  it('shows prices in US dollars for everyone (user: Stripe only)', () => {
    render(<PriceText text="The {fit} is credited; {program} or 3 × {programInstalment}" />);

    expect(screen.getByText('The $149 is credited; $1,497 or 3 × $549')).toBeInTheDocument();
  });
});
